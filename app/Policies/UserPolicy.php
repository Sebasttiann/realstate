<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    public function view(User $user, User $model): bool
    {
        return $user->isAdmin();
    }

    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, User $model): bool
    {
        return $user->isAdmin();
    }

    /**
     * Activar/desactivar: un administrador no puede desactivarse a sí mismo.
     */
    public function toggleActive(User $user, User $model): bool
    {
        return $user->isAdmin() && $user->isNot($model);
    }
}
