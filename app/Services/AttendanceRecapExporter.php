<?php

namespace App\Services;

use ZipArchive;

class AttendanceRecapExporter
{
    public function __construct(
        private readonly ?bool $forcePurePhpZip = null,
        private readonly ?string $tempDirectory = null,
    ) {}

    /**
     * Build an .xlsx workbook (as a binary string) matching the school's
     * semester attendance recap layout.
     *
     * @param  array<string, mixed>  $recap
     */
    public function make(array $recap): string
    {
        $months = $recap['months'];
        $rows = $recap['rows'];
        $totalColumns = 3 + count($months) * 3 + 3;
        $lastColumn = $this->columnLetter($totalColumns);

        $sheetRows = [];
        $merges = [
            'A2:'.$lastColumn.'2',
            'A3:'.$lastColumn.'3',
            'A4:'.$lastColumn.'4',
            'A8:A9',
            'B8:B9',
            'C8:C9',
        ];

        $sheetRows[] = $this->row(2, [$this->cell('A2', 'REKAP ABSENSI', 1)]);
        $sheetRows[] = $this->row(3, [$this->cell('A3', 'SMKS AL-MADANI PONTIANAK', 2)]);
        $sheetRows[] = $this->row(4, [
            $this->cell('A4', 'SEMESTER '.$recap['semesterLabel'].' TAHUN '.$recap['year'], 2),
        ]);

        $header = [
            $this->cell('A8', 'NO', 3),
            $this->cell('B8', 'NAMA LENGKAP', 3),
            $this->cell('C8', 'Kelas', 3),
        ];

        foreach ($months as $index => $month) {
            $startColumn = 4 + ($index * 3);
            $header[] = $this->cell($this->columnLetter($startColumn).'8', $month['label'], 3);
            $merges[] = $this->columnLetter($startColumn).'8:'.$this->columnLetter($startColumn + 2).'8';
        }

        $header[] = $this->cell($this->columnLetter($totalColumns - 2).'8', 'JUMLAH', 3);
        $merges[] = $this->columnLetter($totalColumns - 2).'8:'.$this->columnLetter($totalColumns).'8';

        $sheetRows[] = $this->row(8, $header);

        $subHeader = [
            $this->cell('A9', '', 3),
            $this->cell('B9', '', 3),
            $this->cell('C9', '', 3),
        ];

        foreach ($months as $index => $month) {
            $startColumn = 4 + ($index * 3);
            foreach (['S', 'I', 'A'] as $offset => $label) {
                $subHeader[] = $this->cell($this->columnLetter($startColumn + $offset).'9', $label, 3);
            }
        }

        foreach (['S', 'I', 'A'] as $offset => $label) {
            $subHeader[] = $this->cell($this->columnLetter($totalColumns - 2 + $offset).'9', $label, 3);
        }

        $sheetRows[] = $this->row(9, $subHeader);

        $rowNumber = 10;
        $index = 1;

        foreach ($rows as $row) {
            $cells = [
                $this->cell('A'.$rowNumber, $index, 4),
                $this->cell('B'.$rowNumber, $row['student']['name'], 5),
                $this->cell('C'.$rowNumber, $row['class_code'] ?? $recap['class_code'], 4),
            ];

            foreach ($months as $monthIndex => $month) {
                $startColumn = 4 + ($monthIndex * 3);
                $data = $row['months'][$month['number']] ?? ['sick' => 0, 'excused' => 0, 'absent' => 0];

                $cells[] = $this->cell($this->columnLetter($startColumn).$rowNumber, $data['sick'] > 0 ? $data['sick'] : null, 6);
                $cells[] = $this->cell($this->columnLetter($startColumn + 1).$rowNumber, $data['excused'] > 0 ? $data['excused'] : null, 6);
                $cells[] = $this->cell($this->columnLetter($startColumn + 2).$rowNumber, $data['absent'] > 0 ? $data['absent'] : null, 6);
            }

            $cells[] = $this->cell($this->columnLetter($totalColumns - 2).$rowNumber, $row['totals']['sick'], 7);
            $cells[] = $this->cell($this->columnLetter($totalColumns - 1).$rowNumber, $row['totals']['excused'], 7);
            $cells[] = $this->cell($this->columnLetter($totalColumns).$rowNumber, $row['totals']['absent'], 7);

            $sheetRows[] = $this->row($rowNumber, $cells);
            $rowNumber++;
            $index++;
        }

        $sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            .'<dimension ref="A1:'.$lastColumn.$rowNumber.'"/>'
            .$this->columns($totalColumns)
            .'<sheetData>'.implode('', $sheetRows).'</sheetData>'
            .$this->mergeCells($merges)
            .'</worksheet>';

        return $this->zip([
            '[Content_Types].xml' => $this->contentTypes(),
            '_rels/.rels' => $this->rootRelationships(),
            'xl/workbook.xml' => $this->workbook(),
            'xl/_rels/workbook.xml.rels' => $this->workbookRelationships(),
            'xl/styles.xml' => $this->styles(),
            'xl/worksheets/sheet1.xml' => $sheetXml,
        ]);
    }

    /**
     * @param  array<int, string>  $merges
     */
    private function mergeCells(array $merges): string
    {
        if ($merges === []) {
            return '';
        }

        $cells = implode('', array_map(
            fn (string $range) => '<mergeCell ref="'.$range.'"/>',
            $merges,
        ));

        return '<mergeCells count="'.count($merges).'">'.$cells.'</mergeCells>';
    }

    private function columns(int $totalColumns): string
    {
        return '<cols>'
            .'<col min="1" max="1" width="5" customWidth="1"/>'
            .'<col min="2" max="2" width="34" customWidth="1"/>'
            .'<col min="3" max="3" width="12" customWidth="1"/>'
            .'<col min="4" max="'.($totalColumns - 3).'" width="6" customWidth="1"/>'
            .'<col min="'.($totalColumns - 2).'" max="'.$totalColumns.'" width="8" customWidth="1"/>'
            .'</cols>';
    }

    /**
     * @param  array<int, string>  $cells
     */
    private function row(int $number, array $cells): string
    {
        return '<row r="'.$number.'">'.implode('', $cells).'</row>';
    }

    private function cell(string $reference, string|int|null $value, int $style): string
    {
        if ($value === null || $value === '') {
            return '<c r="'.$reference.'" s="'.$style.'"/>';
        }

        if (is_int($value)) {
            return '<c r="'.$reference.'" s="'.$style.'"><v>'.$value.'</v></c>';
        }

        return '<c r="'.$reference.'" t="inlineStr" s="'.$style.'"><is><t xml:space="preserve">'
            .htmlspecialchars($value, ENT_QUOTES | ENT_XML1, 'UTF-8')
            .'</t></is></c>';
    }

    private function columnLetter(int $number): string
    {
        $letter = '';

        while ($number > 0) {
            $number--;
            $letter = chr(65 + ($number % 26)).$letter;
            $number = intdiv($number, 26);
        }

        return $letter;
    }

    /**
     * @param  array<string, string>  $files
     */
    private function zip(array $files): string
    {
        if ($this->forcePurePhpZip === true || ! class_exists(ZipArchive::class)) {
            return $this->zipWithPurePhp($files);
        }

        return $this->zipWithArchive($files);
    }

    /**
     * @param  array<string, string>  $files
     */
    private function zipWithArchive(array $files): string
    {
        $directory = $this->tempDirectory ?? sys_get_temp_dir();

        if ($directory === '' || ! is_dir($directory) || ! is_writable($directory)) {
            throw new \RuntimeException('Unable to create a temporary file for the recap export.');
        }

        $path = @tempnam($directory, 'attendance-recap-');

        if ($path === false) {
            throw new \RuntimeException('Unable to create a temporary file for the recap export.');
        }

        try {
            $zip = new ZipArchive;

            if ($zip->open($path, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
                throw new \RuntimeException('Unable to create the recap workbook.');
            }

            foreach ($files as $name => $content) {
                $entryName = str_replace('\\', '/', ltrim($name, '/\\'));

                if ($zip->addFromString($entryName, $content) === false) {
                    $zip->close();
                    throw new \RuntimeException('Unable to write entry to the recap workbook.');
                }
            }

            if (! $zip->close()) {
                throw new \RuntimeException('Unable to finalize the recap workbook.');
            }

            $binary = @file_get_contents($path);

            if ($binary === false || $binary === '') {
                throw new \RuntimeException('Unable to read the recap workbook.');
            }

            return $binary;
        } finally {
            if (is_file($path)) {
                @unlink($path);
            }
        }
    }

    /**
     * Build a standards-compliant PKZIP archive in memory without requiring ext-zip.
     *
     * @param  array<string, string>  $files
     */
    private function zipWithPurePhp(array $files): string
    {
        $now = getdate();
        $dosTime = (($now['hours'] & 0x1F) << 11)
            | (($now['minutes'] & 0x3F) << 5)
            | (intdiv($now['seconds'], 2) & 0x1F);
        $year = max(1980, (int) $now['year']);
        $dosDate = ((($year - 1980) & 0x7F) << 9)
            | (($now['mon'] & 0x0F) << 5)
            | ($now['mday'] & 0x1F);

        $localFileData = '';
        $centralDirectory = '';
        $entryCount = 0;
        $canDeflate = function_exists('gzdeflate');

        foreach ($files as $name => $content) {
            $entryName = str_replace('\\', '/', ltrim($name, '/\\'));
            $uncompressedSize = strlen($content);
            $crc = (int) hexdec(hash('crc32b', $content));

            $method = 0;
            $compressed = $content;

            if ($canDeflate) {
                $deflated = @gzdeflate($content, 6);
                if ($deflated !== false) {
                    $method = 8;
                    $compressed = $deflated;
                }
            }

            $compressedSize = strlen($compressed);
            $nameLength = strlen($entryName);
            $localHeaderOffset = strlen($localFileData);

            $localFileData .= pack(
                'VvvvvvVVVvv',
                0x04034B50,
                20,
                0,
                $method,
                $dosTime,
                $dosDate,
                $crc,
                $compressedSize,
                $uncompressedSize,
                $nameLength,
                0,
            ).$entryName.$compressed;

            $centralDirectory .= pack(
                'VvvvvvvVVVvvvvvVV',
                0x02014B50,
                20,
                20,
                0,
                $method,
                $dosTime,
                $dosDate,
                $crc,
                $compressedSize,
                $uncompressedSize,
                $nameLength,
                0,
                0,
                0,
                0,
                32,
                $localHeaderOffset,
            ).$entryName;

            $entryCount++;
        }

        $endOfCentralDirectory = pack(
            'VvvvvVVv',
            0x06054B50,
            0,
            0,
            $entryCount,
            $entryCount,
            strlen($centralDirectory),
            strlen($localFileData),
            0,
        );

        return $localFileData.$centralDirectory.$endOfCentralDirectory;
    }

    private function contentTypes(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            .'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            .'<Default Extension="xml" ContentType="application/xml"/>'
            .'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            .'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            .'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            .'</Types>';
    }

    private function rootRelationships(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            .'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            .'</Relationships>';
    }

    private function workbook(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            .'<sheets><sheet name="Rekap Absensi" sheetId="1" r:id="rId1"/></sheets>'
            .'</workbook>';
    }

    private function workbookRelationships(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            .'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            .'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
            .'</Relationships>';
    }

    private function styles(): string
    {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            .'<fonts count="3">'
            .'<font><sz val="11"/><name val="Calibri"/></font>'
            .'<font><b/><sz val="11"/><name val="Calibri"/></font>'
            .'<font><b/><sz val="14"/><name val="Calibri"/></font>'
            .'</fonts>'
            .'<fills count="3">'
            .'<fill><patternFill patternType="none"/></fill>'
            .'<fill><patternFill patternType="gray125"/></fill>'
            .'<fill><patternFill patternType="solid"><fgColor rgb="FFE7E6E6"/><bgColor indexed="64"/></patternFill></fill>'
            .'</fills>'
            .'<borders count="2">'
            .'<border><left/><right/><top/><bottom/><diagonal/></border>'
            .'<border><left style="thin"><color rgb="FF000000"/></left><right style="thin"><color rgb="FF000000"/></right><top style="thin"><color rgb="FF000000"/></top><bottom style="thin"><color rgb="FF000000"/></bottom><diagonal/></border>'
            .'</borders>'
            .'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
            .'<cellXfs count="8">'
            .'<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
            .'<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center"/></xf>'
            .'<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center"/></xf>'
            .'<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
            .'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>'
            .'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left"/></xf>'
            .'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>'
            .'<xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>'
            .'</cellXfs>'
            .'<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
            .'</styleSheet>';
    }
}
