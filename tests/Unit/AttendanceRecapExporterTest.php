<?php

namespace Tests\Unit;

use App\Services\AttendanceRecapExporter;
use PHPUnit\Framework\TestCase;
use RuntimeException;
use ZipArchive;

class AttendanceRecapExporterTest extends TestCase
{
    public function test_default_exporter_generates_valid_openxml_workbook(): void
    {
        $exporter = new AttendanceRecapExporter;
        $binary = $exporter->make($this->sampleRecap());

        $this->assertValidWorkbookBinary($binary);
    }

    public function test_pure_php_zip_fallback_generates_valid_openxml_workbook(): void
    {
        $exporter = new AttendanceRecapExporter(forcePurePhpZip: true);
        $binary = $exporter->make($this->sampleRecap());

        $this->assertValidWorkbookBinary($binary);
    }

    public function test_archive_exporter_throws_clean_exception_when_temp_directory_is_invalid(): void
    {
        if (! class_exists(ZipArchive::class)) {
            $this->markTestSkipped('ZipArchive extension is not installed.');
        }

        $invalidTempDir = sys_get_temp_dir().DIRECTORY_SEPARATOR.'non-existent-recap-dir-'.uniqid();
        $exporter = new AttendanceRecapExporter(forcePurePhpZip: false, tempDirectory: $invalidTempDir);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('Unable to create a temporary file for the recap export.');

        $exporter->make($this->sampleRecap());
    }

    /**
     * Extract all entries from a PKZIP binary without requiring ext-zip, and
     * also cross-verify with ZipArchive whenever ext-zip is available.
     *
     * @return array<string, string>
     */
    public static function extractZipEntries(string $binary): array
    {
        self::assertStringStartsWith("PK\x03\x04", $binary);

        $eocdPos = strrpos($binary, "PK\x05\x06");
        self::assertNotFalse($eocdPos, 'End of central directory signature not found.');

        $eocd = unpack('Vsig/vdisk/vcdDisk/vdiskEntries/vtotalEntries/VcdSize/VcdOffset/vcommentLen', substr($binary, $eocdPos, 22));
        self::assertIsArray($eocd);

        $entries = [];
        $cursor = $eocd['cdOffset'];

        for ($i = 0; $i < $eocd['totalEntries']; $i++) {
            $header = unpack(
                'Vsig/vverMade/vverNeed/vflag/vmethod/vtime/vdate/Vcrc/VcompSize/VuncompSize/vnameLen/vextraLen/vcommentLen/vdiskStart/vintAttr/VextAttr/VlocalOffset',
                substr($binary, $cursor, 46),
            );
            self::assertIsArray($header);
            self::assertSame(0x02014B50, $header['sig']);

            $name = substr($binary, $cursor + 46, $header['nameLen']);
            $cursor += 46 + $header['nameLen'] + $header['extraLen'] + $header['commentLen'];

            $local = unpack(
                'Vsig/vverNeed/vflag/vmethod/vtime/vdate/Vcrc/VcompSize/VuncompSize/vnameLen/vextraLen',
                substr($binary, $header['localOffset'], 30),
            );
            self::assertIsArray($local);
            self::assertSame(0x04034B50, $local['sig']);

            $dataStart = $header['localOffset'] + 30 + $local['nameLen'] + $local['extraLen'];
            $rawData = substr($binary, $dataStart, $header['compSize']);

            if ($header['method'] === 0) {
                $content = $rawData;
            } elseif ($header['method'] === 8) {
                $inflated = gzinflate($rawData);
                self::assertNotFalse($inflated);
                $content = $inflated;
            } else {
                self::fail('Unsupported ZIP compression method: '.$header['method']);
            }

            self::assertSame($header['uncompSize'], strlen($content));
            self::assertSame($header['crc'], (int) hexdec(hash('crc32b', $content)));

            $entries[$name] = $content;
        }

        if (class_exists(ZipArchive::class)) {
            $path = tempnam(sys_get_temp_dir(), 'xlsx-verify-');
            self::assertNotFalse($path);
            file_put_contents($path, $binary);

            try {
                $zip = new ZipArchive;
                self::assertTrue($zip->open($path) === true);

                foreach ($entries as $entryName => $expectedContent) {
                    self::assertSame($expectedContent, $zip->getFromName($entryName));
                }

                $zip->close();
            } finally {
                if (is_file($path)) {
                    @unlink($path);
                }
            }
        }

        return $entries;
    }

    private function assertValidWorkbookBinary(string $binary): void
    {
        $entries = self::extractZipEntries($binary);

        $expectedFiles = [
            '[Content_Types].xml',
            '_rels/.rels',
            'xl/workbook.xml',
            'xl/_rels/workbook.xml.rels',
            'xl/styles.xml',
            'xl/worksheets/sheet1.xml',
        ];

        foreach ($expectedFiles as $expectedFile) {
            $this->assertArrayHasKey($expectedFile, $entries);
        }

        $sheet = $entries['xl/worksheets/sheet1.xml'];
        $this->assertStringContainsString('REKAP ABSENSI', $sheet);
        $this->assertStringContainsString('SMKS AL-MADANI PONTIANAK', $sheet);
        $this->assertStringContainsString('SEMESTER GANJIL TAHUN 2026', $sheet);
        $this->assertStringContainsString('JULI', $sheet);
        $this->assertStringContainsString('DESEMBER', $sheet);
        $this->assertStringContainsString('JUMLAH', $sheet);
        $this->assertStringContainsString('ADIA CETTA RAIHANAH', $sheet);
        $this->assertStringContainsString('10-RPL', $sheet);
        $this->assertStringContainsString('dimension ref="A1:X11"', $sheet);
    }

    /**
     * @return array<string, mixed>
     */
    private function sampleRecap(): array
    {
        return [
            'class_code' => '10-RPL',
            'semesterLabel' => 'GANJIL',
            'year' => 2026,
            'months' => [
                ['number' => 7, 'label' => 'JULI'],
                ['number' => 8, 'label' => 'AGUSTUS'],
                ['number' => 9, 'label' => 'SEPTEMBER'],
                ['number' => 10, 'label' => 'OKTOBER'],
                ['number' => 11, 'label' => 'NOVEMBER'],
                ['number' => 12, 'label' => 'DESEMBER'],
            ],
            'rows' => [
                [
                    'student' => ['id' => 1, 'name' => 'ADIA CETTA RAIHANAH'],
                    'class_code' => '10-RPL',
                    'months' => [
                        7 => ['sick' => 1, 'excused' => 0, 'absent' => 0],
                        8 => ['sick' => 0, 'excused' => 2, 'absent' => 3],
                    ],
                    'totals' => ['sick' => 1, 'excused' => 2, 'absent' => 3],
                ],
            ],
        ];
    }
}
