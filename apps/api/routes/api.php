<?php

// use Illuminate\Http\Request;
// use Illuminate\Support\Facades\Route;
//
// Route::get('/user', function (Request $request) {
//     return $request->user();
// })->middleware('auth:sanctum');

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ParcelController;
// use App\Http\Controllers\Api\v1\ScanController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', fn () => response()->json(['status' => 'ok', 'service' => 'chokrohub-api']));

    Route::post('/auth/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        // Route::get('/parcels', [ParcelController::class, 'index']);
        // Route::post('/parcels', [ParcelController::class, 'store'])
        //     ->middleware('idempotent');

        // Route::post('/scans', [ScanController::class, 'store'])
        //     ->middleware('idempotent');
    });
});
