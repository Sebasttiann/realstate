<?php

namespace App\Models;

use App\Enums\InquiryStatus;
use Database\Factories\InquiryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * @property int $id
 * @property int $property_id
 * @property string $name
 * @property string $phone
 * @property string $email
 * @property string $message
 * @property InquiryStatus $status
 * @property int|null $assigned_to
 * @property int|null $contact_id
 * @property string|null $source_url
 * @property string|null $ip_address
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Property $property
 * @property-read User|null $assignee
 * @property-read Contact|null $contact
 * @property-read Collection<int, InquiryNote> $notes
 */
#[Fillable(['property_id', 'name', 'phone', 'email', 'message', 'status', 'assigned_to', 'contact_id', 'source_url', 'ip_address'])]
class Inquiry extends Model
{
    /** @use HasFactory<InquiryFactory> */
    use HasFactory;

    /**
     * @return array<string, mixed>
     */
    protected function casts(): array
    {
        return [
            'status' => InquiryStatus::class,
        ];
    }

    /** @return BelongsTo<Property, $this> */
    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class)->withTrashed();
    }

    /** @return BelongsTo<User, $this> */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    /** @return BelongsTo<Contact, $this> */
    public function contact(): BelongsTo
    {
        return $this->belongsTo(Contact::class)->withTrashed();
    }

    /** @return HasMany<InquiryNote, $this> */
    public function notes(): HasMany
    {
        return $this->hasMany(InquiryNote::class)->latest();
    }
}
