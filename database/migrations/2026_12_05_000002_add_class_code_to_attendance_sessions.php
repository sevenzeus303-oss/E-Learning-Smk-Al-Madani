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
        Schema::table('attendance_sessions', function (Blueprint $table) {
            $table->string('class_code')->nullable()->after('classroom_id');
        });

        DB::table('attendance_sessions')
            ->select('id', 'classroom_id')
            ->orderBy('id')
            ->each(function (object $session): void {
                $classCode = DB::table('classrooms')
                    ->where('id', $session->classroom_id)
                    ->value('class_code');

                DB::table('attendance_sessions')
                    ->where('id', $session->id)
                    ->update(['class_code' => $classCode]);
            });

        Schema::table('attendance_sessions', function (Blueprint $table) {
            $table->unique(['class_code', 'session_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('attendance_sessions', function (Blueprint $table) {
            $table->dropUnique(['class_code', 'session_date']);
            $table->dropColumn('class_code');
        });
    }
};
