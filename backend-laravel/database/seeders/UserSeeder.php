<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;


class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@eventku.test'],
            [
                'name' => 'Admin Eventku',
                'password' => 'admin123',
                'role' => User::ROLE_ADMIN,
            ],
        );

        User::query()->updateOrCreate(
            ['email' => 'petugas@eventku.test'],
            [
                'name' => 'Petugas Gate A',
                'password' => 'petugas123',
                'role' => User::ROLE_PETUGAS,
            ],
        );
    }
}
