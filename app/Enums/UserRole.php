<?php

namespace App\Enums;

enum UserRole: string
{
    case Teacher = 'teacher';
    case Student = 'student';

    public function label(): string
    {
        return match ($this) {
            self::Teacher => 'Guru',
            self::Student => 'Siswa',
        };
    }
}
