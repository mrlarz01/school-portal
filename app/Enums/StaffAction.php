<?php

namespace App\Enums;

enum StaffAction: string
{
    case Added = 'added';
    case AccessChanged = 'access';
    case LinkMade = 'link';
}
