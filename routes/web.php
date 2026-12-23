<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfilController;
use App\Http\Controllers\Student\AttendanceController as StudentAttendanceController;
use App\Http\Controllers\Student\ClassroomController as StudentClassroomController;
use App\Http\Controllers\Teacher\AccountController as TeacherAccountController;
use App\Http\Controllers\Teacher\AttendanceController as TeacherAttendanceController;
use App\Http\Controllers\Teacher\ClassroomController as TeacherClassroomController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('profil', [ProfilController::class, 'index'])->name('profil.index');
    Route::patch('profil', [ProfilController::class, 'update'])->name('profil.update');

    Route::middleware('role:teacher')
        ->prefix('teacher')
        ->name('teacher.')
        ->group(function () {
            Route::get('classrooms', [TeacherClassroomController::class, 'index'])->name('classrooms.index');
            Route::post('classrooms', [TeacherClassroomController::class, 'store'])->name('classrooms.store');
            Route::delete('classrooms', [TeacherClassroomController::class, 'destroyAll'])->name('classrooms.destroy-all');
            Route::get('classrooms/{classroom}', [TeacherClassroomController::class, 'show'])->name('classrooms.show');
            Route::patch('classrooms/{classroom}', [TeacherClassroomController::class, 'update'])->name('classrooms.update');
            Route::delete('classrooms/{classroom}', [TeacherClassroomController::class, 'destroy'])->name('classrooms.destroy');

            Route::get('attendance', [TeacherAttendanceController::class, 'index'])->name('attendance.index');
            Route::get('attendance/recap', [TeacherAttendanceController::class, 'recap'])->name('attendance.recap');
            Route::get('attendance/recap/export', [TeacherAttendanceController::class, 'exportRecap'])->name('attendance.recap-export');
            Route::post('attendance', [TeacherAttendanceController::class, 'store'])->name('attendance.store');
            Route::get('attendance/{attendanceSession}', [TeacherAttendanceController::class, 'show'])->name('attendance.show');
            Route::patch('attendance/{attendanceSession}/toggle', [TeacherAttendanceController::class, 'toggle'])->name('attendance.toggle');
            Route::post('attendance/{attendanceSession}/mark', [TeacherAttendanceController::class, 'mark'])->name('attendance.mark');
            Route::post('attendance/{attendanceSession}/scan', [TeacherAttendanceController::class, 'scan'])->name('attendance.scan');
            Route::delete('attendance/{attendanceSession}', [TeacherAttendanceController::class, 'destroy'])->name('attendance.destroy');

            Route::get('accounts', [TeacherAccountController::class, 'index'])->name('accounts.index');
            Route::post('accounts', [TeacherAccountController::class, 'store'])->name('accounts.store');
            Route::patch('accounts/{user}', [TeacherAccountController::class, 'update'])->name('accounts.update');
            Route::delete('accounts/{user}', [TeacherAccountController::class, 'destroy'])->name('accounts.destroy');
            Route::post('accounts/{user}/reset-password', [TeacherAccountController::class, 'resetPassword'])->name('accounts.reset-password');
        });

    Route::middleware('role:student')
        ->prefix('student')
        ->name('student.')
        ->group(function () {
            Route::get('classrooms', [StudentClassroomController::class, 'index'])->name('classrooms.index');
            Route::get('schedule/print', [StudentClassroomController::class, 'printSchedule'])->name('schedule.print');

            Route::get('attendance', [StudentAttendanceController::class, 'index'])->name('attendance.index');
        });
});

require __DIR__.'/settings.php';
