<?php

namespace App\Support;

use Illuminate\Http\Request;

class LoginCaptcha
{
    private const SESSION_KEY = 'login_captcha_answer';

    /**
     * Build a simple arithmetic captcha and remember the answer in the
     * session. Stored server-side so it cannot be tampered with.
     */
    public static function make(Request $request): string
    {
        $left = random_int(1, 9);
        $right = random_int(1, 9);

        $request->session()->put(self::SESSION_KEY, $left + $right);

        return "Berapa hasil dari {$left} + {$right}?";
    }

    /**
     * Validate the submitted captcha answer against the session value.
     */
    public static function validate(Request $request): bool
    {
        $expected = $request->session()->get(self::SESSION_KEY);

        if ($expected === null) {
            return false;
        }

        return (int) $request->input('captcha_answer') === (int) $expected;
    }

    /**
     * Consume the current captcha so the same answer cannot be reused.
     */
    public static function consume(Request $request): void
    {
        $request->session()->forget(self::SESSION_KEY);
    }
}
