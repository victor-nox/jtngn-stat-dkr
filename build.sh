#!/bin/bash
set -e

echo "==> Installing PHP and extensions..."
dnf install -y php8.3 php8.3-mbstring php8.3-gd php8.3-bcmath php8.3-xml php8.3-intl php8.3-zip php8.3-curl php8.3-tokenizer

echo "==> Installing Composer..."
php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
php composer-setup.php --quiet
rm composer-setup.php
export COMPOSER_HOME="$PWD/.composer"

echo "==> Installing Composer dependencies..."
php composer.phar install --no-dev --optimize-autoloader --no-interaction

echo "==> Installing NPM dependencies and building assets..."
npm ci
npm run build

echo "==> Warming Stache..."
php please stache:warm -n -q

echo "==> Generating static site..."
php please ssg:generate

echo "==> Build complete!"
