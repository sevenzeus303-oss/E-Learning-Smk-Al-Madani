<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    /**
     * Add security-related headers to every response.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-Frame-Options', 'SAMEORIGIN');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');

        if ($request->isSecure()) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }

        $response->headers->set('Content-Security-Policy', $this->contentSecurityPolicy());

        return $response;
    }

    /**
     * Build a Content Security Policy that works with Inertia, Vite, and the
     * inline theme bootstrap in the root Blade view.
     */
    private function contentSecurityPolicy(): string
    {
        $devOrigins = '';

        if (app()->environment('local')) {
            $origins = [
                'http://localhost:5173',
                'http://127.0.0.1:5173',
                'http://[::1]:5173',
                'ws://localhost:5173',
                'ws://127.0.0.1:5173',
                'ws://[::1]:5173',
            ];

            $hotFile = public_path('hot');
            if (is_file($hotFile)) {
                $hotUrl = trim((string) @file_get_contents($hotFile));
                $parts = parse_url($hotUrl);
                if (is_array($parts) && isset($parts['scheme'], $parts['host'])) {
                    $port = isset($parts['port']) ? ':'.$parts['port'] : '';
                    $httpOrigin = $parts['scheme'].'://'.$parts['host'].$port;
                    $wsScheme = $parts['scheme'] === 'https' ? 'wss' : 'ws';
                    $origins[] = $httpOrigin;
                    $origins[] = $wsScheme.'://'.$parts['host'].$port;
                }
            }

            $devOrigins = ' '.implode(' ', array_values(array_unique($origins)));
        }

        $directives = [
            "default-src 'self'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'self'",
            "object-src 'none'",
            "img-src 'self' data: blob:".$devOrigins,
            "font-src 'self' data:".$devOrigins,
            "style-src 'self' 'unsafe-inline'".$devOrigins,
            "script-src 'self' 'unsafe-inline'".$devOrigins,
            "connect-src 'self'".$devOrigins,
        ];

        if (app()->isProduction()) {
            $directives[] = 'upgrade-insecure-requests';
        }

        return implode('; ', $directives);
    }
}
