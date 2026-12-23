<?php

namespace App\Enums;

/** What an account may do. The first name and the two for students match the reference's menu (doc 04); the others are ours. */
enum Permission: string
{
    case ViewAdmissions = 'admissions.view';
    case DecideAdmissions = 'admissions.decide';
    case ViewStudents = 'students.view';
    case EditStudents = 'students.edit';
    case ManageStaff = 'staff.manage';

    /** @return list<self> What someone also needs, or this one is of no use to them. */
    public function needs(): array
    {
        return match ($this) {
            self::DecideAdmissions => [self::ViewAdmissions],
            self::EditStudents => [self::ViewAdmissions, self::ViewStudents],
            default => [],
        };
    }
}
