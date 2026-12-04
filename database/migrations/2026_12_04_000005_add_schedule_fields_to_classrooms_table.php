<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('classrooms', function (Blueprint $table) {
            $table->string('class_code', 40)->nullable()->after('subject');
            $table->string('course_code', 20)->nullable()->after('class_code');
            $table->unsignedSmallInteger('credits')->default(3)->after('course_code');
            $table->string('room', 30)->nullable()->after('credits');
            $table->string('day_of_week', 20)->nullable()->after('room');
            $table->string('start_time', 5)->nullable()->after('day_of_week');
            $table->string('end_time', 5)->nullable()->after('start_time');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('classrooms', function (Blueprint $table) {
            $table->dropColumn([
                'class_code',
                'course_code',
                'credits',
                'room',
                'day_of_week',
                'start_time',
                'end_time',
            ]);
        });
    }
};

