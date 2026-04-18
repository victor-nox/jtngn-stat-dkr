# Stage 1: Build frontend assets
FROM node:20-alpine AS assets
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY vite.config.js ./
COPY resources/ resources/
COPY content/ content/
RUN npm run build

# Stage 2: PHP application
FROM php:8.4-cli

# Install system dependencies and PHP extensions
RUN apt-get update && apt-get install -y --no-install-recommends \
    libicu-dev libzip-dev libgd-dev libxml2-dev libcurl4-openssl-dev \
    && docker-php-ext-install intl zip gd bcmath xml curl ctype fileinfo pcntl sockets \
    && apt-get clean && rm -rf /var/lib/apt/lists/* \
    && echo "expose_php = Off" > /usr/local/etc/php/conf.d/security.ini

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Copy composer files first for layer caching
COPY composer.json composer.lock ./
RUN composer install --no-dev --optimize-autoloader --no-interaction --no-scripts

# Copy the rest of the application
COPY . .

# Copy built assets from stage 1
COPY --from=assets /app/public/build public/build

# Run post-install scripts now that all files are present
RUN composer dump-autoload --optimize

# Set permissions
RUN chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

# Create SQLite database if needed
RUN touch database/database.sqlite && chown www-data:www-data database/database.sqlite

COPY docker-entrypoint.sh /usr/local/bin/
EXPOSE 8080

CMD ["docker-entrypoint.sh"]
