<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Profile\UpdatePasswordRequest;
use App\Http\Requests\Profile\UpdateRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\UseCases\Profile\UpdatePasswordUseCase;
use App\UseCases\User\UpdateUseCase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Knuckles\Scribe\Attributes\Authenticated;
use Knuckles\Scribe\Attributes\Group;
use Knuckles\Scribe\Attributes\ResponseFromApiResource;

#[Group('Profile')]
#[Authenticated()]
class MeController extends Controller
{
    #[ResponseFromApiResource(UserResource::class, User::class)]
    public function show(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user('sanctum');

        return $this->successJsonResponse([
            'message' => 'User retrieved successfully',
            'data' => new UserResource($user),
        ]);
    }

    public function update(UpdateRequest $request, UpdateUseCase $useCase): JsonResponse
    {
        /** @var User $user */
        $user = $request->user('sanctum');
        $data = $useCase->handle($user, $request->validated());

        return $this->successJsonResponse([
            'message' => 'User updated successfully',
            'data' => new UserResource($data),
        ]);
    }

    public function updatePassword(UpdatePasswordRequest $request, UpdatePasswordUseCase $useCase): JsonResponse
    {
        /** @var User $user */
        $user = $request->user('sanctum');
        $data = $useCase->handle($user, $request->safe()->except('old_password'));

        return $this->successJsonResponse([
            'message' => 'User updated successfully',
            'data' => new UserResource($data),
        ]);
    }
}
