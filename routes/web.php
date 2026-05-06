<?php

use Illuminate\Support\Facades\Route;

// Phase 5 — slug rename, kept for inbound links.
Route::redirect('/vie-quotidienne', '/vie-locale', 301);

// Route::statamic('example', 'example-view', [
//    'title' => 'Example'
// ]);
