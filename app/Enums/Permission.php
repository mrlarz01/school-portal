<?php

namespace App\Enums;

/** What an account may do. The first name matches the reference's menu (doc 04); the others are ours. */
enum Permission: string
{
    case ViewAdmissions = 'admissions.view';
    case DecideAdmissions = 'admissions.decide';
    case ManageStaff = 'staff.manage';
}
