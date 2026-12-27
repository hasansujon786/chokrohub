<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MeController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ResetPasswordController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\VerifyEmailController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok', 'service' => 'chokrohub-api']));

Route::controller(AuthController::class)
    ->group(function () {
        Route::post('/login', 'login');
        Route::post('/register', 'register');
        Route::post('/logout', 'logout');
    });

Route::prefix('email')
    ->controller(VerifyEmailController::class)
    ->group(function () {
        Route::post('/verification-notification', 'notify');
        Route::get('/verify/{id}/{hash}', 'verify')->name('verification.verify');
    });

Route::prefix('password')
    ->controller(ResetPasswordController::class)
    ->group(function () {
        Route::post('/reset-notification', 'notify');
        Route::post('/reset', 'reset')->name('password.update');
    });

Route::middleware('auth:sanctum')
    ->group(function () {
        Route::prefix('/me')
            ->controller(MeController::class)
            ->group(function () {
                Route::get('/', 'show')->name('me.show');
                Route::patch('/', 'update')->name('me.update');
                Route::patch('/password', 'updatePassword')->name('me.update-password');
            });

        Route::prefix('/profile')
            ->controller(ProfileController::class)
            ->group(function () {
                Route::patch('/{user}/update', 'update');
                Route::patch('/{user}/update-password', 'updatePassword');
            });

        Route::apiResource('users', UserController::class);
    });
