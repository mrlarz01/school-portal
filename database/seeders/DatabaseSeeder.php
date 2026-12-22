<?php

namespace Database\Seeders;

use App\Models\AdmissionApplication;
use App\Models\Branch;
use App\Support\SchoolSettings;
use Illuminate\Database\Seeder;

/** Synthetic example data. Safe to run more than once: it adds what is missing and changes nothing. */
class DatabaseSeeder extends Seeder
{
    private const BRANCHES = [
        'Main Branch' => ['Nursery', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5'],
        'Lakeside Branch' => ['Nursery', 'Grade 1', 'Grade 2', 'Grade 3'],
    ];

    private const SETTINGS = [
        'school_name' => 'Example School',
        'tagline' => 'Nursery and primary',
        // Reserved for fiction by the UK regulator, so a click reaches nobody.
        'contact_phone' => '+44 7700 900123',
        'contact_email' => 'office@example.com',
        'whatsapp' => '+44 7700 900123',
        'address' => '1 Example Road, Lagos',
        'office_hours' => 'Monday to Friday, 8:00 to 15:00',
        'admissions_note' => 'Admissions are open for 2027/28',
        'footer_text' => 'A nursery and primary school where every child is known by name.',
        'hero_title' => 'A clear start for every child.',
        'hero_text' => 'Small classes, a steady routine and teachers who know each child by name, from nursery to Grade 5.',
        'hero_image' => '/images/example/classroom.webp',
        'about_image' => '/images/example/front.webp',
        'about_story' => 'Example School began with one classroom and a simple idea: children learn best when they are known. We have grown to two branches since then. The idea has not changed.',
        'story_image' => '/images/example/walkway.webp',
        'years_open' => '12',
        'achievement' => 'Every Grade 5 pupil left last year reading at or above their level.',
        'contact_image' => '/images/example/reception.webp',
        'questions_image' => '/images/example/meeting-corner.webp',
    ];

    private const LISTS = [
        'statistics' => [
            ['value' => '420', 'label' => 'pupils in two branches'],
            ['value' => '18', 'label' => 'children in a class, on average'],
            ['value' => '32', 'label' => 'qualified teachers'],
        ],
        'facilities' => [
            ['name' => 'Library', 'description' => 'Every class visits weekly, and every child takes a book home.'],
            ['name' => 'Science room', 'description' => 'Hands-on lessons from Grade 3, with one kit for each pair.'],
            ['name' => 'Computer room', 'description' => 'One computer per child, with a teacher present.'],
            ['name' => 'Playing field', 'description' => 'Daily outdoor play, football and athletics.'],
            ['name' => 'Sick bay', 'description' => 'A trained nurse is on site during school hours.'],
        ],
        'highlights' => [
            ['text' => 'Eighteen children in a class'],
            ['text' => 'A library visit every week'],
            ['text' => 'Science by doing, from Grade 3'],
            ['text' => 'A nurse on site all day'],
            ['text' => 'Outdoor play every day'],
            ['text' => 'Two branches, one standard'],
        ],
        'strengths' => [
            ['name' => 'Small classes', 'description' => 'Teachers have time to notice when a child is stuck.'],
            ['name' => 'Reading first', 'description' => 'Each day opens with thirty minutes of reading.'],
            ['name' => 'Parents kept informed', 'description' => 'You hear from us early, not only on report day.'],
            ['name' => 'Safe arrival and pick-up', 'description' => 'Children leave only with an adult you have named.'],
        ],
        'gallery' => [
            ['image' => '/images/example/library.webp', 'caption' => 'Library with low shelves and a reading table'],
            ['image' => '/images/example/science-room.webp', 'caption' => 'Science room with a kit on every table'],
            ['image' => '/images/example/computer-room.webp', 'caption' => 'Computer room with a screen for each child'],
            ['image' => '/images/example/playing-field.webp', 'caption' => 'Playing field with a football goal'],
        ],
        'testimonials' => [
            ['quote' => 'My son used to hide his homework. Now he explains it to me.', 'name' => 'Sample Parent A', 'relation' => 'Parent, Grade 2', 'rating' => '5'],
            ['quote' => 'His teacher called in the second week, just to tell us how he was settling in.', 'name' => 'Sample Parent B', 'relation' => 'Parent, Nursery', 'rating' => '5'],
            ['quote' => 'She reads to her little brother every night. That started here.', 'name' => 'Sample Parent C', 'relation' => 'Parent, Grade 4', 'rating' => '4'],
        ],
        'news' => [
            ['title' => 'Open day at both branches', 'date' => '2027-01-23', 'summary' => 'Meet the teachers, see the classrooms and ask anything.', 'body' => 'Doors open at 9:00 and close at 13:00. Children are welcome. There is no need to book.', 'image' => '/images/example/playing-field.webp'],
            ['title' => 'Second term starts', 'date' => '2027-01-11', 'summary' => 'Classes begin at 8:00. Gates open at 7:30.', 'image' => '/images/example/classroom.webp'],
            ['title' => 'New books in the library', 'date' => '2026-12-04', 'summary' => 'Three hundred new titles, chosen with help from Grade 5.', 'image' => '/images/example/library.webp'],
        ],
        'faqs' => [
            ['question' => 'What ages do you accept?', 'answer' => 'From three years old, for Nursery, up to Grade 5.'],
            ['question' => 'How do I apply?', 'answer' => 'Fill in the admission form on this site. The office reads every application and contacts you to arrange a visit.'],
            ['question' => 'What do I need for the form?', 'answer' => 'The student\'s date of birth, your home address, and a phone number and email for a parent or guardian. Identity numbers are optional.'],
            ['question' => 'Can I visit before applying?', 'answer' => 'Yes. Call or write to the office and we will agree a time.'],
        ],
    ];

    /** Made-up families: name, birth date, gender, branch, class, day of applying. */
    private const APPLICATIONS = [
        ['Sample Student A', '2023-05-14', 'female', 'Main Branch', 'Nursery', '2026-12-01'],
        ['Sample Student B', '2020-02-03', 'male', 'Main Branch', 'Grade 1', '2026-12-04'],
        ['Sample Student C', '2018-09-21', 'female', 'Lakeside Branch', 'Grade 2', '2026-12-08'],
        ['Sample Student D', '2017-11-30', 'male', 'Main Branch', 'Grade 4', '2026-12-10'],
        ['Sample Student E', '2023-01-17', 'male', 'Lakeside Branch', 'Nursery', '2026-12-15'],
        ['Sample Student F', '2016-07-08', 'female', 'Main Branch', 'Grade 5', '2026-12-18'],
    ];

    public function run(SchoolSettings $settings): void
    {
        foreach (self::SETTINGS as $key => $value) {
            if (! $settings->has($key)) {
                $settings->set($key, $value);
            }
        }

        foreach (self::LISTS as $key => $rows) {
            $settings->setList($key, $settings->has($key) ? $this->completed($settings->list($key), $rows) : $rows);
        }

        foreach (self::BRANCHES as $name => $classes) {
            $branch = Branch::query()->firstOrCreate(['name' => $name]);

            foreach ($classes as $order => $class) {
                $branch->classes()->firstOrCreate(['name' => $class], ['sort_order' => $order]);
            }
        }

        $this->addApplications();
    }

    /** The fixed key keeps a second run from adding them again, or undoing a decision. */
    private function addApplications(): void
    {
        foreach (self::APPLICATIONS as $index => [$student, $born, $gender, $branchName, $className, $applied]) {
            $branch = Branch::query()->where('name', $branchName)->firstOrFail();
            $letter = substr($student, -1);

            $application = AdmissionApplication::query()->firstOrCreate(
                ['submission_key' => sprintf('00000000-0000-4000-8000-%012d', $index + 1)],
                [
                    'branch_id' => $branch->id,
                    'class_id' => $branch->classes()->where('name', $className)->firstOrFail()->id,
                    'student_name' => $student,
                    'date_of_birth' => $born,
                    'gender' => $gender,
                    'address' => ($index + 2).' Example Road, Lagos',
                    'guardian_name' => "Sample Guardian {$letter}",
                    'guardian_email' => 'guardian.'.strtolower($letter).'@example.com',
                    'guardian_phone' => '+44770090020'.$index,
                ],
            );

            if ($application->wasRecentlyCreated) {
                $application->forceFill(['created_at' => "{$applied} 09:30:00"])->save();
            }
        }
    }

    /**
     * Gives a saved example entry the fields added to it since. An entry that
     * was changed in any way is no longer ours, so it is left as it is.
     *
     * @param  list<array<string, string>>  $saved
     * @param  list<array<string, string>>  $examples
     * @return list<array<string, string>>
     */
    private function completed(array $saved, array $examples): array
    {
        return array_map(function (array $entry) use ($examples): array {
            foreach ($examples as $example) {
                if (array_diff_assoc($entry, $example) === []) {
                    return $example;
                }
            }

            return $entry;
        }, $saved);
    }
}
