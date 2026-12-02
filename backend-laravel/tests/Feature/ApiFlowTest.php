<?php

namespace Tests\Feature;

use App\Mail\BuktiTransaksiMail;
use App\Models\EmailQueue;
use App\Models\Event;
use App\Models\Tamu;
use App\Models\User;
use App\Services\BuktiEmailQueueService;
use App\Services\BuktiPdfService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiFlowTest extends TestCase
{
    use RefreshDatabase;

    private function makeEvent(array $overrides = []): Event
    {
        return Event::query()->create(array_merge([
            'title' => 'Konser Uji',
            'slug' => 'konser-uji',
            'description' => 'Deskripsi event untuk pengujian.',
            'category' => 'Musik',
            'location' => 'Jakarta',
            'organizer' => 'Eventku Test',
            'event_date' => now()->addDays(10),
            'price' => 100000,
            'quota' => 10,
            'image_url' => 'https://example.com/event.jpg',
            'is_featured' => false,
        ], $overrides));
    }

    private function makeTamu(Event $event, array $overrides = []): Tamu
    {
        return Tamu::query()->create(array_merge([
            'event_id' => $event->id,
            'ticket_code' => 'EVT-'.strtoupper(Str::random(8)),
            'name' => 'Budi Santoso',
            'email' => 'budi@example.com',
            'phone' => '081234567890',
            'qr_token' => (string) Str::uuid(),
            'status' => Tamu::STATUS_BELUM_HADIR,
        ], $overrides));
    }

    private function fakeJavaService(): void
    {
        Http::fake([
            '*/api/qr/generate' => Http::response([
                'success' => true,
                'content' => 'qr-token',
                'imageBase64' => 'data:image/png;base64,ZmFrZS1xcg==',
            ]),
            '*/api/email/send' => Http::response([
                'success' => true,
                'message' => 'Email simulasi dibuat.',
                'previewFile' => '/tmp/email.html',
                'qrImageBase64' => 'data:image/png;base64,ZmFrZS1xcg==',
                'sentAt' => now()->toIso8601String(),
            ]),
        ]);
    }

    public function test_admin_can_login_and_receive_token(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin@example.test',
            'password' => 'admin123',
            'role' => User::ROLE_ADMIN,
        ]);

        $this->postJson('/api/auth/login', [
            'email' => $admin->email,
            'password' => 'admin123',
        ])
            ->assertOk()
            ->assertJsonPath('data.user.role', User::ROLE_ADMIN)
            ->assertJsonStructure(['data' => ['token', 'user' => ['id', 'name', 'email', 'role']]]);
    }

    public function test_login_rejects_wrong_password(): void
    {
        User::factory()->create([
            'email' => 'admin@example.test',
            'password' => 'admin123',
            'role' => User::ROLE_ADMIN,
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'admin@example.test',
            'password' => 'salah-password',
        ])->assertStatus(422);
    }

    public function test_guest_cannot_access_admin_endpoints(): void
    {
        $this->getJson('/api/admin/tamu')->assertUnauthorized();
        $this->getJson('/api/admin/dashboard')->assertUnauthorized();
    }

    public function test_health_endpoint_reports_all_services_up(): void
    {
        Http::fake([
            '*/health' => Http::response(['status' => 'UP']),
        ]);

        $this->getJson('/api/health')
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('services.database', 'up')
            ->assertJsonPath('services.java', 'up');
    }

    public function test_health_endpoint_reports_java_down_without_failing_request(): void
    {
        Http::fake([
            '*/health' => Http::response(['status' => 'DOWN'], 503),
        ]);

        $this->getJson('/api/health')
            ->assertOk()
            ->assertJsonPath('ok', false)
            ->assertJsonPath('services.database', 'up')
            ->assertJsonPath('services.java', 'down');
    }

    public function test_events_can_be_searched_and_filtered(): void
    {
        $this->makeEvent(['title' => 'Jazz Malam', 'slug' => 'jazz-malam', 'category' => 'Musik']);
        $this->makeEvent(['title' => 'Basket Final', 'slug' => 'basket-final', 'category' => 'Olahraga']);

        $this->getJson('/api/events?search=Jazz')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Jazz Malam');

        $this->getJson('/api/events?category=Olahraga')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Basket Final');
    }

    public function test_checkout_creates_ticket_and_requests_qr_from_java_service(): void
    {
        $this->fakeJavaService();
        $event = $this->makeEvent();
        Sanctum::actingAs(User::factory()->create(['email' => 'siti@example.com', 'name' => 'Siti Aminah']));

        $response = $this->postJson('/api/checkout', [
            'event_id' => $event->id,
            'phone' => '081298765432',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.name', 'Siti Aminah')
            ->assertJsonPath('data.qr_available', true)
            ->assertJsonPath('data.email', 'siti@example.com');

        $this->assertDatabaseHas('tamu', [
            'event_id' => $event->id,
            'email' => 'siti@example.com',
            'status' => Tamu::STATUS_BELUM_HADIR,
        ]);

        Http::assertSent(fn ($request) => str_ends_with($request->url(), '/api/qr/generate'));
    }

    public function test_checkout_still_creates_ticket_when_qr_service_is_down(): void
    {
        Http::fake([
            '*/api/qr/generate' => Http::response(['message' => 'Service unavailable'], 503),
        ]);

        $event = $this->makeEvent();
        Sanctum::actingAs(User::factory()->create(['email' => 'siti@example.com', 'name' => 'Siti Aminah']));

        $response = $this->postJson('/api/checkout', [
            'event_id' => $event->id,
            'phone' => '081298765432',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.qr_available', false)
            ->assertJsonPath('data.qr_image', null);

        $this->assertDatabaseHas('tamu', [
            'event_id' => $event->id,
            'email' => 'siti@example.com',
        ]);
    }

    public function test_checkout_rejects_a_full_event(): void
    {
        $this->fakeJavaService();
        $event = $this->makeEvent(['quota' => 1]);
        $this->makeTamu($event);
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/checkout', [
            'event_id' => $event->id,
            'phone' => '081200000000',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('event_id');
    }

    public function test_public_ticket_masks_contact_and_lookup_returns_full_ticket(): void
    {
        $this->fakeJavaService();
        $event = $this->makeEvent();
        $tamu = $this->makeTamu($event);

        $this->getJson('/api/tickets/'.$tamu->qr_token)
            ->assertOk()
            ->assertJsonPath('data.contact_masked', true)
            ->assertJsonPath('data.name', 'Budi Santoso')
            ->assertJsonPath('data.email', 'bu***@example.com')
            ->assertJsonPath('data.phone', '0812****90');

        $this->postJson('/api/tickets/lookup', [
            'ticket_code' => strtolower($tamu->ticket_code),
            'email' => 'BUDI@example.com',
        ])
            ->assertOk()
            ->assertJsonPath('data.contact_masked', false)
            ->assertJsonPath('data.email', 'budi@example.com')
            ->assertJsonPath('data.ticket_code', $tamu->ticket_code);
    }

    public function test_ticket_lookup_requires_matching_email(): void
    {
        $this->fakeJavaService();
        $tamu = $this->makeTamu($this->makeEvent());

        $this->postJson('/api/tickets/lookup', [
            'ticket_code' => $tamu->ticket_code,
            'email' => 'orang-lain@example.com',
        ])->assertNotFound();
    }

    public function test_petugas_can_check_in_and_duplicate_is_rejected(): void
    {
        $petugas = User::factory()->create(['role' => User::ROLE_PETUGAS]);
        Sanctum::actingAs($petugas);

        $tamu = $this->makeTamu($this->makeEvent());

        $this->postJson('/api/petugas/checkin', ['qr_token' => $tamu->qr_token])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', $tamu->name);

        $this->assertDatabaseHas('tamu', [
            'id' => $tamu->id,
            'status' => Tamu::STATUS_HADIR,
            'checked_in_by' => $petugas->id,
        ]);

        $this->postJson('/api/petugas/checkin', ['qr_token' => $tamu->qr_token])
            ->assertStatus(409)
            ->assertJsonPath('success', false)
            ->assertJsonPath('code', 'ALREADY_CHECKED_IN');
    }

    public function test_admin_can_create_update_and_delete_an_event(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $payload = [
            'title' => 'Event Baru',
            'description' => 'Deskripsi event baru.',
            'category' => 'Teknologi',
            'location' => 'Bandung',
            'organizer' => 'Eventku',
            'event_date' => now()->addDays(14)->format('Y-m-d H:i:s'),
            'price' => 50000,
            'quota' => 50,
            'image_url' => 'https://example.com/baru.jpg',
            'is_featured' => true,
        ];

        $this->postJson('/api/admin/events', $payload)
            ->assertCreated()
            ->assertJsonPath('data.slug', 'event-baru')
            ->assertJsonPath('data.quota', 50);

        $this->putJson('/api/admin/events/event-baru', array_merge($payload, ['quota' => 75]))
            ->assertOk()
            ->assertJsonPath('data.quota', 75);

        $this->deleteJson('/api/admin/events/event-baru')
            ->assertOk();

        $this->assertDatabaseMissing('events', ['slug' => 'event-baru']);
    }

    public function test_event_with_tickets_cannot_be_deleted(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));
        $event = $this->makeEvent();
        $this->makeTamu($event);

        $this->deleteJson('/api/admin/events/'.$event->slug)
            ->assertStatus(422);
    }

    public function test_dashboard_can_be_filtered_by_event(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $eventA = $this->makeEvent(['title' => 'Event A', 'slug' => 'event-a']);
        $eventB = $this->makeEvent(['title' => 'Event B', 'slug' => 'event-b']);

        $this->makeTamu($eventA, ['status' => Tamu::STATUS_HADIR]);
        $this->makeTamu($eventA, ['status' => Tamu::STATUS_BELUM_HADIR]);
        $this->makeTamu($eventB);

        $this->getJson('/api/admin/dashboard?event_id='.$eventA->id)
            ->assertOk()
            ->assertJsonPath('data.stats.total_tamu', 2)
            ->assertJsonPath('data.stats.hadir', 1)
            ->assertJsonPath('data.stats.belum_hadir', 1);
    }

    public function test_admin_can_export_guests_as_csv(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));
        $this->makeTamu($this->makeEvent(), ['name' => 'Tamu Export']);

        $response = $this->get('/api/admin/tamu/export');

        $response->assertOk();
        $this->assertStringContainsString('text/csv', $response->headers->get('content-type'));
        $this->assertStringContainsString('Tamu Export', $response->streamedContent());
    }

    public function test_payment_proof_upload_keeps_ticket_pending_until_verified(): void
    {
        Storage::fake('public');
        $tamu = $this->makeTamu($this->makeEvent(), [
            'payment_status' => Tamu::PAYMENT_PENDING,
        ]);

        $this->post('/api/tickets/'.$tamu->qr_token.'/proof', [
            'payment_proof' => UploadedFile::fake()->image('bukti.jpg'),
        ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('data.payment_status', Tamu::PAYMENT_PENDING)
            ->assertJsonPath('message', 'Bukti pembayaran berhasil diunggah. Menunggu verifikasi petugas.');

        $tamu->refresh();

        $this->assertSame(Tamu::PAYMENT_PENDING, $tamu->payment_status);
        $this->assertSame('transfer', $tamu->payment_method);
        $this->assertNotNull($tamu->payment_proof);
        Storage::disk('public')->assertExists($tamu->payment_proof);
    }

    public function test_payment_proof_cannot_be_uploaded_after_ticket_is_paid(): void
    {
        Storage::fake('public');
        $tamu = $this->makeTamu($this->makeEvent(), [
            'payment_status' => Tamu::PAYMENT_PAID,
        ]);

        $this->post('/api/tickets/'.$tamu->qr_token.'/proof', [
            'payment_proof' => UploadedFile::fake()->image('bukti.jpg'),
        ], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonPath('success', false);

        $this->assertNull($tamu->fresh()->payment_proof);
    }

    public function test_payment_proof_cannot_be_uploaded_twice_while_waiting_verification(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('payment_proofs/first.jpg', 'bukti-lama');

        $tamu = $this->makeTamu($this->makeEvent(), [
            'payment_status' => Tamu::PAYMENT_PENDING,
            'payment_proof' => 'payment_proofs/first.jpg',
        ]);

        $this->post('/api/tickets/'.$tamu->qr_token.'/proof', [
            'payment_proof' => UploadedFile::fake()->image('bukti-baru.jpg'),
        ], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Bukti pembayaran sudah diunggah. Menunggu verifikasi petugas.');

        $this->assertSame('payment_proofs/first.jpg', $tamu->fresh()->payment_proof);
        $this->assertCount(1, Storage::disk('public')->allFiles('payment_proofs'));
    }

    public function test_rejected_proof_can_be_reuploaded_and_clears_previous_note(): void
    {
        Storage::fake('public');

        $tamu = $this->makeTamu($this->makeEvent(), [
            'payment_status' => Tamu::PAYMENT_FAILED,
            'payment_proof' => 'payment_proofs/old.jpg',
            'payment_note' => Tamu::PAYMENT_REUPLOAD_NOTE,
        ]);

        $this->post('/api/tickets/'.$tamu->qr_token.'/proof', [
            'payment_proof' => UploadedFile::fake()->image('bukti-baru.jpg'),
        ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('data.payment_status', Tamu::PAYMENT_PENDING)
            ->assertJsonPath('message', 'Bukti pembayaran berhasil diunggah. Menunggu verifikasi petugas.');

        $tamu->refresh();

        $this->assertSame(Tamu::PAYMENT_PENDING, $tamu->payment_status);
        $this->assertNull($tamu->payment_note);
        $this->assertNotSame('payment_proofs/old.jpg', $tamu->payment_proof);
        Storage::disk('public')->assertExists($tamu->payment_proof);
    }

    public function test_rejecting_proof_stores_reupload_note_for_guest(): void
    {
        $petugas = User::factory()->create(['role' => User::ROLE_PETUGAS]);
        $tamu = $this->makeTamu($this->makeEvent(), [
            'payment_status' => Tamu::PAYMENT_PENDING,
            'payment_proof' => 'payment_proofs/bukti.jpg',
        ]);

        Sanctum::actingAs($petugas);

        $this->patchJson('/api/petugas/tamu/'.$tamu->id.'/payment', [
            'payment_status' => Tamu::PAYMENT_FAILED,
        ])
            ->assertOk()
            ->assertJsonPath('data.payment_status', Tamu::PAYMENT_FAILED)
            ->assertJsonPath('data.payment_note', Tamu::PAYMENT_REUPLOAD_NOTE);

        $this->assertSame(Tamu::PAYMENT_REUPLOAD_NOTE, $tamu->fresh()->payment_note);
    }

    public function test_petugas_verification_marks_paid_and_emails_only_that_ticket(): void
    {
        Mail::fake();
        $this->fakeBuktiPdf();

        $event = $this->makeEvent();
        $petugas = User::factory()->create(['role' => User::ROLE_PETUGAS]);
        $target = $this->makeTamu($event, [
            'ticket_code' => 'EVT-TARGET01',
            'email' => 'target@example.com',
            'payment_status' => Tamu::PAYMENT_PENDING,
            'payment_proof' => 'payment_proofs/target.jpg',
            'qr_image' => 'data:image/png;base64,ZmFrZS1xcg==',
        ]);
        $other = $this->makeTamu($event, [
            'ticket_code' => 'EVT-OTHER01',
            'email' => 'other@example.com',
            'payment_status' => Tamu::PAYMENT_PENDING,
            'qr_image' => 'data:image/png;base64,ZmFrZS1xcg==',
        ]);

        EmailQueue::query()->create([
            'email' => $other->email,
            'nama' => $other->name,
            'kode_transaksi' => $other->ticket_code,
            'file_bukti' => null,
            'status' => EmailQueue::STATUS_PENDING,
            'error' => null,
            'attempts' => 0,
            'created_at' => now()->subMinute(),
            'sent_at' => null,
        ]);

        Sanctum::actingAs($petugas);

        $this->patchJson('/api/petugas/tamu/'.$target->id.'/payment', [
            'payment_status' => Tamu::PAYMENT_PAID,
        ])
            ->assertOk()
            ->assertJsonPath('email_sent', true);

        $target->refresh();

        $this->assertSame(Tamu::PAYMENT_PAID, $target->payment_status);
        $this->assertNotNull($target->paid_at);

        Mail::assertSent(BuktiTransaksiMail::class, 1);
        Mail::assertSent(BuktiTransaksiMail::class, fn (BuktiTransaksiMail $mail) => $mail->hasTo('target@example.com'));

        $this->assertDatabaseHas('email_queue', [
            'kode_transaksi' => $target->ticket_code,
            'status' => EmailQueue::STATUS_TERKIRIM,
        ]);
        $this->assertDatabaseHas('email_queue', [
            'kode_transaksi' => $other->ticket_code,
            'status' => EmailQueue::STATUS_PENDING,
        ]);

        // Verifikasi ulang tidak boleh mengirim email ganda.
        $this->patchJson('/api/petugas/tamu/'.$target->id.'/payment', [
            'payment_status' => Tamu::PAYMENT_PAID,
        ])->assertOk();

        Mail::assertSent(BuktiTransaksiMail::class, 1);
    }

    public function test_admin_verification_marks_paid_and_sends_email(): void
    {
        Mail::fake();
        $this->fakeBuktiPdf();

        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $tamu = $this->makeTamu($this->makeEvent(), [
            'email' => 'admin-target@example.com',
            'payment_status' => Tamu::PAYMENT_PENDING,
            'qr_image' => 'data:image/png;base64,ZmFrZS1xcg==',
        ]);

        Sanctum::actingAs($admin);

        $this->patchJson('/api/admin/tamu/'.$tamu->id.'/payment', [
            'payment_status' => Tamu::PAYMENT_PAID,
        ])
            ->assertOk()
            ->assertJsonPath('email_sent', true)
            ->assertJsonPath('data.payment_status', Tamu::PAYMENT_PAID);

        $this->assertNotNull($tamu->fresh()->paid_at);
        Mail::assertSent(BuktiTransaksiMail::class, fn (BuktiTransaksiMail $mail) => $mail->hasTo('admin-target@example.com'));
    }

    public function test_payment_verification_stays_paid_when_email_fails(): void
    {
        $petugas = User::factory()->create(['role' => User::ROLE_PETUGAS]);
        $tamu = $this->makeTamu($this->makeEvent(), [
            'payment_status' => Tamu::PAYMENT_PENDING,
            'qr_image' => 'data:image/png;base64,ZmFrZS1xcg==',
        ]);

        $this->mock(BuktiEmailQueueService::class, function ($mock) {
            $mock->shouldReceive('kirimBuktiUntuk')->andThrow(new \RuntimeException('SMTP mati'));
        });

        Sanctum::actingAs($petugas);

        $this->patchJson('/api/petugas/tamu/'.$tamu->id.'/payment', [
            'payment_status' => Tamu::PAYMENT_PAID,
        ])
            ->assertOk()
            ->assertJsonPath('email_sent', false)
            ->assertJsonPath('data.payment_status', Tamu::PAYMENT_PAID);

        $this->assertNotNull($tamu->fresh()->paid_at);
    }

    private function fakeBuktiPdf(): void
    {
        $this->mock(BuktiPdfService::class, function ($mock) {
            $mock->shouldReceive('pastikanFile')->andReturn(base_path('composer.json'));
            $mock->shouldReceive('ringkasan')->andReturn([
                'event' => 'Konser Uji',
                'nama' => 'Budi Santoso',
            ]);
            $mock->shouldReceive('pathRelatif')->andReturn('uploads/bukti/fake.pdf');
        });
    }
}
