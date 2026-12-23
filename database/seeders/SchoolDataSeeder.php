<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Classroom;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Seed the real SMKS Al-Madani teacher, student, and weekly schedule data.
 * Source: DATA GURU.xlsx, Data Nama, Nis, kelas.xlsx, Jadwal Pelajaran Ganjil 2627.xlsx.
 */
class SchoolDataSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction() && ! config('school.seed_school_data')) {
            $this->command?->warn(
                'SchoolDataSeeder dilewati di production. Set SEED_SCHOOL_DATA=true jika memang ingin mengisi data sekolah.',
            );

            return;
        }

        // Remove the placeholder classrooms and accounts from the original demo seeder.
        Classroom::query()
            ->whereIn('code', ['TKJ11A', 'BIN11A', 'MTK11A', 'JAR11A', 'PKN11A'])
            ->delete();

        User::query()
            ->whereIn('email', [
                'guru@smkalmadani.sch.id',
                'guru2@smkalmadani.sch.id',
                'siswa1@smkalmadani.sch.id',
                'siswa2@smkalmadani.sch.id',
                'siswa3@smkalmadani.sch.id',
            ])
            ->delete();

        $teachers = [
            'MY' => ['name' => 'Merliyanti, S.Pd.,Gr', 'nuptk' => '7151762663230203', 'email' => 'merliyanti@smkalmadani.sch.id'],
            'WS' => ['name' => 'Wery Saputra, S.Pd.,Gr', 'nuptk' => '4954772673130052', 'email' => 'wery@smkalmadani.sch.id'],
            'MD' => ['name' => 'Mauludin, A.Md', 'nuptk' => null, 'email' => 'mauludin@smkalmadani.sch.id'],
            'TH' => ['name' => 'Taufik Hidayat, M.Pd.,Gr', 'nuptk' => null, 'email' => 'taufik@smkalmadani.sch.id', 'homeroom' => '11-TKJ'],
            'SL' => ['name' => 'Susi Lisnasari, S.Pd.,Gr', 'nuptk' => '4442750652300113', 'email' => 'susi@smkalmadani.sch.id', 'homeroom' => '12-TKJ'],
            'SM' => ['name' => 'Siti Mustiani, S.Kom', 'nuptk' => null, 'email' => 'siti@smkalmadani.sch.id', 'homeroom' => '12-RPL'],
            'AS' => ['name' => 'Anggi Susanti, S.Pd.,Gr', 'nuptk' => '8157774675230073', 'email' => 'anggi@smkalmadani.sch.id'],
            'BL' => ['name' => 'Bulkaini, S.Pd.,Gr', 'nuptk' => '2933763665200022', 'email' => 'bulkaini@smkalmadani.sch.id'],
            'MP' => ['name' => 'Maulidia Dwi Pratiwi, S.Pd.,Gr', 'nuptk' => '3241770671130153', 'email' => 'maulidia@smkalmadani.sch.id', 'homeroom' => '10-TKJ'],
            'NP' => ['name' => 'Nova Pratiwi, S.Pd', 'nuptk' => null, 'email' => 'nova@smkalmadani.sch.id'],
            'RS' => ['name' => 'Reynaldi Surya, S.Pd', 'nuptk' => null, 'email' => 'reynaldi@smkalmadani.sch.id'],
            'PC' => ['name' => 'Ponco Prasetyo, S.Pd.,Gr', 'nuptk' => null, 'email' => 'ponco@smkalmadani.sch.id', 'homeroom' => '10-RPL'],
            'SY' => ['name' => 'Sinta Yulisma, S.Pd.,Gr', 'nuptk' => '1536770671130092', 'email' => 'sinta@smkalmadani.sch.id'],
            'VK' => ['name' => 'Fiki Widiyanti, S.Pd.,Gr', 'nuptk' => '5639774675230302', 'email' => 'fiki@smkalmadani.sch.id', 'homeroom' => '11-RPL'],
            'HD' => ['name' => 'Hamid Darmadi, M.Pd', 'nuptk' => '2443765666120003', 'email' => 'hamid@smkalmadani.sch.id'],
        ];

        $teacherIds = [];

        foreach ($teachers as $code => $teacher) {
            $user = User::query()->updateOrCreate(
                ['email' => $teacher['email']],
                [
                    'name' => $teacher['name'],
                    'role' => UserRole::Teacher,
                    'identity_number' => $teacher['nuptk'],
                    'homeroom_class_code' => $teacher['homeroom'] ?? null,
                    'password' => 'password',
                    'email_verified_at' => now(),
                ],
            );

            $teacherIds[$code] = $user->id;
        }

        // Dedicated coordinator account: can record and recap attendance for
        // every class group (10-12), independent of the teaching schedule.
        User::query()->updateOrCreate(
            ['email' => 'wery.koordinator@smkalmadani.sch.id'],
            [
                'name' => 'Wery Saputra, S.Pd.,Gr (Koordinator Absensi)',
                'role' => UserRole::Teacher,
                'is_attendance_coordinator' => true,
                'identity_number' => $teachers['WS']['nuptk'],
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );

        // Schedule manager account: creates and maintains the weekly subject
        // schedule for every class group on behalf of the subject teachers.
        User::query()->updateOrCreate(
            ['email' => 'mauludin.jadwal@smkalmadani.sch.id'],
            [
                'name' => 'Mauludin, A.Md (Pengelola Jadwal)',
                'role' => UserRole::Teacher,
                'is_schedule_manager' => true,
                'identity_number' => $teachers['MD']['nuptk'],
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );

        $students = [
            ['name' => 'ADIA CETTA RAIHANAH', 'nis' => '261755', 'class' => '10-RPL'],
            ['name' => 'AHMAD EFANDI', 'nis' => '261756', 'class' => '10-RPL'],
            ['name' => 'ANI QO NAIMA AISYUHU', 'nis' => '261757', 'class' => '10-RPL'],
            ['name' => 'ANUGRAH CAHYA PUTRI', 'nis' => '261758', 'class' => '10-RPL'],
            ['name' => 'ARKAHUDA ALKAFI', 'nis' => '261759', 'class' => '10-RPL'],
            ['name' => 'ARVIEKA PUTRIYANA', 'nis' => '261760', 'class' => '10-RPL'],
            ['name' => 'DIKAUTSAR HANAN SAMPOERNA', 'nis' => '261761', 'class' => '10-RPL'],
            ['name' => 'FADILLAH SISKA', 'nis' => '261762', 'class' => '10-RPL'],
            ['name' => 'FAHMI FIRJATULLAH', 'nis' => '261763', 'class' => '10-RPL'],
            ['name' => 'FAHRI FIRJATULLAH', 'nis' => '261764', 'class' => '10-RPL'],
            ['name' => 'FAHRI OKTOBERLIANO', 'nis' => '261765', 'class' => '10-RPL'],
            ['name' => 'FARDHAN DZAKY ALAYDRUS', 'nis' => '261766', 'class' => '10-RPL'],
            ['name' => 'FIQRI FEBRIANSYAH', 'nis' => '261767', 'class' => '10-RPL'],
            ['name' => 'HENI PUTRI MAULIDIA', 'nis' => '261768', 'class' => '10-RPL'],
            ['name' => 'KHAIRAZ AL MUBARAK', 'nis' => '261769', 'class' => '10-RPL'],
            ['name' => 'KRISTIANA BERTA', 'nis' => '261770', 'class' => '10-RPL'],
            ['name' => 'MUHAMMAD AZZACKY', 'nis' => '261819', 'class' => '10-RPL'],
            ['name' => 'MUHAMMAD FAIZ', 'nis' => '261771', 'class' => '10-RPL'],
            ['name' => 'MUHAMMAD RAFFI HARYA', 'nis' => '261772', 'class' => '10-RPL'],
            ['name' => 'MUHAMMAD RAFI AL\'IRFAN', 'nis' => '261773', 'class' => '10-RPL'],
            ['name' => 'NASRUL AHMAD', 'nis' => '261774', 'class' => '10-RPL'],
            ['name' => 'NURHAZIYAH', 'nis' => '261775', 'class' => '10-RPL'],
            ['name' => 'RACHMAD INSANI', 'nis' => '261776', 'class' => '10-RPL'],
            ['name' => 'RAFFI KURNIAWAN', 'nis' => '261777', 'class' => '10-RPL'],
            ['name' => 'RAIHANA MESSI GAYATI', 'nis' => '261778', 'class' => '10-RPL'],
            ['name' => 'RAMA', 'nis' => '251721', 'class' => '10-RPL'],
            ['name' => 'RESTU KHAIRUNNIZAM', 'nis' => '261779', 'class' => '10-RPL'],
            ['name' => 'RIZKY RAJA PRATAMA', 'nis' => '261780', 'class' => '10-RPL'],
            ['name' => 'SULIS PUTRI LESTARI', 'nis' => '261781', 'class' => '10-RPL'],
            ['name' => 'TAMPAN DZUL AZMI', 'nis' => '261782', 'class' => '10-RPL'],
            ['name' => 'TASYA NANDITA PUTRI', 'nis' => '261783', 'class' => '10-RPL'],
            ['name' => 'TIYAN PRATAMA', 'nis' => '261784', 'class' => '10-RPL'],
            ['name' => 'VIRGA MAULINA', 'nis' => '261785', 'class' => '10-RPL'],
            ['name' => 'ZAHWA QHANIYA ZHAVIERA PUTRI', 'nis' => '261786', 'class' => '10-RPL'],
            ['name' => 'ZHAFIRAH RADAYU', 'nis' => '261787', 'class' => '10-RPL'],
            ['name' => 'ADELIA OKTAVIA', 'nis' => '261788', 'class' => '10-TKJ'],
            ['name' => 'ALFIAN HUSNIY', 'nis' => '261789', 'class' => '10-TKJ'],
            ['name' => 'ANGGER RESTU NUGROHO', 'nis' => '261790', 'class' => '10-TKJ'],
            ['name' => 'ASHA HAFIZUL IHSAN', 'nis' => '261791', 'class' => '10-TKJ'],
            ['name' => 'AZRIL FAUZI AHMAD', 'nis' => '261792', 'class' => '10-TKJ'],
            ['name' => 'DYON REFAN ZELOND', 'nis' => '261793', 'class' => '10-TKJ'],
            ['name' => 'FAHRURROZI', 'nis' => '261794', 'class' => '10-TKJ'],
            ['name' => 'FATIMAH DWIYANTI', 'nis' => '261795', 'class' => '10-TKJ'],
            ['name' => 'GEA SYAKILA AZ ZAHRA', 'nis' => '261796', 'class' => '10-TKJ'],
            ['name' => 'GENTA KEANUGRAHAN', 'nis' => '261797', 'class' => '10-TKJ'],
            ['name' => 'IRFAN MAULANA', 'nis' => '261798', 'class' => '10-TKJ'],
            ['name' => 'MIFTA ANANDA FEBRIAN', 'nis' => '261799', 'class' => '10-TKJ'],
            ['name' => 'MUHAMAD RIZKY YUDIANSYAH', 'nis' => '261800', 'class' => '10-TKJ'],
            ['name' => 'MUHAMMAD FATAHILLAH', 'nis' => '261802', 'class' => '10-TKJ'],
            ['name' => 'MUHAMMAD GUNTUR RAMADHAN', 'nis' => '261803', 'class' => '10-TKJ'],
            ['name' => 'MUHAMMAD RAFIF HABIBI', 'nis' => '261804', 'class' => '10-TKJ'],
            ['name' => 'MUZAKI PRIYO KUNCORO', 'nis' => '261805', 'class' => '10-TKJ'],
            ['name' => 'NABILA MARSA ARIADI', 'nis' => '261806', 'class' => '10-TKJ'],
            ['name' => 'NAUFFAL DEANDRA PUTRA', 'nis' => '261807', 'class' => '10-TKJ'],
            ['name' => 'NUR ROHID', 'nis' => '261808', 'class' => '10-TKJ'],
            ['name' => 'NURUL UL HUZNAH', 'nis' => '261809', 'class' => '10-TKJ'],
            ['name' => 'OVILLYA VELLY FEBRIAN', 'nis' => '261810', 'class' => '10-TKJ'],
            ['name' => 'RAHMAT PADILLAH', 'nis' => '261811', 'class' => '10-TKJ'],
            ['name' => 'RANGGA SAPUTRA', 'nis' => '261812', 'class' => '10-TKJ'],
            ['name' => 'SAHRONI', 'nis' => '261813', 'class' => '10-TKJ'],
            ['name' => 'SULTAN AZIZ SYAHRANI', 'nis' => '261814', 'class' => '10-TKJ'],
            ['name' => 'SYEH ALIF RAMADHAN', 'nis' => '261815', 'class' => '10-TKJ'],
            ['name' => 'TIARA HUSNA HUMAIRAH', 'nis' => '261816', 'class' => '10-TKJ'],
            ['name' => 'WAHYU RAMADHAN', 'nis' => '261817', 'class' => '10-TKJ'],
            ['name' => 'AFDHAL QIRAN ULAMRI', 'nis' => '251703', 'class' => '11-RPL'],
            ['name' => 'ANISA ERLIN', 'nis' => '251704', 'class' => '11-RPL'],
            ['name' => 'AQBIL RIZQULLAH', 'nis' => '251702', 'class' => '11-RPL'],
            ['name' => 'ARYA SATYA RADITIA', 'nis' => '251705', 'class' => '11-RPL'],
            ['name' => 'DIAN SYAFA DWI RIZKY', 'nis' => '251706', 'class' => '11-RPL'],
            ['name' => 'FAJAR RAMDHAN HETARIA', 'nis' => '251707', 'class' => '11-RPL'],
            ['name' => 'FIRZA ABDILAH', 'nis' => '251708', 'class' => '11-RPL'],
            ['name' => 'HUSAIN NASHRULLAH PRASETIYO', 'nis' => '251709', 'class' => '11-RPL'],
            ['name' => 'KHOLIFATUN AKHIRUL SALSABILA FARDANA', 'nis' => '251710', 'class' => '11-RPL'],
            ['name' => 'MAS FADLAN ADI SYAPUTRA', 'nis' => '251711', 'class' => '11-RPL'],
            ['name' => 'MUHAMMAD AQIL PRATAMA', 'nis' => '251712', 'class' => '11-RPL'],
            ['name' => 'MUHAMMAD HADZIQ DZAKIY', 'nis' => '251713', 'class' => '11-RPL'],
            ['name' => 'NAFIL ATAYA PRATAMA', 'nis' => '251714', 'class' => '11-RPL'],
            ['name' => 'NOVA DAHLIA', 'nis' => '251715', 'class' => '11-RPL'],
            ['name' => 'NURUL HASANAH', 'nis' => '251716', 'class' => '11-RPL'],
            ['name' => 'PAJAR AFRIANO', 'nis' => '251717', 'class' => '11-RPL'],
            ['name' => 'PUTRI NURUL AULIA', 'nis' => '251718', 'class' => '11-RPL'],
            ['name' => 'RAHMAT HIDAYAH', 'nis' => '251719', 'class' => '11-RPL'],
            ['name' => 'RAISYA KHAIRUNNISA FITRI', 'nis' => '251720', 'class' => '11-RPL'],
            ['name' => 'RIZKI RAMADHAN', 'nis' => '251722', 'class' => '11-RPL'],
            ['name' => 'SALSABIL', 'nis' => '251723', 'class' => '11-RPL'],
            ['name' => 'SYAQIENAH ALVIZA KIRANI', 'nis' => '251724', 'class' => '11-RPL'],
            ['name' => 'TASYA WULANDARI', 'nis' => '251725', 'class' => '11-RPL'],
            ['name' => 'UTI RISKY RAMADHAN', 'nis' => '251726', 'class' => '11-RPL'],
            ['name' => 'ZAHRA RAHMADANIA', 'nis' => '251727', 'class' => '11-RPL'],
            ['name' => 'ADISTA DWIPASYA ANDANUVA', 'nis' => '251728', 'class' => '11-TKJ'],
            ['name' => 'AGRIEL ARDIYANSYAH IRWAN', 'nis' => '251729', 'class' => '11-TKJ'],
            ['name' => 'ALIF SYAHIRUDZ DZAKY', 'nis' => '251730', 'class' => '11-TKJ'],
            ['name' => 'ANIL NAZRIL', 'nis' => '251732', 'class' => '11-TKJ'],
            ['name' => 'ARYA DWI KURNIAWAN', 'nis' => '251733', 'class' => '11-TKJ'],
            ['name' => 'DESTA RIZALDY AZHARI', 'nis' => '251735', 'class' => '11-TKJ'],
            ['name' => 'DICKY', 'nis' => '251736', 'class' => '11-TKJ'],
            ['name' => 'GALVIN FIRGIAWAN', 'nis' => '251737', 'class' => '11-TKJ'],
            ['name' => 'HAFIZ RADITYA', 'nis' => '251738', 'class' => '11-TKJ'],
            ['name' => 'KEMAL PASHA', 'nis' => '251741', 'class' => '11-TKJ'],
            ['name' => 'MUHAMMAD GILANG', 'nis' => '251742', 'class' => '11-TKJ'],
            ['name' => 'MUHAMMAD RISKY MEYHENDRA', 'nis' => '251743', 'class' => '11-TKJ'],
            ['name' => 'MUHAMMAD ZIDANE SAFARI', 'nis' => '251744', 'class' => '11-TKJ'],
            ['name' => 'MUSTHOFA ATTAMIMI', 'nis' => '251745', 'class' => '11-TKJ'],
            ['name' => 'RAFA GENTA PRATAMA', 'nis' => '251746', 'class' => '11-TKJ'],
            ['name' => 'RAFA RAYNALDI', 'nis' => '251747', 'class' => '11-TKJ'],
            ['name' => 'RAVA ADITIA RAMDHAN', 'nis' => '251748', 'class' => '11-TKJ'],
            ['name' => 'RIZKY ANANDA PUTRA', 'nis' => '251749', 'class' => '11-TKJ'],
            ['name' => 'SESYA SEPIA RAMADHANI', 'nis' => '261754', 'class' => '11-TKJ'],
            ['name' => 'SYAHRIEL RAMADHAN', 'nis' => '251750', 'class' => '11-TKJ'],
            ['name' => 'UTI ZAKI ALFINO', 'nis' => '251751', 'class' => '11-TKJ'],
            ['name' => 'VAZAN RAMADHAN', 'nis' => '251752', 'class' => '11-TKJ'],
            ['name' => 'ZEINAL AKBAR', 'nis' => '251753', 'class' => '11-TKJ'],
            ['name' => 'AHMAD RIKI', 'nis' => '241652', 'class' => '12-RPL'],
            ['name' => 'ANUGRAH AZ ZAHRA', 'nis' => '241676', 'class' => '12-RPL'],
            ['name' => 'ASSYIFA NOVI WULANDARI', 'nis' => '241691', 'class' => '12-RPL'],
            ['name' => 'BILQIS KHAIRUNNISA', 'nis' => '241694', 'class' => '12-RPL'],
            ['name' => 'DAVIN MANDALA SAPUTRA', 'nis' => '241648', 'class' => '12-RPL'],
            ['name' => 'FADHIL HADI PRATAMA', 'nis' => '241650', 'class' => '12-RPL'],
            ['name' => 'FAISAL SIGIT RADITYA', 'nis' => '241651', 'class' => '12-RPL'],
            ['name' => 'FATHUR RAHMAN PUTRA ABIMANYU', 'nis' => '241667', 'class' => '12-RPL'],
            ['name' => 'HAFIZ TULUS SANTOSO', 'nis' => '241657', 'class' => '12-RPL'],
            ['name' => 'JUANDITA FRAMESTY PUTRI', 'nis' => '241668', 'class' => '12-RPL'],
            ['name' => 'JUSTINE KHALID', 'nis' => '241673', 'class' => '12-RPL'],
            ['name' => 'KHANSA SAFIRA', 'nis' => '241670', 'class' => '12-RPL'],
            ['name' => 'MAULANA ARRASYID', 'nis' => '241693', 'class' => '12-RPL'],
            ['name' => 'MAULIDINA KUSBIANTO', 'nis' => '241645', 'class' => '12-RPL'],
            ['name' => 'MEY LING', 'nis' => '241682', 'class' => '12-RPL'],
            ['name' => 'MUHAMMAD ALFI RAMADHAN', 'nis' => '241658', 'class' => '12-RPL'],
            ['name' => 'NABIL FATHIR MAHENDRA', 'nis' => '241655', 'class' => '12-RPL'],
            ['name' => 'NESYA WIDELIA PUTRI', 'nis' => '241690', 'class' => '12-RPL'],
            ['name' => 'RISKA WULANDARI', 'nis' => '241653', 'class' => '12-RPL'],
            ['name' => 'RIZKY FADHILLAH HETHARIA', 'nis' => '241689', 'class' => '12-RPL'],
            ['name' => 'SABARI IRFAN', 'nis' => '241647', 'class' => '12-RPL'],
            ['name' => 'SITI AISYAH', 'nis' => '241656', 'class' => '12-RPL'],
            ['name' => 'VIRJINIRA', 'nis' => '241699', 'class' => '12-RPL'],
            ['name' => 'ALFIAN FEBRIANTORO', 'nis' => '241679', 'class' => '12-TKJ'],
            ['name' => 'ARIF', 'nis' => '241665', 'class' => '12-TKJ'],
            ['name' => 'ARIF NUR IKRAM', 'nis' => '241692', 'class' => '12-TKJ'],
            ['name' => 'ARIYANTI DWI PUSPA', 'nis' => '241688', 'class' => '12-TKJ'],
            ['name' => 'ASTRIT SWARDANI', 'nis' => '241696', 'class' => '12-TKJ'],
            ['name' => 'AYU DYA NUKI MEYTA', 'nis' => '241669', 'class' => '12-TKJ'],
            ['name' => 'AZUWA NABILA', 'nis' => '241659', 'class' => '12-TKJ'],
            ['name' => 'BALQIS', 'nis' => '261818', 'class' => '12-TKJ'],
            ['name' => 'CERIA MARYANI', 'nis' => '241700', 'class' => '12-TKJ'],
            ['name' => 'DEDE RIYANI', 'nis' => '241697', 'class' => '12-TKJ'],
            ['name' => 'DEDEK', 'nis' => '241686', 'class' => '12-TKJ'],
            ['name' => 'DWY KURNIAWAN', 'nis' => '241680', 'class' => '12-TKJ'],
            ['name' => 'FAHMI ARDIANSYAH', 'nis' => '241684', 'class' => '12-TKJ'],
            ['name' => 'FARHAN EKA SAPUTRA', 'nis' => '241662', 'class' => '12-TKJ'],
            ['name' => 'HENGKI', 'nis' => '241649', 'class' => '12-TKJ'],
            ['name' => 'HIKMAL', 'nis' => '241664', 'class' => '12-TKJ'],
            ['name' => 'IMAM ASFIHANI ANBIYA', 'nis' => '241660', 'class' => '12-TKJ'],
            ['name' => 'IRVAN ANUGRAH PRATAMA', 'nis' => '241677', 'class' => '12-TKJ'],
            ['name' => 'MUHAMAD FACHIER HASBILLAH', 'nis' => '241683', 'class' => '12-TKJ'],
            ['name' => 'MUHAMMAD ABBI SUDRAJAT', 'nis' => '241678', 'class' => '12-TKJ'],
            ['name' => 'MUHAMMAD FATUR REZA FAHREZI', 'nis' => '241687', 'class' => '12-TKJ'],
            ['name' => 'MUHAMMAD HAIR SABARI', 'nis' => '241681', 'class' => '12-TKJ'],
            ['name' => 'MUHAMMAD PAREL', 'nis' => '241675', 'class' => '12-TKJ'],
            ['name' => 'RAHMAD ASYRAF SUPRIYANSYAH', 'nis' => '241661', 'class' => '12-TKJ'],
            ['name' => 'RIVAL EKKIGUSTIAN', 'nis' => '241654', 'class' => '12-TKJ'],
            ['name' => 'SHELLY AYUNI SHINTA', 'nis' => '241671', 'class' => '12-TKJ'],
            ['name' => 'WENDY ALHAQGANI', 'nis' => '241674', 'class' => '12-TKJ'],
        ];

        $studentIds = [];

        $studentsByClass = [];

        foreach ($students as $student) {
            $user = User::query()->updateOrCreate(
                ['email' => strtolower($student['nis']).'@smkalmadani.sch.id'],
                [
                    'name' => $student['name'],
                    'role' => UserRole::Student,
                    'identity_number' => $student['nis'],
                    'password' => 'password',
                    'email_verified_at' => now(),
                ],
            );

            $studentIds[] = $user->id;
            $studentsByClass[$student['class']][] = $user->id;
        }

        $courseCodes = [
            'PKN' => 'PKN',
            'B.INDONESIA' => 'BIN',
            'KONSENTRASI KEAHLIAN' => 'KONS',
            'PAIBK' => 'PAIBK',
            'IPAS' => 'IPAS',
            'MATEMATIKA' => 'MTK',
            'DDBK' => 'DDBK',
            'B.INGGRIS' => 'BIG',
            'INFORMATIKA' => 'INF',
            'SEJARAH' => 'SEJ',
            'DDPK' => 'DDPK',
            'SENI RUPA' => 'SRP',
            'BK' => 'BK',
            'TAFIS' => 'TAF',
            'DESAIN GRAFIS' => 'DG',
            'PKK' => 'PKK',
            'MULOK' => 'MULOK',
            'SENI TARI' => 'STARI',
            'PKL' => 'PKL',
            'CONVERSATION' => 'CONV',
            'PJOK' => 'PJOK',
            'SERKOM' => 'SERKOM',
            'MAPEL PILIHAN INFORMATIKA / KODING AI' => 'KODING',
            'MAPEL PILIHAN MULTIMEDIA DAN SENI TEATER' => 'MULTIMEDIA',
        ];

        $schedule = [
            [
                'code' => '10RPL-01', 'class' => '10-RPL', 'day' => 'Senin',
                'start' => '07:40', 'end' => '09:00', 'name' => 'PKN',
                'teacher' => 'MY', 'credits' => 2,
            ],
            [
                'code' => '10TKJ-01', 'class' => '10-TKJ', 'day' => 'Senin',
                'start' => '07:40', 'end' => '09:00', 'name' => 'B.INDONESIA',
                'teacher' => 'PC', 'credits' => 2,
            ],
            [
                'code' => '11RPL-01', 'class' => '11-RPL', 'day' => 'Senin',
                'start' => '07:40', 'end' => '09:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'MD', 'credits' => 2,
            ],
            [
                'code' => '11TKJ-01', 'class' => '11-TKJ', 'day' => 'Senin',
                'start' => '07:40', 'end' => '09:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'RS', 'credits' => 2,
            ],
            [
                'code' => '12RPL-01', 'class' => '12-RPL', 'day' => 'Senin',
                'start' => '07:40', 'end' => '09:00', 'name' => 'PAIBK',
                'teacher' => 'TH', 'credits' => 2,
            ],
            [
                'code' => '12TKJ-01', 'class' => '12-TKJ', 'day' => 'Senin',
                'start' => '07:40', 'end' => '09:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'SY', 'credits' => 2,
            ],
            [
                'code' => '10RPL-02', 'class' => '10-RPL', 'day' => 'Senin',
                'start' => '09:20', 'end' => '11:20', 'name' => 'IPAS',
                'teacher' => 'WS', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-02', 'class' => '10-TKJ', 'day' => 'Senin',
                'start' => '09:20', 'end' => '10:40', 'name' => 'MATEMATIKA',
                'teacher' => 'MP', 'credits' => 2,
            ],
            [
                'code' => '11RPL-02', 'class' => '11-RPL', 'day' => 'Senin',
                'start' => '09:20', 'end' => '12:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'MD', 'credits' => 4,
            ],
            [
                'code' => '11TKJ-02', 'class' => '11-TKJ', 'day' => 'Senin',
                'start' => '09:20', 'end' => '10:40', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'RS', 'credits' => 2,
            ],
            [
                'code' => '12RPL-02', 'class' => '12-RPL', 'day' => 'Senin',
                'start' => '09:20', 'end' => '10:00', 'name' => 'PAIBK',
                'teacher' => 'TH', 'credits' => 1,
            ],
            [
                'code' => '12TKJ-02', 'class' => '12-TKJ', 'day' => 'Senin',
                'start' => '09:20', 'end' => '10:40', 'name' => 'B.INGGRIS',
                'teacher' => 'VK', 'credits' => 2,
            ],
            [
                'code' => '12RPL-03', 'class' => '12-RPL', 'day' => 'Senin',
                'start' => '10:00', 'end' => '12:00', 'name' => 'PKK',
                'teacher' => 'SM', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-03', 'class' => '10-TKJ', 'day' => 'Senin',
                'start' => '10:40', 'end' => '12:00', 'name' => 'DDBK',
                'teacher' => 'NP', 'credits' => 2,
            ],
            [
                'code' => '11TKJ-03', 'class' => '11-TKJ', 'day' => 'Senin',
                'start' => '10:40', 'end' => '12:00', 'name' => 'B.INGGRIS',
                'teacher' => 'VK', 'credits' => 2,
            ],
            [
                'code' => '12TKJ-03', 'class' => '12-TKJ', 'day' => 'Senin',
                'start' => '10:40', 'end' => '12:00', 'name' => 'PAIBK',
                'teacher' => 'TH', 'credits' => 2,
            ],
            [
                'code' => '10RPL-03', 'class' => '10-RPL', 'day' => 'Senin',
                'start' => '11:20', 'end' => '12:00', 'name' => 'B.INDONESIA',
                'teacher' => 'PC', 'credits' => 1,
            ],
            [
                'code' => '10RPL-04', 'class' => '10-RPL', 'day' => 'Senin',
                'start' => '12:20', 'end' => '13:00', 'name' => 'B.INDONESIA',
                'teacher' => 'PC', 'credits' => 1,
            ],
            [
                'code' => '10TKJ-04', 'class' => '10-TKJ', 'day' => 'Senin',
                'start' => '12:20', 'end' => '13:40', 'name' => 'INFORMATIKA',
                'teacher' => 'RS', 'credits' => 2,
            ],
            [
                'code' => '11RPL-03', 'class' => '11-RPL', 'day' => 'Senin',
                'start' => '12:20', 'end' => '13:40', 'name' => 'B.INGGRIS',
                'teacher' => 'VK', 'credits' => 2,
            ],
            [
                'code' => '11TKJ-04', 'class' => '11-TKJ', 'day' => 'Senin',
                'start' => '12:20', 'end' => '13:40', 'name' => 'SEJARAH',
                'teacher' => 'MY', 'credits' => 2,
            ],
            [
                'code' => '12RPL-04', 'class' => '12-RPL', 'day' => 'Senin',
                'start' => '12:20', 'end' => '13:40', 'name' => 'DESAIN GRAFIS',
                'teacher' => 'MD', 'credits' => 2,
            ],
            [
                'code' => '12TKJ-04', 'class' => '12-TKJ', 'day' => 'Senin',
                'start' => '12:20', 'end' => '13:00', 'name' => 'PAIBK',
                'teacher' => 'TH', 'credits' => 1,
            ],
            [
                'code' => '10RPL-05', 'class' => '10-RPL', 'day' => 'Senin',
                'start' => '13:00', 'end' => '15:00', 'name' => 'DDPK',
                'teacher' => 'SM', 'credits' => 3,
            ],
            [
                'code' => '12TKJ-05', 'class' => '12-TKJ', 'day' => 'Senin',
                'start' => '13:00', 'end' => '15:00', 'name' => 'PKK',
                'teacher' => 'NP', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-05', 'class' => '10-TKJ', 'day' => 'Senin',
                'start' => '13:40', 'end' => '15:00', 'name' => 'SENI RUPA',
                'teacher' => 'SL', 'credits' => 2,
            ],
            [
                'code' => '11RPL-04', 'class' => '11-RPL', 'day' => 'Senin',
                'start' => '13:40', 'end' => '14:20', 'name' => 'BK',
                'teacher' => 'AS', 'credits' => 1,
            ],
            [
                'code' => '11TKJ-05', 'class' => '11-TKJ', 'day' => 'Senin',
                'start' => '13:40', 'end' => '14:20', 'name' => 'TAFIS',
                'teacher' => 'TH', 'credits' => 1,
            ],
            [
                'code' => '12RPL-05', 'class' => '12-RPL', 'day' => 'Senin',
                'start' => '13:40', 'end' => '15:00', 'name' => 'B.INGGRIS',
                'teacher' => 'VK', 'credits' => 2,
            ],
            [
                'code' => '11RPL-05', 'class' => '11-RPL', 'day' => 'Senin',
                'start' => '14:20', 'end' => '15:00', 'name' => 'TAFIS',
                'teacher' => 'TH', 'credits' => 1,
            ],
            [
                'code' => '11TKJ-06', 'class' => '11-TKJ', 'day' => 'Senin',
                'start' => '14:20', 'end' => '15:00', 'name' => 'BK',
                'teacher' => 'AS', 'credits' => 1,
            ],
            [
                'code' => '10RPL-06', 'class' => '10-RPL', 'day' => 'Selasa',
                'start' => '07:00', 'end' => '09:00', 'name' => 'DDPK',
                'teacher' => 'SM', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-06', 'class' => '10-TKJ', 'day' => 'Selasa',
                'start' => '07:00', 'end' => '08:20', 'name' => 'SEJARAH',
                'teacher' => 'MY', 'credits' => 2,
            ],
            [
                'code' => '11RPL-06', 'class' => '11-RPL', 'day' => 'Selasa',
                'start' => '07:00', 'end' => '09:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'MD', 'credits' => 3,
            ],
            [
                'code' => '11TKJ-07', 'class' => '11-TKJ', 'day' => 'Selasa',
                'start' => '07:00', 'end' => '09:00', 'name' => 'B.INDONESIA',
                'teacher' => 'PC', 'credits' => 3,
            ],
            [
                'code' => '12RPL-06', 'class' => '12-RPL', 'day' => 'Selasa',
                'start' => '07:00', 'end' => '09:00', 'name' => 'MATEMATIKA',
                'teacher' => 'SL', 'credits' => 3,
            ],
            [
                'code' => '12TKJ-06', 'class' => '12-TKJ', 'day' => 'Selasa',
                'start' => '07:00', 'end' => '09:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'SY', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-07', 'class' => '10-TKJ', 'day' => 'Selasa',
                'start' => '08:20', 'end' => '09:00', 'name' => 'IPAS',
                'teacher' => 'WS', 'credits' => 1,
            ],
            [
                'code' => '10RPL-07', 'class' => '10-RPL', 'day' => 'Selasa',
                'start' => '09:20', 'end' => '10:40', 'name' => 'B.INDONESIA',
                'teacher' => 'PC', 'credits' => 2,
            ],
            [
                'code' => '10TKJ-08', 'class' => '10-TKJ', 'day' => 'Selasa',
                'start' => '09:20', 'end' => '10:40', 'name' => 'IPAS',
                'teacher' => 'WS', 'credits' => 2,
            ],
            [
                'code' => '11RPL-07', 'class' => '11-RPL', 'day' => 'Selasa',
                'start' => '09:20', 'end' => '10:40', 'name' => 'SEJARAH',
                'teacher' => 'MY', 'credits' => 2,
            ],
            [
                'code' => '11TKJ-08', 'class' => '11-TKJ', 'day' => 'Selasa',
                'start' => '09:20', 'end' => '10:40', 'name' => 'SENI TARI',
                'teacher' => 'SL', 'credits' => 2,
            ],
            [
                'code' => '12RPL-07', 'class' => '12-RPL', 'day' => 'Selasa',
                'start' => '09:20', 'end' => '12:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'MD', 'credits' => 4,
            ],
            [
                'code' => '12TKJ-07', 'class' => '12-TKJ', 'day' => 'Selasa',
                'start' => '09:20', 'end' => '10:40', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'SY', 'credits' => 2,
            ],
            [
                'code' => '10RPL-08', 'class' => '10-RPL', 'day' => 'Selasa',
                'start' => '10:40', 'end' => '12:00', 'name' => 'MATEMATIKA',
                'teacher' => 'MP', 'credits' => 2,
            ],
            [
                'code' => '10TKJ-09', 'class' => '10-TKJ', 'day' => 'Selasa',
                'start' => '10:40', 'end' => '12:00', 'name' => 'MULOK',
                'teacher' => 'SM', 'credits' => 2,
            ],
            [
                'code' => '11RPL-08', 'class' => '11-RPL', 'day' => 'Selasa',
                'start' => '10:40', 'end' => '12:00', 'name' => 'PKL',
                'teacher' => 'NP', 'credits' => 2,
            ],
            [
                'code' => '11TKJ-09', 'class' => '11-TKJ', 'day' => 'Selasa',
                'start' => '10:40', 'end' => '12:00', 'name' => 'PKK',
                'teacher' => 'SL', 'credits' => 2,
            ],
            [
                'code' => '12TKJ-08', 'class' => '12-TKJ', 'day' => 'Selasa',
                'start' => '10:40', 'end' => '12:00', 'name' => 'B.INDONESIA',
                'teacher' => 'PC', 'credits' => 2,
            ],
            [
                'code' => '10RPL-09', 'class' => '10-RPL', 'day' => 'Selasa',
                'start' => '12:20', 'end' => '14:20', 'name' => 'PAIBK',
                'teacher' => 'TH', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-10', 'class' => '10-TKJ', 'day' => 'Selasa',
                'start' => '12:20', 'end' => '14:20', 'name' => 'DDPK',
                'teacher' => 'NP', 'credits' => 3,
            ],
            [
                'code' => '11RPL-09', 'class' => '11-RPL', 'day' => 'Selasa',
                'start' => '12:20', 'end' => '13:40', 'name' => 'SENI TARI',
                'teacher' => 'SL', 'credits' => 2,
            ],
            [
                'code' => '11TKJ-10', 'class' => '11-TKJ', 'day' => 'Selasa',
                'start' => '12:20', 'end' => '15:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'RS', 'credits' => 5,
            ],
            [
                'code' => '12RPL-08', 'class' => '12-RPL', 'day' => 'Selasa',
                'start' => '12:20', 'end' => '14:20', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'MD', 'credits' => 3,
            ],
            [
                'code' => '12TKJ-09', 'class' => '12-TKJ', 'day' => 'Selasa',
                'start' => '12:20', 'end' => '13:00', 'name' => 'B.INDONESIA',
                'teacher' => 'PC', 'credits' => 1,
            ],
            [
                'code' => '12TKJ-10', 'class' => '12-TKJ', 'day' => 'Selasa',
                'start' => '13:00', 'end' => '14:20', 'name' => 'PKN',
                'teacher' => 'MY', 'credits' => 2,
            ],
            [
                'code' => '11RPL-10', 'class' => '11-RPL', 'day' => 'Selasa',
                'start' => '13:40', 'end' => '15:00', 'name' => 'PKK',
                'teacher' => 'PC', 'credits' => 3,
            ],
            [
                'code' => '10RPL-10', 'class' => '10-RPL', 'day' => 'Selasa',
                'start' => '14:20', 'end' => '14:40', 'name' => 'BK',
                'teacher' => 'AS', 'credits' => 1,
            ],
            [
                'code' => '10TKJ-11', 'class' => '10-TKJ', 'day' => 'Selasa',
                'start' => '14:20', 'end' => '14:40', 'name' => 'TAFIS',
                'teacher' => 'TH', 'credits' => 1,
            ],
            [
                'code' => '10RPL-11', 'class' => '10-RPL', 'day' => 'Selasa',
                'start' => '14:40', 'end' => '15:00', 'name' => 'TAFIS',
                'teacher' => 'TH', 'credits' => 1,
            ],
            [
                'code' => '10TKJ-12', 'class' => '10-TKJ', 'day' => 'Selasa',
                'start' => '14:40', 'end' => '15:00', 'name' => 'BK',
                'teacher' => 'AS', 'credits' => 1,
            ],
            [
                'code' => '10RPL-12', 'class' => '10-RPL', 'day' => 'Rabu',
                'start' => '07:00', 'end' => '09:00', 'name' => 'PJOK',
                'teacher' => 'BL', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-13', 'class' => '10-TKJ', 'day' => 'Rabu',
                'start' => '07:00', 'end' => '09:00', 'name' => 'PJOK',
                'teacher' => 'BL', 'credits' => 3,
            ],
            [
                'code' => '11RPL-11', 'class' => '11-RPL', 'day' => 'Rabu',
                'start' => '07:00', 'end' => '09:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'MD', 'credits' => 3,
            ],
            [
                'code' => '11TKJ-11', 'class' => '11-TKJ', 'day' => 'Rabu',
                'start' => '07:00', 'end' => '09:00', 'name' => 'PAIBK',
                'teacher' => 'TH', 'credits' => 3,
            ],
            [
                'code' => '12RPL-09', 'class' => '12-RPL', 'day' => 'Rabu',
                'start' => '07:00', 'end' => '08:20', 'name' => 'PKN',
                'teacher' => 'MY', 'credits' => 2,
            ],
            [
                'code' => '12TKJ-11', 'class' => '12-TKJ', 'day' => 'Rabu',
                'start' => '07:00', 'end' => '09:00', 'name' => 'MATEMATIKA',
                'teacher' => 'SL', 'credits' => 3,
            ],
            [
                'code' => '12RPL-10', 'class' => '12-RPL', 'day' => 'Rabu',
                'start' => '08:20', 'end' => '09:00', 'name' => 'CONVERSATION',
                'teacher' => 'HD', 'credits' => 1,
            ],
            [
                'code' => '10RPL-13', 'class' => '10-RPL', 'day' => 'Rabu',
                'start' => '09:20', 'end' => '10:40', 'name' => 'MATEMATIKA',
                'teacher' => 'MP', 'credits' => 2,
            ],
            [
                'code' => '10TKJ-14', 'class' => '10-TKJ', 'day' => 'Rabu',
                'start' => '09:20', 'end' => '11:20', 'name' => 'IPAS',
                'teacher' => 'WS', 'credits' => 3,
            ],
            [
                'code' => '11RPL-12', 'class' => '11-RPL', 'day' => 'Rabu',
                'start' => '09:20', 'end' => '10:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'MD', 'credits' => 1,
            ],
            [
                'code' => '11TKJ-12', 'class' => '11-TKJ', 'day' => 'Rabu',
                'start' => '09:20', 'end' => '11:20', 'name' => 'MATEMATIKA',
                'teacher' => 'SL', 'credits' => 3,
            ],
            [
                'code' => '12RPL-11', 'class' => '12-RPL', 'day' => 'Rabu',
                'start' => '09:20', 'end' => '10:00', 'name' => 'CONVERSATION',
                'teacher' => 'HD', 'credits' => 1,
            ],
            [
                'code' => '12TKJ-12', 'class' => '12-TKJ', 'day' => 'Rabu',
                'start' => '09:20', 'end' => '12:00', 'name' => 'CONVERSATION',
                'teacher' => 'VK', 'credits' => 4,
            ],
            [
                'code' => '11RPL-13', 'class' => '11-RPL', 'day' => 'Rabu',
                'start' => '10:00', 'end' => '12:00', 'name' => 'B.INDONESIA',
                'teacher' => 'PC', 'credits' => 3,
            ],
            [
                'code' => '12RPL-12', 'class' => '12-RPL', 'day' => 'Rabu',
                'start' => '10:00', 'end' => '12:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'MD', 'credits' => 3,
            ],
            [
                'code' => '10RPL-14', 'class' => '10-RPL', 'day' => 'Rabu',
                'start' => '10:40', 'end' => '12:00', 'name' => 'SEJARAH',
                'teacher' => 'MY', 'credits' => 2,
            ],
            [
                'code' => '10TKJ-15', 'class' => '10-TKJ', 'day' => 'Rabu',
                'start' => '11:20', 'end' => '12:00', 'name' => 'DDPK',
                'teacher' => 'NP', 'credits' => 1,
            ],
            [
                'code' => '11TKJ-13', 'class' => '11-TKJ', 'day' => 'Rabu',
                'start' => '11:20', 'end' => '12:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'RS', 'credits' => 1,
            ],
            [
                'code' => '10RPL-15', 'class' => '10-RPL', 'day' => 'Rabu',
                'start' => '12:20', 'end' => '14:20', 'name' => 'DDPK',
                'teacher' => 'SM', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-16', 'class' => '10-TKJ', 'day' => 'Rabu',
                'start' => '12:20', 'end' => '14:20', 'name' => 'DDPK',
                'teacher' => 'NP', 'credits' => 3,
            ],
            [
                'code' => '11RPL-14', 'class' => '11-RPL', 'day' => 'Rabu',
                'start' => '12:20', 'end' => '14:20', 'name' => 'PAIBK',
                'teacher' => 'TH', 'credits' => 3,
            ],
            [
                'code' => '11TKJ-14', 'class' => '11-TKJ', 'day' => 'Rabu',
                'start' => '12:20', 'end' => '14:20', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'RS', 'credits' => 3,
            ],
            [
                'code' => '12RPL-13', 'class' => '12-RPL', 'day' => 'Rabu',
                'start' => '12:20', 'end' => '13:00', 'name' => 'BK',
                'teacher' => 'AS', 'credits' => 1,
            ],
            [
                'code' => '12TKJ-13', 'class' => '12-TKJ', 'day' => 'Rabu',
                'start' => '12:20', 'end' => '13:40', 'name' => 'SERKOM',
                'teacher' => 'MD', 'credits' => 2,
            ],
            [
                'code' => '12RPL-14', 'class' => '12-RPL', 'day' => 'Rabu',
                'start' => '13:00', 'end' => '14:20', 'name' => 'SERKOM',
                'teacher' => 'MD', 'credits' => 2,
            ],
            [
                'code' => '12TKJ-14', 'class' => '12-TKJ', 'day' => 'Rabu',
                'start' => '13:40', 'end' => '14:20', 'name' => 'BK',
                'teacher' => 'AS', 'credits' => 1,
            ],
            [
                'code' => '10RPL-16', 'class' => '10-RPL', 'day' => 'Kamis',
                'start' => '07:00', 'end' => '09:00', 'name' => 'DDPK',
                'teacher' => 'SM', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-17', 'class' => '10-TKJ', 'day' => 'Kamis',
                'start' => '07:00', 'end' => '08:20', 'name' => 'INFORMATIKA',
                'teacher' => 'RS', 'credits' => 2,
            ],
            [
                'code' => '11RPL-15', 'class' => '11-RPL', 'day' => 'Kamis',
                'start' => '07:00', 'end' => '08:20', 'name' => 'PJOK',
                'teacher' => 'BL', 'credits' => 2,
            ],
            [
                'code' => '11TKJ-15', 'class' => '11-TKJ', 'day' => 'Kamis',
                'start' => '07:00', 'end' => '08:20', 'name' => 'PJOK',
                'teacher' => 'BL', 'credits' => 2,
            ],
            [
                'code' => '12RPL-15', 'class' => '12-RPL', 'day' => 'Kamis',
                'start' => '07:00', 'end' => '09:00', 'name' => 'B.INDONESIA',
                'teacher' => 'PC', 'credits' => 3,
            ],
            [
                'code' => '12TKJ-15', 'class' => '12-TKJ', 'day' => 'Kamis',
                'start' => '07:00', 'end' => '09:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'SY', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-18', 'class' => '10-TKJ', 'day' => 'Kamis',
                'start' => '08:20', 'end' => '09:00', 'name' => 'DDPK',
                'teacher' => 'NP', 'credits' => 1,
            ],
            [
                'code' => '11RPL-16', 'class' => '11-RPL', 'day' => 'Kamis',
                'start' => '08:20', 'end' => '09:00', 'name' => 'MATEMATIKA',
                'teacher' => 'MP', 'credits' => 1,
            ],
            [
                'code' => '11TKJ-16', 'class' => '11-TKJ', 'day' => 'Kamis',
                'start' => '08:20', 'end' => '09:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'RS', 'credits' => 1,
            ],
            [
                'code' => '10RPL-17', 'class' => '10-RPL', 'day' => 'Kamis',
                'start' => '09:20', 'end' => '11:20', 'name' => 'IPAS',
                'teacher' => 'WS', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-19', 'class' => '10-TKJ', 'day' => 'Kamis',
                'start' => '09:20', 'end' => '10:40', 'name' => 'DDPK',
                'teacher' => 'NP', 'credits' => 2,
            ],
            [
                'code' => '11RPL-17', 'class' => '11-RPL', 'day' => 'Kamis',
                'start' => '09:20', 'end' => '10:40', 'name' => 'MATEMATIKA',
                'teacher' => 'MP', 'credits' => 2,
            ],
            [
                'code' => '11TKJ-17', 'class' => '11-TKJ', 'day' => 'Kamis',
                'start' => '09:20', 'end' => '10:40', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'RS', 'credits' => 2,
            ],
            [
                'code' => '12RPL-16', 'class' => '12-RPL', 'day' => 'Kamis',
                'start' => '09:20', 'end' => '10:40', 'name' => 'CONVERSATION',
                'teacher' => 'HD', 'credits' => 2,
            ],
            [
                'code' => '12TKJ-16', 'class' => '12-TKJ', 'day' => 'Kamis',
                'start' => '09:20', 'end' => '10:40', 'name' => 'DESAIN GRAFIS',
                'teacher' => 'MD', 'credits' => 2,
            ],
            [
                'code' => '10TKJ-20', 'class' => '10-TKJ', 'day' => 'Kamis',
                'start' => '10:40', 'end' => '12:00', 'name' => 'PAIBK',
                'teacher' => 'TH', 'credits' => 2,
            ],
            [
                'code' => '11RPL-18', 'class' => '11-RPL', 'day' => 'Kamis',
                'start' => '10:40', 'end' => '12:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'MD', 'credits' => 2,
            ],
            [
                'code' => '11TKJ-18', 'class' => '11-TKJ', 'day' => 'Kamis',
                'start' => '10:40', 'end' => '12:00', 'name' => 'PKK',
                'teacher' => 'SL', 'credits' => 2,
            ],
            [
                'code' => '12RPL-17', 'class' => '12-RPL', 'day' => 'Kamis',
                'start' => '10:40', 'end' => '12:00', 'name' => 'MAPEL PILIHAN MULTIMEDIA DAN SENI TEATER',
                'teacher' => 'SM', 'credits' => 2,
            ],
            [
                'code' => '10RPL-18', 'class' => '10-RPL', 'day' => 'Kamis',
                'start' => '11:20', 'end' => '12:00', 'name' => 'B.INGGRIS',
                'teacher' => 'VK', 'credits' => 1,
            ],
            [
                'code' => '10RPL-19', 'class' => '10-RPL', 'day' => 'Kamis',
                'start' => '12:20', 'end' => '13:00', 'name' => 'B.INGGRIS',
                'teacher' => 'VK', 'credits' => 1,
            ],
            [
                'code' => '10TKJ-21', 'class' => '10-TKJ', 'day' => 'Kamis',
                'start' => '12:20', 'end' => '13:00', 'name' => 'PAIBK',
                'teacher' => 'TH', 'credits' => 1,
            ],
            [
                'code' => '11RPL-19', 'class' => '11-RPL', 'day' => 'Kamis',
                'start' => '12:20', 'end' => '14:20', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'MD', 'credits' => 3,
            ],
            [
                'code' => '11TKJ-19', 'class' => '11-TKJ', 'day' => 'Kamis',
                'start' => '12:20', 'end' => '13:00', 'name' => 'PKK',
                'teacher' => 'SL', 'credits' => 1,
            ],
            [
                'code' => '12RPL-18', 'class' => '12-RPL', 'day' => 'Kamis',
                'start' => '12:20', 'end' => '13:00', 'name' => 'MAPEL PILIHAN MULTIMEDIA DAN SENI TEATER',
                'teacher' => 'SM', 'credits' => 1,
            ],
            [
                'code' => '10RPL-20', 'class' => '10-RPL', 'day' => 'Kamis',
                'start' => '13:00', 'end' => '14:20', 'name' => 'SENI RUPA',
                'teacher' => 'SL', 'credits' => 2,
            ],
            [
                'code' => '10TKJ-22', 'class' => '10-TKJ', 'day' => 'Kamis',
                'start' => '13:00', 'end' => '14:20', 'name' => 'B.INGGRIS',
                'teacher' => 'VK', 'credits' => 2,
            ],
            [
                'code' => '11TKJ-20', 'class' => '11-TKJ', 'day' => 'Kamis',
                'start' => '13:00', 'end' => '14:20', 'name' => 'PKL',
                'teacher' => 'NP', 'credits' => 2,
            ],
            [
                'code' => '12RPL-19', 'class' => '12-RPL', 'day' => 'Kamis',
                'start' => '13:00', 'end' => '13:40', 'name' => 'BK',
                'teacher' => 'AS', 'credits' => 1,
            ],
            [
                'code' => '12TKJ-17', 'class' => '12-TKJ', 'day' => 'Kamis',
                'start' => '13:00', 'end' => '13:40', 'name' => 'TAFIS',
                'teacher' => 'TH', 'credits' => 1,
            ],
            [
                'code' => '12RPL-20', 'class' => '12-RPL', 'day' => 'Kamis',
                'start' => '13:40', 'end' => '14:20', 'name' => 'TAFIS',
                'teacher' => 'TH', 'credits' => 1,
            ],
            [
                'code' => '12TKJ-18', 'class' => '12-TKJ', 'day' => 'Kamis',
                'start' => '13:40', 'end' => '14:20', 'name' => 'BK',
                'teacher' => 'AS', 'credits' => 1,
            ],
            [
                'code' => '10RPL-21', 'class' => '10-RPL', 'day' => 'Jumat',
                'start' => '07:30', 'end' => '08:30', 'name' => 'MULOK',
                'teacher' => 'SM', 'credits' => 2,
            ],
            [
                'code' => '10TKJ-23', 'class' => '10-TKJ', 'day' => 'Jumat',
                'start' => '07:30', 'end' => '08:30', 'name' => 'PKN',
                'teacher' => 'MY', 'credits' => 2,
            ],
            [
                'code' => '11RPL-20', 'class' => '11-RPL', 'day' => 'Jumat',
                'start' => '07:30', 'end' => '08:30', 'name' => 'B.INGGRIS',
                'teacher' => 'VK', 'credits' => 2,
            ],
            [
                'code' => '11TKJ-21', 'class' => '11-TKJ', 'day' => 'Jumat',
                'start' => '07:30', 'end' => '08:30', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'RS', 'credits' => 2,
            ],
            [
                'code' => '12RPL-21', 'class' => '12-RPL', 'day' => 'Jumat',
                'start' => '07:30', 'end' => '08:30', 'name' => 'PJOK',
                'teacher' => 'BL', 'credits' => 2,
            ],
            [
                'code' => '12TKJ-19', 'class' => '12-TKJ', 'day' => 'Jumat',
                'start' => '07:30', 'end' => '08:30', 'name' => 'PJOK',
                'teacher' => 'BL', 'credits' => 2,
            ],
            [
                'code' => '10RPL-22', 'class' => '10-RPL', 'day' => 'Jumat',
                'start' => '08:30', 'end' => '09:00', 'name' => 'INFORMATIKA',
                'teacher' => 'RS', 'credits' => 1,
            ],
            [
                'code' => '10TKJ-24', 'class' => '10-TKJ', 'day' => 'Jumat',
                'start' => '08:30', 'end' => '09:00', 'name' => 'B.INGGRIS',
                'teacher' => 'VK', 'credits' => 1,
            ],
            [
                'code' => '11RPL-21', 'class' => '11-RPL', 'day' => 'Jumat',
                'start' => '08:30', 'end' => '09:00', 'name' => 'PKK',
                'teacher' => 'PC', 'credits' => 1,
            ],
            [
                'code' => '11TKJ-22', 'class' => '11-TKJ', 'day' => 'Jumat',
                'start' => '08:30', 'end' => '09:00', 'name' => 'PKN',
                'teacher' => 'MY', 'credits' => 1,
            ],
            [
                'code' => '12RPL-22', 'class' => '12-RPL', 'day' => 'Jumat',
                'start' => '08:30', 'end' => '09:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'MD', 'credits' => 1,
            ],
            [
                'code' => '12TKJ-20', 'class' => '12-TKJ', 'day' => 'Jumat',
                'start' => '08:30', 'end' => '09:00', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'SY', 'credits' => 1,
            ],
            [
                'code' => '10RPL-23', 'class' => '10-RPL', 'day' => 'Jumat',
                'start' => '09:15', 'end' => '10:45', 'name' => 'INFORMATIKA',
                'teacher' => 'RS', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-25', 'class' => '10-TKJ', 'day' => 'Jumat',
                'start' => '09:15', 'end' => '09:45', 'name' => 'B.INGGRIS',
                'teacher' => 'VK', 'credits' => 1,
            ],
            [
                'code' => '11RPL-22', 'class' => '11-RPL', 'day' => 'Jumat',
                'start' => '09:15', 'end' => '09:45', 'name' => 'PKK',
                'teacher' => 'PC', 'credits' => 1,
            ],
            [
                'code' => '11TKJ-23', 'class' => '11-TKJ', 'day' => 'Jumat',
                'start' => '09:15', 'end' => '09:45', 'name' => 'PKN',
                'teacher' => 'MY', 'credits' => 1,
            ],
            [
                'code' => '12RPL-23', 'class' => '12-RPL', 'day' => 'Jumat',
                'start' => '09:15', 'end' => '10:45', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'MD', 'credits' => 3,
            ],
            [
                'code' => '12TKJ-21', 'class' => '12-TKJ', 'day' => 'Jumat',
                'start' => '09:15', 'end' => '10:45', 'name' => 'KONSENTRASI KEAHLIAN',
                'teacher' => 'SY', 'credits' => 3,
            ],
            [
                'code' => '10TKJ-26', 'class' => '10-TKJ', 'day' => 'Jumat',
                'start' => '09:45', 'end' => '10:45', 'name' => 'MATEMATIKA',
                'teacher' => 'MP', 'credits' => 2,
            ],
            [
                'code' => '11RPL-23', 'class' => '11-RPL', 'day' => 'Jumat',
                'start' => '09:45', 'end' => '10:45', 'name' => 'PKN',
                'teacher' => 'MY', 'credits' => 2,
            ],
            [
                'code' => '11TKJ-24', 'class' => '11-TKJ', 'day' => 'Jumat',
                'start' => '09:45', 'end' => '10:45', 'name' => 'B.INGGRIS',
                'teacher' => 'VK', 'credits' => 2,
            ],
            [
                'code' => '10RPL-24', 'class' => '10-RPL', 'day' => 'Jumat',
                'start' => '10:45', 'end' => '11:45', 'name' => 'B.INGGRIS',
                'teacher' => 'VK', 'credits' => 2,
            ],
            [
                'code' => '10TKJ-27', 'class' => '10-TKJ', 'day' => 'Jumat',
                'start' => '10:45', 'end' => '11:45', 'name' => 'B.INDONESIA',
                'teacher' => 'PC', 'credits' => 2,
            ],
            [
                'code' => '11RPL-24', 'class' => '11-RPL', 'day' => 'Jumat',
                'start' => '10:45', 'end' => '11:45', 'name' => 'MAPEL PILIHAN INFORMATIKA / KODING AI',
                'teacher' => 'SM', 'credits' => 2,
            ],
        ];

        foreach ($schedule as $item) {
            Classroom::query()->updateOrCreate(
                ['code' => $item['code']],
                [
                    'teacher_id' => $teacherIds[$item['teacher']],
                    'name' => $item['name'],
                    'subject' => $item['name'],
                    'class_code' => $item['class'],
                    'course_code' => $courseCodes[$item['name']],
                    'credits' => $item['credits'],
                    'room' => 'R. '.$item['class'],
                    'day_of_week' => $item['day'],
                    'start_time' => $item['start'],
                    'end_time' => $item['end'],
                    'description' => 'Jadwal '.$item['name'].' kelas '.$item['class'].' hari '.$item['day'].' pukul '.$item['start'].'-'.$item['end'].'.',
                ],
            );
        }

        // Enroll every student into all scheduled subjects of their class group.
        foreach ($studentsByClass as $class => $ids) {
            $classrooms = Classroom::query()
                ->where('class_code', $class)
                ->get();

            foreach ($classrooms as $classroom) {
                $classroom->students()->syncWithoutDetaching($ids);
            }
        }
    }
}
