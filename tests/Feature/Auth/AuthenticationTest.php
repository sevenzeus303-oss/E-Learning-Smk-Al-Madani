<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\RateLimiter;
use Laravel\Fortify\Features;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_screen_can_be_rendered()
    {
        $response = $this->get(route('login'));

        $response->assertOk();
    }

    public function test_users_can_authenticate_using_the_login_screen()
    {
        $user = User::factory()->create();

        $response = $this->withCaptcha()->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
            'captcha_answer' => self::CAPTCHA_ANSWER,
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_users_with_two_factor_enabled_are_redirected_to_two_factor_challenge()
    {
        $this->skipUnlessFortifyHas(Features::twoFactorAuthentication());

        Features::twoFactorAuthentication([
            'confirm' => true,
            'confirmPassword' => true,
        ]);

        $user = User::factory()->withTwoFactor()->create();

        $response = $this->withCaptcha()->post(route('login'), [
            'email' => $user->email,
            'password' => 'password',
            'captcha_answer' => self::CAPTCHA_ANSWER,
        ]);

        $response->assertRedirect(route('two-factor.login'));
        $response->assertSessionHas('login.id', $user->id);
        $this->assertGuest();
    }

    public function test_users_can_not_authenticate_with_invalid_password()
    {
        $user = User::factory()->create();

        $response = $this->withCaptcha()->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
            'captcha_answer' => self::CAPTCHA_ANSWER,
        ]);

        $response->assertSessionMissing('login_captcha_answer');
        $this->assertGuest();
    }

    public function test_captcha_must_be_requested_again_after_a_failed_attempt()
    {
        $user = User::factory()->create();

        $this->withCaptcha()->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
            'captcha_answer' => self::CAPTCHA_ANSWER,
        ]);

        // The captcha has already been consumed, so retrying with the same
        // answer (without loading a new question) must be rejected.
        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
            'captcha_answer' => self::CAPTCHA_ANSWER,
        ])->assertSessionHasErrors('captcha_answer');

        $this->assertGuest();
    }

    public function test_users_can_not_authenticate_with_invalid_captcha()
    {
        $user = User::factory()->create();

        $this->withCaptcha()->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
            'captcha_answer' => self::CAPTCHA_ANSWER + 1,
        ])->assertSessionHasErrors('captcha_answer');

        $this->assertGuest();
    }

    public function test_users_can_logout()
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('logout'));

        $response->assertRedirect(route('home'));

        $this->assertGuest();
    }

    public function test_users_are_rate_limited()
    {
        $user = User::factory()->create();

        RateLimiter::increment(md5('login'.implode('|', [$user->email, '127.0.0.1'])), amount: 5);

        $response = $this->withCaptcha()->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
            'captcha_answer' => self::CAPTCHA_ANSWER,
        ]);

        $response->assertTooManyRequests();
    }
}
