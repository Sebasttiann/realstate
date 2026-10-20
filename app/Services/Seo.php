<?php

namespace App\Services;

use Illuminate\Support\Facades\View;
use Illuminate\Support\Str;

class Seo
{
    /**
     * Comparte con la vista raíz los metadatos SEO que Laravel entrega desde el servidor.
     */
    public static function share(string $title, ?string $description = null, ?string $image = null, ?string $canonical = null, string $type = 'website'): void
    {
        View::share('seo', [
            'title' => $title.' | '.config('app.name'),
            'description' => $description !== null ? Str::limit(strip_tags($description), 160) : null,
            'image' => $image,
            'canonical' => $canonical ?? url()->current(),
            'type' => $type,
        ]);
    }
}
