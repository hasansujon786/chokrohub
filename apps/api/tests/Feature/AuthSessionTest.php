<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Symfony\Component\HttpFoundation\Cookie;
use Tests\TestCase;

class AuthSessionTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_establishes_a_stateful_session_for_the_spa(): void
    {
        $user = User::factory()->create([
            'email' => 'jane@example.com',
            'password' => Hash::make('password'),
        ]);

        $this->withHeader('Origin', 'http://localhost:3000')
            ->withoutMiddleware(ValidateCsrfToken::class)
            ->postJson('/api/login', [
                'email' => 'jane@example.com',
                'password' => 'password',
            ])
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonMissingPath('data.access_token');

        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id);
    }

    public function test_bad_credentials_do_not_authenticate_the_session(): void
    {
        User::factory()->create([
            'email' => 'jane@example.com',
            'password' => Hash::make('password'),
        ]);

        $this->withHeader('Origin', 'http://localhost:3000')
            ->withoutMiddleware(ValidateCsrfToken::class)
            ->postJson('/api/login', [
                'email' => 'jane@example.com',
                'password' => 'wrong-password',
            ])
            ->assertUnauthorized();

        $this->getJson('/api/me')->assertUnauthorized();
    }

    public function test_session_cookie_authenticates_across_requests_and_logout_invalidates_it(): void
    {
        User::factory()->create([
            'email' => 'jane@example.com',
            'password' => Hash::make('password'),
        ]);

        $this->withCredentials()
            ->withHeader('Origin', 'http://localhost:3000')
            ->withoutMiddleware(ValidateCsrfToken::class);

        $login = $this->postJson('/api/login', [
            'email' => 'jane@example.com',
            'password' => 'password',
        ])->assertOk();

        $sessionCookieName = config('session.cookie');
        $this->withUnencryptedCookie($sessionCookieName, $this->cookieValue($login->headers->getCookies(), $sessionCookieName));

        $this->getJson('/api/me')->assertOk();

        $logout = $this->postJson('/api/logout')->assertOk();
        $this->withUnencryptedCookie($sessionCookieName, $this->cookieValue($logout->headers->getCookies(), $sessionCookieName));

        // Simulate a fresh request lifecycle where guard instances start clean.
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/me')->assertUnauthorized();
    }

    public function test_csrf_cookie_endpoint_issues_xsrf_cookie_for_stateful_frontend(): void
    {
        $response = $this->withHeader('Origin', 'http://localhost:3000')
            ->get('/sanctum/csrf-cookie');

        $response->assertStatus(204);

        $xsrfCookie = collect($response->headers->getCookies())
            ->first(fn (Cookie $cookie): bool => $cookie->getName() === 'XSRF-TOKEN');

        $this->assertNotNull($xsrfCookie);
    }

    /**
     * @param  array<int, Cookie>  $cookies
     */
    private function cookieValue(array $cookies, string $name): string
    {
        $cookie = collect($cookies)->first(fn (Cookie $item): bool => $item->getName() === $name);

        $this->assertNotNull($cookie, "Missing cookie [{$name}].");

        return $cookie->getValue();
    }
}
