<?php

namespace App\Http\Controllers;

use App\Support\SchoolSettings;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class PublicPageController extends Controller
{
    private const PATHS = ['/', '/about', '/contact', '/admission', '/privacy-policy', '/terms-and-conditions'];

    private const PRIVATE_PATHS = ['/app', '/reset-password', '/admission/received'];

    public function __construct(private readonly SchoolSettings $settings) {}

    public function home(): Response
    {
        return Inertia::render('home', [
            'hero' => [
                'title' => $this->settings->get('hero_title'),
                'text' => $this->settings->get('hero_text'),
                'image' => $this->settings->get('hero_image'),
            ],
            ...$this->lists('statistics', 'facilities', 'testimonials', 'news', 'faqs'),
            'questionsImage' => $this->settings->get('questions_image'),
        ]);
    }

    public function about(): Response
    {
        return Inertia::render('about', [
            'image' => $this->settings->get('about_image'),
            'story' => $this->settings->get('about_story'),
            'storyImage' => $this->settings->get('story_image'),
            'yearsOpen' => $this->settings->get('years_open'),
            'achievement' => $this->settings->get('achievement'),
            ...$this->lists('statistics', 'highlights', 'strengths', 'gallery', 'testimonials'),
        ]);
    }

    public function contact(): Response
    {
        return Inertia::render('contact', [
            'image' => $this->settings->get('contact_image'),
            ...$this->lists('faqs'),
            'questionsImage' => $this->settings->get('questions_image'),
        ]);
    }

    public function robots(): HttpResponse
    {
        $lines = ['User-agent: *'];

        foreach (self::PRIVATE_PATHS as $path) {
            $lines[] = "Disallow: {$path}";
        }

        $lines[] = '';
        $lines[] = 'Sitemap: '.$this->absolute('/sitemap.xml');

        return response(implode("\n", $lines)."\n")->header('Content-Type', 'text/plain; charset=utf-8');
    }

    public function sitemap(): HttpResponse
    {
        $urls = array_map(fn (string $path) => '<url><loc>'.e($this->absolute($path)).'</loc></url>', self::PATHS);

        return response(
            '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'.implode('', $urls).'</urlset>'
        )->header('Content-Type', 'application/xml; charset=utf-8');
    }

    /** Built from APP_URL, never from the address the visitor sent. */
    private function absolute(string $path): string
    {
        return rtrim((string) config('app.url'), '/').$path;
    }

    /** @return array<string, list<array<string, string>>> */
    private function lists(string ...$keys): array
    {
        $lists = [];

        foreach ($keys as $key) {
            $lists[$key] = $this->settings->list($key);
        }

        return $lists;
    }
}
