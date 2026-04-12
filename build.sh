#!/bin/bash
set -e

echo "==> Installing Composer dependencies..."
composer install --no-dev --optimize-autoloader --no-interaction

echo "==> Installing NPM dependencies and building assets..."
npm ci
npm run build

echo "==> Build complete!"
