#!/bin/bash
set -e

echo "==> Adding Remi repository for PHP 8.3..."
dnf install -y https://rpms.remirepo.net/enterprise/remi-release-9.rpm
dnf config-manager --set-enabled remi

echo "==> Installing PHP 8.3 and extensions..."
dnf install -y php83-php-cli php83-php-mbstring php83-php-gd php83-php-bcmath php83-php-xml php83-php-intl php83-php-zip php83-php-curl php83-php-tokenizer php83-php-ctype php83-php-fileinfo

# Remi installs to /opt/remi/php83/root/usr/bin/php — symlink it
ln -sf /opt/remi/php83/root/usr/bin/php /usr/local/bin/php

echo "==> PHP version:"
php -v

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
