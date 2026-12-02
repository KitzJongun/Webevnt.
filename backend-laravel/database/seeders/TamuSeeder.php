<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\Tamu;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class TamuSeeder extends Seeder
{
    public function run(): void
    {
        $events = Event::query()->pluck('id', 'slug');
        $admin = User::query()->where('role', User::ROLE_ADMIN)->first();

        $guests = [
            ['ticket_code' => 'EVT-DEMO001', 'name' => 'Alya Putri', 'email' => 'alya.putri@example.com', 'phone' => '081234567801', 'slug' => 'jakarta-music-fest-2026', 'status' => Tamu::STATUS_HADIR, 'email_sent' => true],
            ['ticket_code' => 'EVT-DEMO002', 'name' => 'Bima Pratama', 'email' => 'bima.pratama@example.com', 'phone' => '081234567802', 'slug' => 'jakarta-music-fest-2026', 'status' => Tamu::STATUS_BELUM_HADIR, 'email_sent' => true],
            ['ticket_code' => 'EVT-DEMO003', 'name' => 'Citra Lestari', 'email' => 'citra.lestari@example.com', 'phone' => '081234567803', 'slug' => 'tech-innovation-summit-2026', 'status' => Tamu::STATUS_BELUM_HADIR, 'email_sent' => false],
            ['ticket_code' => 'EVT-DEMO004', 'name' => 'Dimas Saputra', 'email' => 'dimas.saputra@example.com', 'phone' => '081234567804', 'slug' => 'liga-basket-nasional-final', 'status' => Tamu::STATUS_HADIR, 'email_sent' => true],
            ['ticket_code' => 'EVT-DEMO005', 'name' => 'Eka Maharani', 'email' => 'eka.maharani@example.com', 'phone' => '081234567805', 'slug' => 'seni-rupa-warna-nusantara', 'status' => Tamu::STATUS_BELUM_HADIR, 'email_sent' => false],
            ['ticket_code' => 'EVT-DEMO006', 'name' => 'Fajar Nugroho', 'email' => 'fajar.nugroho@example.com', 'phone' => '081234567806', 'slug' => 'startup-connect-business-forum', 'status' => Tamu::STATUS_BELUM_HADIR, 'email_sent' => true],
            ['ticket_code' => 'EVT-DEMO007', 'name' => 'Gita Permata', 'email' => 'gita.permata@example.com', 'phone' => '081234567807', 'slug' => 'stand-up-comedy-night', 'status' => Tamu::STATUS_BELUM_HADIR, 'email_sent' => false],
            ['ticket_code' => 'EVT-DEMO008', 'name' => 'Hendra Wijaya', 'email' => 'hendra.wijaya@example.com', 'phone' => '081234567808', 'slug' => 'konser-akustik-senja', 'status' => Tamu::STATUS_HADIR, 'email_sent' => true],
        ];

        foreach ($guests as $index => $guest) {
            $isPresent = $guest['status'] === Tamu::STATUS_HADIR;

            Tamu::query()->firstOrCreate(
                ['ticket_code' => $guest['ticket_code']],
                [
                    'event_id' => $events[$guest['slug']],
                    'name' => $guest['name'],
                    'email' => $guest['email'],
                    'phone' => $guest['phone'],
                    'qr_token' => (string) Str::uuid(),
                    'status' => $guest['status'],
                    'checked_in_at' => $isPresent ? now()->subMinutes(20 + ($index * 7)) : null,
                    'checked_in_by' => $isPresent ? $admin?->id : null,
                    'email_sent_at' => $guest['email_sent'] ? now()->subDay() : null,
                ],
            );
        }
    }
}
