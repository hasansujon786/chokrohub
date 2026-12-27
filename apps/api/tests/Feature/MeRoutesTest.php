<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MeRoutesTest extends TestCase
{
    use RefreshDatabase;

    public function test_returns_401_when_unauthenticated(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
        $this->patchJson('/api/me', ['name' => 'Updated Name'])->assertUnauthorized();
        $this->patchJson('/api/me/password', [
            'old_password' => 'password',
            'new_password' => 'N3wP@ss!',
        ])->assertUnauthorized();
    }

    public function test_get_returns_authenticated_user(): void
    {
        $user = User::factory()->create([
            'name' => 'Jane Doe',
            'email' => 'jane@example.com',
        ]);
        $otherUser = User::factory()->create();

        Sanctum::actingAs($user);

        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.name', 'Jane Doe')
            ->assertJsonPath('data.email', 'jane@example.com')
            ->assertJsonPath('data.role', $user->role)
            ->assertJsonMissing(['data.id' => $otherUser->id]);
    }

    public function test_patch_updates_authenticated_user(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $this->patchJson('/api/me', [
            'name' => 'Updated Name',
            'email' => 'updated@example.com',
        ])
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.name', 'Updated Name')
            ->assertJsonPath('data.email', 'updated@example.com');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'Updated Name',
            'email' => 'updated@example.com',
        ]);
    }

    public function test_patch_rejects_email_already_used_by_another_user(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create(['email' => 'taken@example.com']);

        Sanctum::actingAs($user);

        $this->patchJson('/api/me', ['email' => $otherUser->email])
            ->assertStatus(400)
            ->assertJsonPath('status', 'error')
            ->assertJsonValidationErrors('email');

        $this->assertDatabaseHas('users', ['id' => $user->id, 'email' => $user->email]);
    }

    public function test_patch_password_updates_password(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $this->patchJson('/api/me/password', [
            'old_password' => 'password',
            'new_password' => 'N3wP@ss!',
        ])
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.id', $user->id);

        $this->assertTrue(Hash::check('N3wP@ss!', $user->fresh()->password));
    }

    public function test_patch_password_rejects_incorrect_old_password(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $this->patchJson('/api/me/password', [
            'old_password' => 'wrong-password',
            'new_password' => 'N3wP@ss!',
        ])
            ->assertStatus(400)
            ->assertJsonPath('status', 'error')
            ->assertJsonValidationErrors('old_password');

        $this->assertTrue(Hash::check('password', $user->fresh()->password));
    }
}
