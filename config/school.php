<?php

return [

    /*
    |--------------------------------------------------------------------------
    | School Data Seeding
    |--------------------------------------------------------------------------
    |
    | The school seeder creates teacher, student, and classroom accounts with
    | default credentials. It is skipped in production unless this flag is
    | explicitly enabled, so a deployment never silently creates accounts.
    |
    */

    'seed_school_data' => (bool) env('SEED_SCHOOL_DATA', false),

];
