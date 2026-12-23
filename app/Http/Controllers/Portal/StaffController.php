<?php

namespace App\Http\Controllers\Portal;

use App\Enums\Permission;
use App\Enums\StaffAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\StaffRequest;
use App\Models\Branch;
use App\Models\StaffChange;
use App\Models\User;
use Closure;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class StaffController extends Controller
{
    private const PER_PAGE = 20;

    public function index(#[CurrentUser] User $user): Response|RedirectResponse
    {
        $page = $this->visibleTo($user)
            ->with(['branches' => fn ($query) => $query->whereKey($user->branchIds())->orderBy('name')])
            ->orderBy('name')->orderBy('id')
            ->paginate(self::PER_PAGE);

        if ($page->currentPage() > $page->lastPage()) {
            return redirect($page->url($page->lastPage()));
        }

        return Inertia::render('portal/staff/index', [
            'people' => $page->getCollection()->map(fn (User $person) => [
                'id' => $person->id,
                'name' => $person->name,
                'email' => $person->email,
                'permissions' => $person->permissions,
                'branches' => $person->branches->pluck('name'),
                'is_you' => $person->is($user),
            ]),
            'pages' => [
                'current' => $page->currentPage(),
                'last' => $page->lastPage(),
                'previous' => $page->previousPageUrl(),
                'next' => $page->nextPageUrl(),
            ],
        ]);
    }

    public function create(#[CurrentUser] User $user): Response
    {
        return Inertia::render('portal/staff/new', ['choices' => $this->choicesOf($user)]);
    }

    public function store(StaffRequest $request, #[CurrentUser] User $user): RedirectResponse
    {
        try {
            [$person, $link] = DB::transaction(function () use ($request, $user) {
                $this->lockAndCheck($user, $request);

                // Nobody knows this password: the link replaces it.
                $person = User::query()->create([...$request->safe(['name', 'email']), 'password' => Str::password(40)]);
                $person->grant($request->permissions(), $request->branchIds());
                $this->record($person, $user, StaffAction::Added);

                return [$person, $person->makePasswordLink()];
            });
        } catch (UniqueConstraintViolationException) {
            // Someone else added the same email a moment ago.
            throw ValidationException::withMessages(['email' => 'An account already uses this email.']);
        }

        Inertia::flash('link', $link);

        return redirect("/app/staff/{$person->id}")->with('status', "{$person->name} has been added. Send them the link below.");
    }

    public function show(string $person, #[CurrentUser] User $user): Response
    {
        $person = $this->visibleTo($user)->findOrFail($person);
        $shared = array_values(array_intersect($person->branchIds(), $user->branchIds()));

        return Inertia::render('portal/staff/show', [
            'person' => [
                ...$person->only('id', 'name', 'email', 'permissions'),
                'branches' => $shared,
                'is_you' => $person->is($user),
                'can_change' => $user->mayManage($person),
            ],
            'choices' => $this->choicesOf($user),
            'history' => $person->staffChanges()->with('changedBy:id,name')->limit(20)->get()
                ->map(fn (StaffChange $change) => [
                    'id' => $change->id,
                    'action' => $change->action->value,
                    'by' => $change->changedBy?->name,
                    'at' => $change->created_at->toIso8601String(),
                ]),
        ]);
    }

    public function update(StaffRequest $request, string $person, #[CurrentUser] User $user): RedirectResponse
    {
        $message = $this->change($person, $user, function (User $person) use ($request, $user) {
            $this->lockAndCheck($user, $request);

            // Otherwise an old page could quietly give back access that was just taken away.
            if ((int) $person->staffChanges()->value('id') !== (int) $request->validated('seen')) {
                throw ValidationException::withMessages([
                    'seen' => 'A colleague changed this account while you had it open. This is how it is now. Nothing you chose was saved.',
                ]);
            }

            $permissions = $request->permissions();
            $branchIds = $request->branchIds();

            if ($person->permissions === array_column($permissions, 'value') && collect($person->branchIds())->sort()->values()->all() === collect($branchIds)->sort()->values()->all()) {
                return 'Nothing to save: their access is already like this.';
            }

            $person->grant($permissions, $branchIds);
            // Whoever made or kept an earlier link must not reach the new access with it.
            Password::deleteToken($person);
            $this->record($person, $user, StaffAction::AccessChanged);

            return $permissions === []
                ? "{$person->name} can no longer open anything. This works at once, even if they are signed in."
                : 'Access saved. It works at once. If they have not used their link yet, make a new one.';
        });

        return redirect("/app/staff/{$person}")->with('status', $message);
    }

    public function link(string $person, #[CurrentUser] User $user): RedirectResponse
    {
        $link = $this->change($person, $user, function (User $person) use ($user) {
            $this->record($person, $user, StaffAction::LinkMade);

            return $person->makePasswordLink();
        });

        Inertia::flash('link', $link);

        return redirect("/app/staff/{$person}")->with('status', 'New link made. Any earlier link has stopped working.');
    }

    /**
     * People who share a branch with this account. Anyone else is "not found".
     *
     * @return Builder<User>
     */
    private function visibleTo(User $user): Builder
    {
        return User::query()->whereHas('branches', fn ($query) => $query->whereKey($user->branchIds()));
    }

    /** @return array{permissions: list<string>, branches: list<array{id: int, name: string}>} */
    private function choicesOf(User $user): array
    {
        return [
            'permissions' => $user->permissions,
            'branches' => array_values($user->branches()->orderBy('name')->get()
                ->map(fn (Branch $branch) => ['id' => $branch->id, 'name' => $branch->name])->all()),
        ];
    }

    /**
     * Runs the change with both accounts locked, so that two people cannot
     * change each other at the same moment, each on access already lost.
     *
     * @param  Closure(User): string  $change
     */
    private function change(string $id, User $user, Closure $change): string
    {
        return DB::transaction(function () use ($id, $user, $change) {
            User::query()->whereKey([$user->id, (int) $id])->orderBy('id')->lockForUpdate()->get();
            $person = $this->visibleTo($user)->findOrFail($id);
            abort_unless($user->refresh()->mayManage($person), 403);

            return $change($person);
        });
    }

    /** The form was checked against the access this account had a moment ago. It may be gone by now. */
    private function lockAndCheck(User $user, StaffRequest $request): void
    {
        User::query()->whereKey($user->id)->lockForUpdate()->first();
        $user->refresh();

        abort_unless(
            $user->hasPermission(Permission::ManageStaff)
                && $user->holds(array_column($request->permissions(), 'value'), $request->branchIds()),
            403,
        );
    }

    private function record(User $person, User $by, StaffAction $action): void
    {
        $person->staffChanges()->create(['changed_by' => $by->id, 'action' => $action]);
    }
}
