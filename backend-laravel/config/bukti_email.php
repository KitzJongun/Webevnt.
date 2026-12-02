<?php

return [
    // Jumlah email yang diproses dalam satu kali jalan worker.
    'batch' => (int) env('EMAIL_QUEUE_BATCH', 20),

    // Jeda antar email (milidetik) agar tidak dianggap spam oleh SMTP.
    'delay_ms' => (int) env('EMAIL_QUEUE_DELAY_MS', 500),

    // Percobaan maksimal sebelum status diubah menjadi "gagal" permanen.
    'max_attempts' => (int) env('EMAIL_QUEUE_MAX_ATTEMPTS', 3),

    // Batas kirim per hari (Gmail gratis ~500/hari). Worker berhenti bila tercapai.
    'daily_limit' => (int) env('EMAIL_QUEUE_DAILY_LIMIT', 500),

    // Token rahasia untuk memanggil worker lewat URL (header X-Worker-Token / ?token=).
    'worker_token' => env('EMAIL_QUEUE_WORKER_TOKEN'),

    // Folder PDF bukti transaksi, relatif terhadap public_path().
    'pdf_path' => 'uploads/bukti',
];
