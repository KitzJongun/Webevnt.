<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Tamu;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MidtransPaymentTest extends TestCase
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

    private function fakeServices(string $serverKey = 'SB-Mid-server-test'): void
    {
        config(['services.midtrans.server_key' => $serverKey]);
        config(['services.midtrans.client_key' => 'SB-Mid-client-test']);
        config(['services.midtrans.is_production' => false]);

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
            ]),
            'app.sandbox.midtrans.com/snap/v1/transactions' => Http::response([
                'token' => 'snap-token-123',
                'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/snap-token-123',
            ]),
            'api.sandbox.midtrans.com/v2/*/status' => Http::response([
                'order_id' => 'ORDER-1',
                'transaction_status' => 'settlement',
                'status_code' => '200',
                'gross_amount' => '100000.00',
                'transaction_id' => 'trx-1',
            ]),
        ]);
    }

    public function test_checkout_with_midtrans_returns_snap_token(): void
    {
        $this->fakeServices();
        $event = $this->makeEvent();
        Sanctum::actingAs(User::factory()->create(['email' => 'siti@example.com', 'name' => 'Siti Aminah']));

        $response = $this->postJson('/api/checkout', [
            'event_id' => $event->id,
            'phone' => '081298765432',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.payment.snap_token', 'snap-token-123')
            ->assertJsonPath('data.snap_token', 'snap-token-123');
    }

    public function test_webhook_valid_signature_marks_paid(): void
    {
        $serverKey = 'SB-Mid-server-test';
        $this->fakeServices($serverKey);

        $event = $this->makeEvent();
        $tamu = Tamu::query()->create([
            'event_id' => $event->id,
            'ticket_code' => 'EVT-TESTCODE',
            'name' => 'Budi',
            'email' => 'budi@example.com',
            'phone' => '0812',
            'qr_token' => (string) Str::uuid(),
            'status' => Tamu::STATUS_BELUM_HADIR,
            'payment_status' => Tamu::PAYMENT_PENDING,
            'payment_order_id' => 'ORDER-1',
        ]);

        $payload = [
            'order_id' => 'ORDER-1',
            'status_code' => '200',
            'gross_amount' => '100000.00',
            'transaction_status' => 'settlement',
            'transaction_id' => 'trx-1',
        ];
        $payload['signature_key'] = hash('sha512', $payload['order_id'].$payload['status_code'].$payload['gross_amount'].$serverKey);

        $this->postJson('/api/payments/midtrans/notification', $payload)
            ->assertOk();

        $this->assertDatabaseHas('tamu', [
            'id' => $tamu->id,
            'payment_status' => Tamu::PAYMENT_PAID,
            'payment_transaction_id' => 'trx-1',
        ]);
    }

    public function test_webhook_invalid_signature_rejected(): void
    {
        $this->fakeServices();

        $event = $this->makeEvent();
        Tamu::query()->create([
            'event_id' => $event->id,
            'ticket_code' => 'EVT-TESTCODE2',
            'name' => 'Budi',
            'email' => 'budi@example.com',
            'phone' => '0812',
            'qr_token' => (string) Str::uuid(),
            'status' => Tamu::STATUS_BELUM_HADIR,
            'payment_status' => Tamu::PAYMENT_PENDING,
            'payment_order_id' => 'ORDER-2',
        ]);

        $this->postJson('/api/payments/midtrans/notification', [
            'order_id' => 'ORDER-2',
            'status_code' => '200',
            'gross_amount' => '100000.00',
            'transaction_status' => 'settlement',
            'signature_key' => 'invalid',
        ])->assertForbidden();
    }

    public function test_sync_payment_updates_status(): void
    {
        $this->fakeServices();

        $event = $this->makeEvent();
        $tamu = Tamu::query()->create([
            'event_id' => $event->id,
            'ticket_code' => 'EVT-TESTCODE3',
            'name' => 'Budi',
            'email' => 'budi@example.com',
            'phone' => '0812',
            'qr_token' => (string) Str::uuid(),
            'status' => Tamu::STATUS_BELUM_HADIR,
            'payment_status' => Tamu::PAYMENT_PENDING,
            'payment_order_id' => 'ORDER-1',
        ]);

        // Update fake to use this order id
        Http::fake([
            '*/api/qr/generate' => Http::response(['success' => true, 'imageBase64' => 'data:image/png;base64,ZmFrZS1xcg==']),
            'api.sandbox.midtrans.com/v2/*/status' => Http::response([
                'order_id' => 'ORDER-1',
                'transaction_status' => 'settlement',
                'status_code' => '200',
                'gross_amount' => '100000.00',
                'transaction_id' => 'trx-9',
            ]),
        ]);

        $this->postJson('/api/tickets/'.$tamu->qr_token.'/sync-payment')
            ->assertOk()
            ->assertJsonPath('data.payment_status', Tamu::PAYMENT_PAID);

        $this->assertDatabaseHas('tamu', [
            'id' => $tamu->id,
            'payment_status' => Tamu::PAYMENT_PAID,
        ]);
    }
}