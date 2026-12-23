<?php

namespace Tests\Feature\ELearning;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfilTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_view_and_update_profil_page(): void
    {
        $student = User::factory()->student()->create([
            'name' => 'Nama Lama',
            'email' => 'lama@smkalmadani.sch.id',
        ]);

        $this->actingAs($student)
            ->get(route('profil.index'))
            ->assertOk();

        $this->actingAs($student)
            ->patch(route('profil.update'), [
                'name' => 'Nama Baru',
                'email' => 'baru@smkalmadani.sch.id',
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('users', [
            'id' => $student->id,
            'name' => 'Nama Baru',
            'email' => 'baru@smkalmadani.sch.id',
        ]);
    }
}
