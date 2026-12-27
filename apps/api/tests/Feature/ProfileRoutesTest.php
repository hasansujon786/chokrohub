<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileRoutesTest extends TestCase
{
    use RefreshDatabase;

    public function test_update_allows_authenticated_user_to_update_own_profile(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $this->patchJson('/api/profile/'.$user->id.'/update', ['name' => 'Self Updated'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Self Updated');
    }

    public function test_update_forbids_updating_another_users_profile(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create(['name' => 'Untouched']);

        Sanctum::actingAs($user);

        $this->patchJson('/api/profile/'.$otherUser->id.'/update', ['name' => 'Hacked'])
            ->assertForbidden();

        $this->assertDatabaseHas('users', ['id' => $otherUser->id, 'name' => 'Untouched']);
    }

    public function test_update_password_forbids_updating_another_users_password(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        Sanctum::actingAs($user);

        $this->patchJson('/api/profile/'.$otherUser->id.'/update-password', [
            'old_password' => 'password',
            'new_password' => 'N3wP@ss!',
        ])->assertForbidden();
    }
}
