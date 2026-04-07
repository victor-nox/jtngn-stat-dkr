#!/bin/bash
set -e

echo "==> Installing PHP extensions..."
yum install -y php82-php-mbstring php82-php-gd php82-php-bcmath php82-php-xml php82-php-fpm php82-php-intl php82-php-zip 2>/dev/null || true

echo "==> Installing Composer dependencies..."
composer install --no-dev --optimize-autoloader --no-interaction

echo "==> Installing NPM dependencies and building assets..."
npm ci
npm run build

echo "==> Warming Stache..."
php please stache:warm -n -q

echo "==> Generating static site..."
php please ssg:generate

echo "==> Build complete!"
