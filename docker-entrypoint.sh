#!/bin/bash
set -e

# Generate .env from environment variables if no .env exists
if [ ! -f .env ]; then
    cp .env.example .env
fi

# Generate APP_KEY if not provided via env var and not already in .env
if [ -z "$APP_KEY" ] && ! grep -q "^APP_KEY=base64:" .env 2>/dev/null; then
    NEW_KEY=$(php -r "echo 'base64:' . base64_encode(random_bytes(32));")
    sed -i "s|^APP_KEY=.*|APP_KEY=${NEW_KEY}|" .env
    export APP_KEY="${NEW_KEY}"
fi

# Cache configuration for performance
php artisan config:cache
php artisan route:cache
php artisan view:cache

exec php artisan serve --host=0.0.0.0 --port="${PORT:-8080}"
