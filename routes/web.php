<?php

use App\Http\Controllers\Dashboard\ContactController;
use App\Http\Controllers\Dashboard\DashboardController;
use App\Http\Controllers\Dashboard\InquiryContactController;
use App\Http\Controllers\Dashboard\InquiryController as DashboardInquiryController;
use App\Http\Controllers\Dashboard\InquiryNoteController;
use App\Http\Controllers\Dashboard\PropertyController as DashboardPropertyController;
use App\Http\Controllers\Dashboard\PropertyImageController;
use App\Http\Controllers\Dashboard\UserController;
use App\Http\Controllers\Public\HomeController;
use App\Http\Controllers\Public\InquiryController;
use App\Http\Controllers\Public\PropertyController;
use App\Services\Seo;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Portal público
|--------------------------------------------------------------------------
*/
Route::get('/', HomeController::class)->name('home');

Route::get('propiedades', [PropertyController::class, 'index'])->name('properties.index');
Route::get('propiedades/{slug}', [PropertyController::class, 'show'])->name('properties.show');
Route::post('propiedades/{slug}/consultas', [InquiryController::class, 'store'])
    ->middleware('throttle:inquiries')
    ->name('properties.inquiries.store');

Route::get('nosotros', function () {
    Seo::share('Nosotros', 'Conoce TuHogar., tu aliado para comprar, vender o alquilar propiedades.');

    return inertia('public/about');
})->name('about');

Route::get('contacto', function () {
    Seo::share('Contacto', 'Ponte en contacto con el equipo de TuHogar.');

    return inertia('public/contact');
})->name('contact');

/*
|--------------------------------------------------------------------------
| Panel administrativo
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified', 'active'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::prefix('dashboard')->name('dashboard.')->group(function () {
        Route::resource('properties', DashboardPropertyController::class);
        Route::patch('properties/{property}/publish', [DashboardPropertyController::class, 'publish'])->name('properties.publish');

        Route::post('properties/{property}/images', [PropertyImageController::class, 'store'])->name('properties.images.store');
        Route::put('properties/{property}/images/order', [PropertyImageController::class, 'reorder'])->name('properties.images.reorder');
        Route::patch('properties/{property}/images/{image}', [PropertyImageController::class, 'update'])->name('properties.images.update');
        Route::delete('properties/{property}/images/{image}', [PropertyImageController::class, 'destroy'])->name('properties.images.destroy');

        Route::get('inquiries', [DashboardInquiryController::class, 'index'])->name('inquiries.index');
        Route::get('inquiries/{inquiry}', [DashboardInquiryController::class, 'show'])->name('inquiries.show');
        Route::patch('inquiries/{inquiry}', [DashboardInquiryController::class, 'update'])->name('inquiries.update');
        Route::post('inquiries/{inquiry}/contact', [InquiryContactController::class, 'store'])->name('inquiries.contact.store');
        Route::post('inquiries/{inquiry}/notes', [InquiryNoteController::class, 'store'])->name('inquiries.notes.store');

        Route::resource('contacts', ContactController::class)->except('show');
        Route::patch('contacts/{contact}/toggle', [ContactController::class, 'toggle'])->name('contacts.toggle');

        Route::resource('users', UserController::class)->except(['show', 'destroy']);
        Route::patch('users/{user}/toggle', [UserController::class, 'toggle'])->name('users.toggle');
    });
});

require __DIR__.'/settings.php';
