<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Fortify\Features;

abstract class TestCase extends BaseTestCase
{
    public const CAPTCHA_ANSWER = 7;

    protected function withCaptcha(int $answer = self::CAPTCHA_ANSWER): static
    {
        return $this->withSession(['login_captcha_answer' => $answer]);
    }

    protected function skipUnlessFortifyHas(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }
}
