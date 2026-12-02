<?php

use App\Http\Controllers\Admin\ArticleController as AdminArticleController;
use App\Http\Controllers\Admin\AuditLogController as AdminAuditLogController;
use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\BraceletOrderController as AdminBraceletOrderController;
use App\Http\Controllers\Admin\BraceletPageController as AdminBraceletPageController;
use App\Http\Controllers\Admin\BuktiEmailController as AdminBuktiEmailController;
use App\Http\Controllers\Admin\CityImageController as AdminCityImageController;
use App\Http\Controllers\Admin\ContactMessageController as AdminContactMessageController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EventController as AdminEventController;
use App\Http\Controllers\Admin\PaymentMethodController as AdminPaymentMethodController;
use App\Http\Controllers\Admin\TamuController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ArticleController;
use App\Http\Controllers\BraceletOrderController;
use App\Http\Controllers\BraceletPageController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\CityImageController;
use App\Http\Controllers\ContactMessageController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\QrController;
use App\Http\Controllers\Petugas\CheckinController;
use App\Http\Controllers\Petugas\TamuController as PetugasTamuController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\WishlistController;
use App\Http\Controllers\Worker\EmailQueueWorkerController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:5,1');

Route::get('/health', HealthController::class)->middleware('throttle:120,1');

Route::get('/events', [EventController::class, 'index']);
Route::get('/categories', [EventController::class, 'categories']);
Route::get('/city-images', [CityImageController::class, 'index']);
Route::get('/bracelet-page', [BraceletPageController::class, 'show']);
Route::get('/events/{event}', [EventController::class, 'show']);
Route::get('/payment-methods', function () {
    return response()->json([
        'success' => true,
        'data' => \App\Models\PaymentMethod::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(),
    ]);
});

Route::get('/articles', [ArticleController::class, 'index']);
Route::get('/articles/categories', [ArticleController::class, 'categories']);
Route::get('/articles/{article}', [ArticleController::class, 'show']);

Route::post('/tickets/lookup', [CheckoutController::class, 'lookup'])->middleware('throttle:10,1');
Route::post('/contact-messages', [ContactMessageController::class, 'store'])->middleware('throttle:10,1');
Route::get('/tickets/{qrToken}', [CheckoutController::class, 'show']);
Route::post('/tickets/{qrToken}/proof', [CheckoutController::class, 'uploadProof'])->middleware('throttle:20,1');
Route::get('/tickets/{qrToken}/invoice', [CheckoutController::class, 'invoice']);
Route::get('/tickets/{qrToken}/payment-status', [PaymentController::class, 'status']);
Route::post('/tickets/{qrToken}/sync-payment', [PaymentController::class, 'sync'])->middleware('throttle:20,1');

// Alias rute pembayaran yang umum dipakai frontend/admin.
Route::get('/payments/{qrToken}/status', [PaymentController::class, 'status']);
Route::post('/payments/{qrToken}/sync', [PaymentController::class, 'sync'])->middleware('throttle:20,1');
Route::post('/payments/midtrans/sync/{qrToken}', [PaymentController::class, 'sync'])->middleware('throttle:20,1');

// Webhook notifikasi Midtrans (publik, verifikasi signature di controller).
Route::post('/payments/midtrans/notification', [PaymentController::class, 'notification'])
    ->middleware('throttle:60,1');
Route::post('/payments/notification', [PaymentController::class, 'notification'])
    ->middleware('throttle:60,1');
Route::post('/midtrans/notification', [PaymentController::class, 'notification'])
    ->middleware('throttle:60,1');
Route::post('/payment/notification', [PaymentController::class, 'notification'])
    ->middleware('throttle:60,1');
Route::post('/checkout', [CheckoutController::class, 'store'])->middleware(['auth:sanctum', 'throttle:20,1']);
Route::post('/qr/decode', [QrController::class, 'decode'])->middleware(['auth:sanctum', 'throttle:30,1']);

// Worker antrean email bukti transaksi (token-protected, untuk cron / Task Scheduler).
Route::match(['get', 'post'], '/worker/email-queue', [EmailQueueWorkerController::class, 'proses'])
    ->middleware('worker.token');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::post('/profile', [ProfileController::class, 'update']);
    Route::get('/profile/tickets', [ProfileController::class, 'tickets']);
    Route::get('/wishlist', [WishlistController::class, 'index']);
    Route::post('/wishlist/{event}', [WishlistController::class, 'toggle']);
    Route::post('/bracelet-orders', [BraceletOrderController::class, 'store'])->middleware('throttle:20,1');

    Route::prefix('admin')->middleware('role:admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);
Route::get('/reports/revenue', [DashboardController::class, 'revenue']);
        Route::get('/events', [AdminEventController::class, 'index']);
        Route::post('/events', [AdminEventController::class, 'store']);
        Route::put('/events/{event}', [AdminEventController::class, 'update']);
        Route::delete('/events/{event}', [AdminEventController::class, 'destroy']);

        Route::get('/articles', [AdminArticleController::class, 'index']);
        Route::post('/articles', [AdminArticleController::class, 'store']);
        Route::get('/articles/{article}', [AdminArticleController::class, 'show']);
        Route::put('/articles/{article}', [AdminArticleController::class, 'update']);
        Route::delete('/articles/{article}', [AdminArticleController::class, 'destroy']);

        Route::get('/article-categories', [AdminCategoryController::class, 'index']);
        Route::post('/article-categories', [AdminCategoryController::class, 'store']);
        Route::put('/article-categories/{category}', [AdminCategoryController::class, 'update']);
        Route::delete('/article-categories/{category}', [AdminCategoryController::class, 'destroy']);
        Route::get('/city-images', [AdminCityImageController::class, 'index']);
        Route::post('/city-images', [AdminCityImageController::class, 'store']);
        Route::put('/city-images/{cityImage}', [AdminCityImageController::class, 'update']);
        Route::delete('/city-images/{cityImage}', [AdminCityImageController::class, 'destroy']);
        Route::get('/bracelet-orders', [AdminBraceletOrderController::class, 'index']);
        Route::post('/bracelet-orders', [AdminBraceletOrderController::class, 'store']);
        Route::put('/bracelet-orders/{braceletOrder}', [AdminBraceletOrderController::class, 'update']);
        Route::delete('/bracelet-orders/{braceletOrder}', [AdminBraceletOrderController::class, 'destroy']);
        Route::get('/bracelet-page', [AdminBraceletPageController::class, 'show']);
        Route::post('/bracelet-page/image', [AdminBraceletPageController::class, 'updateImage']);
        Route::delete('/bracelet-page/image', [AdminBraceletPageController::class, 'destroyImage']);
        Route::post('/bracelet-page/descriptions', [AdminBraceletPageController::class, 'storeDescription']);
        Route::put('/bracelet-page/descriptions/{braceletDescription}', [AdminBraceletPageController::class, 'updateDescription']);
        Route::delete('/bracelet-page/descriptions/{braceletDescription}', [AdminBraceletPageController::class, 'destroyDescription']);
        Route::get('/contact-messages', [AdminContactMessageController::class, 'index']);
        Route::patch('/contact-messages/{contactMessage}', [AdminContactMessageController::class, 'updateStatus']);
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::patch('/users/{user}', [AdminUserController::class, 'update']);
        Route::get('/audit-logs', [AdminAuditLogController::class, 'index']);
        Route::get('/tamu', [TamuController::class, 'index']);
        Route::get('/tamu/export', [TamuController::class, 'export']);
        Route::post('/tamu', [TamuController::class, 'store']);
        Route::apiResource('/payment-methods', AdminPaymentMethodController::class);
        Route::get('/tamu/{tamu}/qr', [TamuController::class, 'qr']);
        Route::post('/tamu/{tamu}/send-email', [TamuController::class, 'sendEmail']);
        Route::post('/tamu/{tamu}/kirim-bukti', [AdminBuktiEmailController::class, 'kirim']);
        Route::patch('/tamu/{tamu}/kirim-email', [TamuController::class, 'updateKirimEmail']);
        Route::patch('/tamu/{tamu}/payment', [TamuController::class, 'updatePayment']);

        Route::get('/email-queue', [AdminBuktiEmailController::class, 'index']);
        Route::post('/email-queue/kirim-semua', [AdminBuktiEmailController::class, 'kirimSemua']);
Route::post('/email-queue/kirim-terpilih', [AdminBuktiEmailController::class, 'kirimTerpilih']);
        Route::post('/email-queue/{emailQueue}/kirim-ulang', [AdminBuktiEmailController::class, 'kirimUlang']);
        Route::post('/email-queue/proses', [AdminBuktiEmailController::class, 'proses']);
    });

    Route::prefix('petugas')->middleware('role:petugas')->group(function () {
        Route::post('/checkin', [CheckinController::class, 'store']);
        Route::get('/stats', [CheckinController::class, 'stats']);
        Route::get('/tamu', [PetugasTamuController::class, 'index']);
        Route::patch('/tamu/{tamu}/status', [PetugasTamuController::class, 'updateStatus']);
        Route::get('/payments', [PetugasTamuController::class, 'payments']);
        Route::patch('/tamu/{tamu}/payment', [PetugasTamuController::class, 'updatePayment']);
        Route::get('/reports/daily', [PetugasTamuController::class, 'dailyReport']);
    });
});
