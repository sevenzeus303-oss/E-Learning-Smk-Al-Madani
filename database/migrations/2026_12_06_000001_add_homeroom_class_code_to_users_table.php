<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('homeroom_class_code', 40)
                ->nullable()
                ->after('identity_number')
                ->index();
        });

        // Existing installations already have teacher accounts, so seed the
        // homeroom assignment for the known SMKS Al-Madani teachers as well.
        $homerooms = [
            'ponco@smkalmadani.sch.id' => '10-RPL',
            'maulidia@smkalmadani.sch.id' => '10-TKJ',
            'fiki@smkalmadani.sch.id' => '11-RPL',
            'taufik@smkalmadani.sch.id' => '11-TKJ',
            'siti@smkalmadani.sch.id' => '12-RPL',
            'susi@smkalmadani.sch.id' => '12-TKJ',
        ];

        foreach ($homerooms as $email => $classCode) {
            DB::table('users')
                ->where('email', $email)
                ->update(['homeroom_class_code' => $classCode]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('homeroom_class_code');
        });
    }
};
