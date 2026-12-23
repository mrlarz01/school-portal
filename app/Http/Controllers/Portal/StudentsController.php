<?php

namespace App\Http\Controllers\Portal;

use App\Enums\ApplicationStatus;
use App\Http\Controllers\Controller;
use App\Models\AdmissionApplication;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use App\Support\IdentityFormat;
use App\Support\SchoolSettings;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class StudentsController extends Controller
{
    private const PER_PAGE = 20;

    public function index(Request $request, #[CurrentUser] User $user): Response|RedirectResponse
    {
        $branches = $user->branches()->orderBy('name')->get();
        $branch = $branches->firstWhere('id', $request->integer('branch'));

        // By name, so "Grade 2" means that class in every branch shown.
        $classes = SchoolClass::names($branch ? [$branch->id] : $branches->modelKeys());
        $class = in_array($request->query('class'), $classes, true) ? $request->query('class') : null;

        $page = Student::query()
            ->visibleTo($user)
            ->when($branch, fn ($query) => $query->where('branch_id', $branch?->id))
            ->when($class, fn ($query) => $query->whereRelation('schoolClass', 'name', $class))
            ->with(['branch:id,name', 'schoolClass:id,name'])
            ->orderByRaw('lower(name)')->orderBy('id')
            ->paginate(self::PER_PAGE)->withQueryString();

        if ($page->currentPage() > $page->lastPage()) {
            return redirect($page->url($page->lastPage()));
        }

        return Inertia::render('portal/students/index', [
            'students' => $page->getCollection()->map(fn (Student $student) => [
                'number' => $student->number,
                'name' => $student->name,
                'class' => $student->schoolClass?->name,
                'branch' => $student->branch?->name,
            ]),
            'total' => $page->total(),
            'pages' => [
                'current' => $page->currentPage(),
                'last' => $page->lastPage(),
                'previous' => $page->previousPageUrl(),
                'next' => $page->nextPageUrl(),
            ],
            'filter' => ['branch' => $branch?->id, 'class' => $class],
            'branches' => $branches->map(fn ($branch) => $branch->only('id', 'name')),
            'classes' => $classes,
        ]);
    }

    public function show(string $number, #[CurrentUser] User $user, SchoolSettings $settings): Response
    {
        // Someone else's branch is "not found", so a number cannot be tested.
        $student = Student::query()
            ->visibleTo($user)
            ->with(['branch:id,name', 'schoolClass:id,name', 'application:id,reference', 'creator:id,name'])
            ->where('number', $number)
            ->firstOrFail();
        $identity = IdentityFormat::for($settings->country());

        return Inertia::render('portal/students/show', [
            'student' => [
                ...$student->only([
                    'number', 'name', 'email', 'phone', 'gender', 'identity', 'birth_record', 'recent_school', 'address',
                    'guardian_name', 'guardian_email', 'guardian_phone', 'guardian_identity',
                ]),
                'date_of_birth' => $student->date_of_birth->toDateString(),
                'class' => $student->schoolClass?->name,
                'branch' => $student->branch?->name,
                'application' => $student->application?->reference,
                'created_by' => $student->creator?->name,
                'created_at' => $student->created_at->toIso8601String(),
            ],
            'labels' => ['identity' => $identity->label, 'birth_record' => $identity->birthRecordLabel],
        ]);
    }

    /** Turns an accepted application into a student record. */
    public function store(string $reference, #[CurrentUser] User $user): RedirectResponse
    {
        [$student, $isNew] = DB::transaction(function () use ($reference, $user) {
            // The same lock as for a decision, so the two cannot cross.
            $application = AdmissionApplication::query()
                ->visibleTo($user)->where('reference', $reference)->lockForUpdate()->firstOrFail();

            // A second press, or a colleague who was first: show the record there is.
            if ($application->student !== null) {
                return [$application->student, false];
            }

            if ($application->status !== ApplicationStatus::Accepted) {
                throw ValidationException::withMessages([
                    'student' => "This application is now marked as {$application->status->value}. Only an accepted one can become a student record.",
                ]);
            }

            return [Student::createFrom($application, $user), true];
        });

        return redirect("/app/students/{$student->number}")->with('status', $isNew
            ? 'Student record created. The family has not been told: contact them yourself.'
            : 'This student record had already been created.');
    }
}
