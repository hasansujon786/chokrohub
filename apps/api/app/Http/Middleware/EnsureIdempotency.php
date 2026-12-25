<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class EnsureIdempotency
{
    public function handle(Request $request, Closure $next): Response
    {
        $key = $request->header('Idempotency-Key');

        if (! $key) {
            return response()->json([
                'message' => 'Idempotency-Key header is required.',
                'code' => 'IDEMPOTENCY_KEY_MISSING',
            ], 400);
        }

        $userId = $request->user()?->id;
        $route = $request->route()?->uri() ?? $request->path();

        $existing = DB::table('idempotency_keys')
            ->where('user_id', $userId)
            ->where('key', $key)
            ->where('route', $route)
            ->first();

        if ($existing) {
            return response()->json(
                json_decode($existing->response_body, true),
                $existing->status_code,
                ['X-Idempotent-Replay' => 'true']
            );
        }

        $response = $next($request);

        if ($response instanceof JsonResponse && $response->getStatusCode() < 500) {
            DB::table('idempotency_keys')->insert([
                'user_id' => $userId,
                'key' => $key,
                'route' => $route,
                'status_code' => $response->getStatusCode(),
                'response_body' => $response->getContent(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        return $response;
    }
}
