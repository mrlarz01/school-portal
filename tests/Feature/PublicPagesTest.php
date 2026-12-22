<?php

use App\Models\Setting;
use App\Support\SchoolSettings;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\DB;

dataset('public pages', [
    ['/', 'home'],
    ['/about', 'about'],
    ['/contact', 'contact'],
    ['/admission', 'admission/apply'],
    ['/privacy-policy', 'privacy'],
    ['/terms-and-conditions', 'terms'],
]);

it('opens every public page without an account, even before any content exists', function (string $path, string $component) {
    $this->get($path)->assertOk()->assertInertia(fn ($page) => $page->component($component));
})->with('public pages');

it('opens every public page with the example content', function (string $path, string $component) {
    $this->seed(DatabaseSeeder::class);

    $this->get($path)->assertOk()->assertInertia(fn ($page) => $page->component($component));
})->with('public pages');

it('ships every image the example content uses', function () {
    $this->seed(DatabaseSeeder::class);
    $settings = app(SchoolSettings::class);

    expect([$settings->get('hero_image'), ...array_column($settings->list('gallery'), 'image')])
        ->toHaveCount(5)
        ->each(fn ($image) => $image->toStartWith('/images/example/')
            ->and(public_path($image->value))->toBeFile());
});

it('sends the landing page its content from settings', function () {
    app(SchoolSettings::class)->setList('faqs', [['question' => 'When?', 'answer' => 'In January.']]);

    $this->get('/')->assertInertia(fn ($page) => $page
        ->where('faqs', [['question' => 'When?', 'answer' => 'In January.']])
        ->where('statistics', [])
        ->where('news', []));
});

it('sends only declared fields, and drops broken entries', function () {
    Setting::query()->insert(['key' => 'faqs', 'value' => json_encode([
        ['question' => 'When?', 'answer' => 'In January.', 'internal_note' => 'SYNTHETIC-LEAK-CANARY'],
        ['question' => 'No answer'],
        'not an entry',
    ])]);

    $this->get('/')
        ->assertDontSee('SYNTHETIC-LEAK-CANARY')
        ->assertInertia(fn ($page) => $page->where('faqs', [['question' => 'When?', 'answer' => 'In January.']]));
});

it('survives a content list that is not a list', function () {
    DB::table('settings')->insert(['key' => 'faqs', 'value' => '"oops"']);

    $this->get('/')->assertOk()->assertInertia(fn ($page) => $page->where('faqs', []));
});

it('refuses content that would not display', function (string $key, array $rows) {
    app(SchoolSettings::class)->setList($key, $rows);
})->throws(InvalidArgumentException::class)->with([
    'unknown list' => ['secrets', []],
    'missing field' => ['faqs', [['question' => 'When?']]],
    'unknown field' => ['faqs', [['question' => 'When?', 'answer' => 'Now', 'extra' => 'x']]],
    'image on another site' => ['gallery', [['image' => 'https://example.com/a.jpg', 'caption' => 'Hall']]],
    'image on another site, no scheme' => ['gallery', [['image' => '//example.com/a.jpg', 'caption' => 'Hall']]],
    'bad date' => ['news', [['title' => 'Open day', 'date' => 'soon', 'summary' => 'Visit us.']]],
]);

it('refuses a hero image from another site and a WhatsApp number that cannot exist', function (string $key, string $value) {
    app(SchoolSettings::class)->set($key, $value);
})->throws(InvalidArgumentException::class)->with([
    ['hero_image', 'https://example.com/a.jpg'],
    ['whatsapp', '12'],
]);

it('stores the WhatsApp number in the form its links need', function () {
    app(SchoolSettings::class)->set('whatsapp', '0803 123 4567');

    expect(app(SchoolSettings::class)->get('whatsapp'))->toBe('+2348031234567');
});

it('lists every public page, and nothing else, in the sitemap', function () {
    config(['app.url' => 'https://school.example']);

    $response = $this->get('/sitemap.xml')->assertOk();
    preg_match_all('#<loc>(.*?)</loc>#', (string) $response->getContent(), $found);

    expect($response->headers->get('Content-Type'))->toStartWith('application/xml')
        ->and($found[1])->toBe([
            'https://school.example/',
            'https://school.example/about',
            'https://school.example/contact',
            'https://school.example/admission',
            'https://school.example/privacy-policy',
            'https://school.example/terms-and-conditions',
        ]);
});

it('keeps private addresses out of search engines', function () {
    config(['app.url' => 'https://school.example']);

    $this->get('/robots.txt')->assertOk()
        ->assertSee("Disallow: /app\n", false)
        ->assertSee("Disallow: /reset-password\n", false)
        ->assertSee('Sitemap: https://school.example/sitemap.xml', false);
});
