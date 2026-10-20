<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| The closure you provide to your test functions is always bound to a specific PHPUnit test
| case class. By default, that class is "PHPUnit\Framework\TestCase". Of course, you may
| need to change it using the "pest()" function to bind different classes or traits.
|
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');

/*
|--------------------------------------------------------------------------
| Expectations
|--------------------------------------------------------------------------
|
| When you're writing tests, you often need to check that values meet certain conditions. The
| "expect()" function gives you access to a set of "expectations" methods that you can use
| to assert different things. Of course, you may extend the Expectation API at any time.
|
*/

expect()->extend('toBeOne', function () {
    return $this->toBe(1);
});

/*
|--------------------------------------------------------------------------
| Functions
|--------------------------------------------------------------------------
|
| While Pest is very powerful out-of-the-box, you may have some testing code specific to your
| project that you don't want to repeat in every file. Here you can also expose helpers as
| global functions to help you to reduce the number of lines of code in your test files.
|
*/

function something()
{
    // ..
}

/**
 * Datos válidos para crear/actualizar una propiedad desde el panel.
 *
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function propertyPayload(array $overrides = []): array
{
    return array_merge([
        'title' => 'Departamento moderno en Miraflores',
        'short_description' => 'Departamento luminoso con 3 dormitorios.',
        'description' => 'Excelente departamento cerca del malecón.',
        'operation_type' => 'sale',
        'property_type' => 'apartment',
        'currency' => 'USD',
        'price' => 250000,
        'country' => 'Perú',
        'region' => 'Lima',
        'province' => 'Lima',
        'district' => 'Miraflores',
        'address' => 'Av. Larco 123',
        'total_area' => 120,
        'bedrooms' => 3,
        'bathrooms' => 2,
        'commercial_status' => 'available',
        'publication_status' => 'draft',
    ], $overrides);
}
