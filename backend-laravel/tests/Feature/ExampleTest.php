<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * Backend root and login redirect to the SPA frontend.
     */
    public function test_the_application_redirects_to_the_frontend(): void
    {
        $this->get('/')->assertRedirect(config('app.frontend_url'));
        $this->get('/login')->assertRedirect(config('app.frontend_url').'/login');
    }
}
