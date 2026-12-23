<?php

namespace App\Http\Controllers\Portal;

use App\Enums\ApplicationStatus;
use App\Enums\Permission;
use App\Http\Controllers\Controller;
use App\Http\Requests\AdmissionDecisionRequest;
use App\Models\AdmissionApplication;
use App\Models\AdmissionDecision;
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

class AdmissionsController extends Controller
{
    private const PER_PAGE = 20;

    public function index(Request $request, #[CurrentUser] User $user): Response|RedirectResponse
    {
        $branches = $user->branches()->orderBy('name')->get();
        $branch = $branches->firstWhere('id', $request->integer('branch'));
        $chosen = $request->query('status');
        $status = ApplicationStatus::tryFrom(is_string($chosen) ? $chosen : '');
        $filter = $chosen === 'all' ? 'all' : ($status ?? ApplicationStatus::Pending)->value;

        $applications = AdmissionApplication::query()
            ->visibleTo($user)
            ->when($branch, fn ($query) => $query->where('branch_id', $branch?->id));

        $counts = $applications->clone()->toBase()
            ->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        $page = $applications
            ->when($filter !== 'all', fn ($query) => $query->where('status', $filter))
            ->with(['branch:id,name', 'schoolClass:id,name'])
            ->latest()->latest('id')
            ->paginate(self::PER_PAGE)->withQueryString();

        if ($page->currentPage() > $page->lastPage()) {
            return redirect($page->url($page->lastPage()));
        }

        return Inertia::render('portal/admissions/index', [
            'applications' => $page->getCollection()->map(fn (AdmissionApplication $application) => [
                'reference' => $application->reference,
                'student' => $application->student_name,
                'class' => $application->schoolClass?->name,
                'branch' => $application->branch?->name,
                'status' => $application->status->value,
                'applied_at' => $application->created_at->toIso8601String(),
            ]),
            'pages' => [
                'current' => $page->currentPage(),
                'last' => $page->lastPage(),
                'previous' => $page->previousPageUrl(),
                'next' => $page->nextPageUrl(),
            ],
            'counts' => [
                'pending' => (int) $counts->get('pending', 0),
                'accepted' => (int) $counts->get('accepted', 0),
                'declined' => (int) $counts->get('declined', 0),
                'all' => (int) $counts->sum(),
            ],
            'filter' => ['status' => $filter, 'branch' => $branch?->id],
            'branches' => $branches->map(fn ($branch) => $branch->only('id', 'name')),
        ]);
    }

    public function show(string $reference, #[CurrentUser] User $user, SchoolSettings $settings): Response
    {
        // Someone else's branch is "not found", so a reference cannot be tested.
        $application = AdmissionApplication::query()
            ->visibleTo($user)
            ->with(['branch:id,name', 'schoolClass:id,name', 'decisions.user:id,name', 'student:id,admission_application_id,number'])
            ->where('reference', $reference)
            ->firstOrFail();
        $identity = IdentityFormat::for($settings->country());

        return Inertia::render('portal/admissions/show', [
            'application' => [
                ...$application->only([
                    'reference', 'student_name', 'student_email', 'student_phone', 'gender',
                    'student_identity', 'birth_record', 'recent_school', 'address',
                    'guardian_name', 'guardian_email', 'guardian_phone', 'guardian_identity',
                ]),
                'status' => $application->status->value,
                'date_of_birth' => $application->date_of_birth->toDateString(),
                'class' => $application->schoolClass?->name,
                'branch' => $application->branch?->name,
                'applied_at' => $application->created_at->toIso8601String(),
            ],
            'history' => $application->decisions->map(fn (AdmissionDecision $decision) => [
                'id' => $decision->id,
                'status' => $decision->status->value,
                'by' => $decision->user?->name,
                'at' => $decision->created_at->toIso8601String(),
            ]),
            'labels' => ['identity' => $identity->label, 'birth_record' => $identity->birthRecordLabel],
            'student' => $application->student?->number,
            'can_decide' => $application->student === null && $user->hasPermission(Permission::DecideAdmissions),
            'can_enrol' => $application->student === null && $application->status === ApplicationStatus::Accepted
                && $user->hasPermission(Permission::EditStudents) && $user->hasPermission(Permission::ViewStudents),
        ]);
    }

    public function decide(AdmissionDecisionRequest $request, string $reference, #[CurrentUser] User $user): RedirectResponse
    {
        $status = $request->status();

        DB::transaction(function () use ($request, $reference, $user, $status) {
            $application = AdmissionApplication::query()
                ->visibleTo($user)->where('reference', $reference)->lockForUpdate()->firstOrFail();

            // A second press, or a colleague who decided the same: nothing left to do.
            if ($application->status === $status) {
                return;
            }

            if ($application->status !== $request->from()) {
                throw ValidationException::withMessages([
                    'status' => "A colleague has just marked this application as {$application->status->value}. Check it, then decide again.",
                ]);
            }

            if ($application->student()->exists()) {
                throw ValidationException::withMessages([
                    'student' => 'This application has a student record, so its decision can no longer change.',
                ]);
            }

            $application->status = $status;
            $application->save();
            $application->decisions()->create(['user_id' => $user->id, 'status' => $status]);
        });

        return redirect("/app/admissions/{$reference}")
            ->with('status', "Marked as {$status->value}. The family has not been told: contact them yourself.");
    }
}
