<?php

declare(strict_types=1);

namespace App\UseCases\Auth;

use App\Exceptions\Auth\InvalidCredentialsException;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

final class LoginUseCase
{
    /**
     * Verify credentials and return the authenticated user.
     *
     * @param  array{email: string, password: string}  $data
     */
    public function handle(array $data): User
    {
        $user = User::query()
            ->where('email', $data['email'])
            ->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw new InvalidCredentialsException;
        }

        return $user;
    }
}
