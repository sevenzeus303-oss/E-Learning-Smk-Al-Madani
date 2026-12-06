<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FileDownloadController;
use App\Http\Controllers\ProfilController;
use App\Http\Controllers\Student\AssignmentController as StudentAssignmentController;
use App\Http\Controllers\Student\AttendanceController as StudentAttendanceController;
use App\Http\Controllers\Student\ClassroomController as StudentClassroomController;
use App\Http\Controllers\Student\MaterialController as StudentMaterialController;
use App\Http\Controllers\Student\QuizController as StudentQuizController;
use App\Http\Controllers\Teacher\AccountController as TeacherAccountController;
use App\Http\Controllers\Teacher\AssignmentController as TeacherAssignmentController;
use App\Http\Controllers\Teacher\AttendanceController as TeacherAttendanceController;
use App\Http\Controllers\Teacher\ClassroomController as TeacherClassroomController;
use App\Http\Controllers\Teacher\MaterialController as TeacherMaterialController;
use App\Http\Controllers\Teacher\QuizController as TeacherQuizController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('profil', [ProfilController::class, 'index'])->name('profil.index');
    Route::patch('profil', [ProfilController::class, 'update'])->name('profil.update');

    Route::get('assignments/{assignment}/attachment', [FileDownloadController::class, 'assignmentAttachment'])
        ->name('assignments.attachment');
    Route::get('submissions/{submission}/download', [FileDownloadController::class, 'submissionFile'])
        ->name('submissions.download');
    Route::get('materials/{material}/download', [FileDownloadController::class, 'materialFile'])
        ->name('materials.download');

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
            Route::delete('attendance/{attendanceSession}', [TeacherAttendanceController::class, 'destroy'])->name('attendance.destroy');

            Route::get('assignments', [TeacherAssignmentController::class, 'index'])->name('assignments.index');
            Route::get('assignments/create', [TeacherAssignmentController::class, 'create'])->name('assignments.create');
            Route::post('assignments', [TeacherAssignmentController::class, 'store'])->name('assignments.store');
            Route::get('assignments/{assignment}', [TeacherAssignmentController::class, 'show'])->name('assignments.show');
            Route::get('assignments/{assignment}/edit', [TeacherAssignmentController::class, 'edit'])->name('assignments.edit');
            Route::patch('assignments/{assignment}', [TeacherAssignmentController::class, 'update'])->name('assignments.update');
            Route::delete('assignments/{assignment}', [TeacherAssignmentController::class, 'destroy'])->name('assignments.destroy');
            Route::post('submissions/{submission}/grade', [TeacherAssignmentController::class, 'grade'])->name('submissions.grade');

            Route::get('quizzes', [TeacherQuizController::class, 'index'])->name('quizzes.index');
            Route::get('quizzes/create', [TeacherQuizController::class, 'create'])->name('quizzes.create');
            Route::post('quizzes', [TeacherQuizController::class, 'store'])->name('quizzes.store');
            Route::get('quizzes/{quiz}', [TeacherQuizController::class, 'show'])->name('quizzes.show');
            Route::delete('quizzes/{quiz}', [TeacherQuizController::class, 'destroy'])->name('quizzes.destroy');

            Route::get('materials', [TeacherMaterialController::class, 'index'])->name('materials.index');
            Route::post('materials', [TeacherMaterialController::class, 'store'])->name('materials.store');
            Route::delete('materials/{material}', [TeacherMaterialController::class, 'destroy'])->name('materials.destroy');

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
            Route::get('classrooms/{classroom}', [StudentClassroomController::class, 'show'])->name('classrooms.show');

            Route::get('attendance', [StudentAttendanceController::class, 'index'])->name('attendance.index');
            Route::post('attendance/{attendanceSession}/check-in', [StudentAttendanceController::class, 'checkIn'])->name('attendance.check-in');

            Route::get('assignments', [StudentAssignmentController::class, 'index'])->name('assignments.index');
            Route::get('assignments/{assignment}', [StudentAssignmentController::class, 'show'])->name('assignments.show');
            Route::post('assignments/{assignment}/submit', [StudentAssignmentController::class, 'submit'])->name('assignments.submit');

            Route::get('quizzes', [StudentQuizController::class, 'index'])->name('quizzes.index');
            Route::get('quizzes/{quiz}', [StudentQuizController::class, 'show'])->name('quizzes.show');
            Route::post('quizzes/{quiz}/submit', [StudentQuizController::class, 'submit'])->name('quizzes.submit');

            Route::get('materials', [StudentMaterialController::class, 'index'])->name('materials.index');
        });
});

require __DIR__.'/settings.php';
