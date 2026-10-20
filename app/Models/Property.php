<?php

namespace App\Models;

use App\Enums\CommercialStatus;
use App\Enums\Currency;
use App\Enums\OperationType;
use App\Enums\PropertyType;
use App\Enums\PublicationStatus;
use Carbon\CarbonInterface;
use Database\Factories\PropertyFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $code
 * @property string $title
 * @property string $slug
 * @property string|null $short_description
 * @property string|null $description
 * @property OperationType $operation_type
 * @property PropertyType $property_type
 * @property Currency $currency
 * @property string $price
 * @property string $country
 * @property string|null $region
 * @property string|null $province
 * @property string $district
 * @property string|null $address
 * @property string|null $reference
 * @property string|null $latitude
 * @property string|null $longitude
 * @property bool $show_exact_address
 * @property string|null $total_area
 * @property string|null $built_area
 * @property int|null $bedrooms
 * @property int|null $bathrooms
 * @property int|null $parking_spaces
 * @property int|null $floors
 * @property int|null $floor_number
 * @property int|null $age_years
 * @property bool $has_elevator
 * @property bool $is_furnished
 * @property bool $pets_allowed
 * @property CommercialStatus $commercial_status
 * @property PublicationStatus $publication_status
 * @property int|null $owner_id
 * @property int|null $created_by
 * @property int|null $updated_by
 * @property CarbonInterface|null $published_at
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 * @property CarbonInterface|null $deleted_at
 * @property-read Collection<int, PropertyImage> $images
 * @property-read PropertyImage|null $coverImage
 * @property-read Collection<int, Amenity> $amenities
 * @property-read Collection<int, Inquiry> $inquiries
 * @property-read Contact|null $owner
 */
#[Fillable([
    'title', 'slug', 'short_description', 'description',
    'operation_type', 'property_type', 'currency', 'price',
    'country', 'region', 'province', 'district', 'address', 'reference',
    'latitude', 'longitude', 'show_exact_address',
    'total_area', 'built_area', 'bedrooms', 'bathrooms', 'parking_spaces',
    'floors', 'floor_number', 'age_years',
    'has_elevator', 'is_furnished', 'pets_allowed',
    'commercial_status', 'publication_status', 'published_at', 'owner_id',
    'created_by', 'updated_by',
])]
class Property extends Model
{
    /** @use HasFactory<PropertyFactory> */
    use HasFactory, SoftDeletes;

    protected static function booted(): void
    {
        static::creating(function (Property $property): void {
            if (empty($property->code)) {
                $property->code = 'TMP-'.Str::random(20);
            }

            if (empty($property->slug)) {
                $property->slug = static::uniqueSlug($property->title);
            }
        });

        static::created(function (Property $property): void {
            if (str_starts_with($property->code, 'TMP-')) {
                $property->code = sprintf('PROP-%05d', $property->id);
                $property->saveQuietly();
            }
        });
    }

    public static function uniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'propiedad';
        $slug = $base;
        $counter = 2;

        while (static::withTrashed()
            ->where('slug', $slug)
            ->when($ignoreId, fn (Builder $query) => $query->where('id', '!=', $ignoreId))
            ->exists()) {
            $slug = $base.'-'.$counter++;
        }

        return $slug;
    }

    /**
     * @return array<string, mixed>
     */
    protected function casts(): array
    {
        return [
            'operation_type' => OperationType::class,
            'property_type' => PropertyType::class,
            'currency' => Currency::class,
            'commercial_status' => CommercialStatus::class,
            'publication_status' => PublicationStatus::class,
            'show_exact_address' => 'boolean',
            'has_elevator' => 'boolean',
            'is_furnished' => 'boolean',
            'pets_allowed' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    /**
     * Propiedades visibles en el portal público.
     *
     * @param  Builder<Property>  $query
     */
    public function scopePublished(Builder $query): void
    {
        $query->where('publication_status', PublicationStatus::Published)
            ->whereNotIn('commercial_status', [CommercialStatus::Inactive]);
    }

    public function isPublished(): bool
    {
        return $this->publication_status === PublicationStatus::Published;
    }

    /** @return HasMany<PropertyImage, $this> */
    public function images(): HasMany
    {
        return $this->hasMany(PropertyImage::class)->orderBy('position')->orderBy('id');
    }

    /** @return HasOne<PropertyImage, $this> */
    public function coverImage(): HasOne
    {
        return $this->hasOne(PropertyImage::class)->orderByDesc('is_cover')->orderBy('position')->orderBy('id');
    }

    /** @return BelongsToMany<Amenity, $this> */
    public function amenities(): BelongsToMany
    {
        return $this->belongsToMany(Amenity::class)->orderBy('name');
    }

    /** @return BelongsTo<Contact, $this> */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(Contact::class, 'owner_id')->withTrashed();
    }

    /** @return HasMany<Inquiry, $this> */
    public function inquiries(): HasMany
    {
        return $this->hasMany(Inquiry::class);
    }

    /** @return BelongsTo<User, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** @return BelongsTo<User, $this> */
    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
