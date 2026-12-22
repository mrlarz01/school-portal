<?php

namespace App\Http\Controllers;

use App\Http\Requests\AdmissionRequest;
use App\Models\AdmissionApplication;
use App\Models\Branch;
use App\Models\SchoolClass;
use App\Support\IdentityFormat;
use App\Support\SchoolSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdmissionController extends Controller
{
    public function create(SchoolSettings $settings): Response
    {
        $identity = IdentityFormat::for($settings->country());

        return Inertia::render('admission/apply', [
            'identity' => [
                'label' => $identity->label,
                'hint' => $identity->hint,
                'birth_record_label' => $identity->birthRecordLabel,
                'pattern' => $identity->pattern,
            ],
            'branches' => Branch::query()->with('classes')->orderBy('name')->get()->map(fn (Branch $branch) => [
                'id' => $branch->id,
                'name' => $branch->name,
                'classes' => $branch->classes->map(fn (SchoolClass $class) => $class->only('id', 'name'))->values(),
            ]),
        ]);
    }

    public function store(AdmissionRequest $request): RedirectResponse
    {
        $data = $request->application();
        // The form keeps its key until it is closed, so a double press saves one application.
        $application = AdmissionApplication::query()->createOrFirst(['submission_key' => $data['submission_key']], $data);

        $request->session()->put('admission_reference', $application->reference);

        return redirect('/admission/received');
    }

    public function received(Request $request): Response|RedirectResponse
    {
        $reference = $request->session()->get('admission_reference');

        return $reference === null
            ? redirect('/admission')
            : Inertia::render('admission/received', ['reference' => $reference]);
    }
}
