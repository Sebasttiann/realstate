<?php

namespace App\Models;

use App\Enums\ContactStatus;
use App\Enums\ContactType;
use App\Enums\DocumentType;
use Carbon\CarbonInterface;
use Database\Factories\ContactFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property int $id
 * @property ContactType $type
 * @property ContactStatus $status
 * @property string $name
 * @property string|null $company_name
 * @property DocumentType|null $document_type
 * @property string|null $document_number
 * @property string|null $email
 * @property string|null $phone
 * @property string|null $secondary_phone
 * @property string|null $address
 * @property string|null $district
 * @property string|null $specialty
 * @property string|null $source
 * @property string|null $notes
 * @property int|null $assigned_to
 * @property int|null $created_by
 * @property int|null $updated_by
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 * @property CarbonInterface|null $deleted_at
 * @property-read User|null $assignee
 * @property-read int|null $properties_count
 */
#[Fillable([
    'type', 'status', 'name', 'company_name', 'document_type', 'document_number',
    'email', 'phone', 'secondary_phone', 'address', 'district',
    'specialty', 'source', 'notes', 'assigned_to', 'created_by', 'updated_by',
])]
class Contact extends Model
{
    /** @use HasFactory<ContactFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @return array<string, mixed>
     */
    protected function casts(): array
    {
        return [
            'type' => ContactType::class,
            'status' => ContactStatus::class,
            'document_type' => DocumentType::class,
        ];
    }

    /** @return HasMany<Property, $this> */
    public function properties(): HasMany
    {
        return $this->hasMany(Property::class, 'owner_id');
    }

    /** @return HasMany<Inquiry, $this> */
    public function inquiries(): HasMany
    {
        return $this->hasMany(Inquiry::class);
    }

    /** @return BelongsTo<User, $this> */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
}
