import { useState } from 'react';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { Download, Loader2 } from 'lucide-react';
import {
  formatIndonesianDate,
  getDatesInRange,
} from '../../lib/dateUtils';
import { formatAnswerDisplay } from './RawDataTable';

const THIN_BORDER = {
  top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
};

function styleHeaderRow(row, fillHex = 'FF059669') {
  row.height = 24;
  row.eachCell((cell) => {
    cell.font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillHex } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = THIN_BORDER;
  });
}

function styleDataRow(row, isTotal = false) {
  row.eachCell((cell) => {
    cell.font = isTotal ? { bold: true, size: 10 } : { size: 10 };
    if (isTotal) {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFECFDF5' },
      };
    }
    cell.border = THIN_BORDER;
    cell.alignment = { vertical: 'middle' };
  });
}

export default function ExportExcelButton({
  students,
  journals,
  questions,
  selectedClass,
  startDate,
  endDate,
  chartRefs,
}) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'SMP Negeri 7 Bulukumba';
      workbook.created = new Date();

      const totalDaysInRange = Math.max(1, getDatesInRange(startDate, endDate).length);
      const lastRawRow = Math.max(2, journals.length + 1);
      const hasRawData = journals.length > 0;

      // Urutkan siswa dari total pengisian terbanyak ke terendah (peringkat)
      const rankedStudents = students
        .map((student) => {
          const sJournals = journals.filter((j) => j.student_id === student.id);
          const uniqueDays = new Set(sJournals.map((j) => j.journal_date)).size;
          return {
            student,
            totalCount: sJournals.length,
            uniqueDays,
          };
        })
        .sort(
          (a, b) =>
            b.totalCount - a.totalCount ||
            b.uniqueDays - a.uniqueDays ||
            a.student.full_name.localeCompare(b.student.full_name)
        );

      // =====================================================================
      // SHEET 1: Rekapitulasi Pengisian
      // =====================================================================
      const sheet1 = workbook.addWorksheet('Rekapitulasi Pengisian');

      sheet1.mergeCells('A1:F1');
      sheet1.getCell('A1').value = 'REKAPITULASI JUMLAH PENGISIAN JURNAL HARIAN';
      sheet1.getCell('A1').font = { bold: true, size: 14, color: { argb: 'FF065F46' } };

      sheet1.mergeCells('A2:F2');
      sheet1.getCell('A2').value = `Periode: ${formatIndonesianDate(startDate)} – ${formatIndonesianDate(
        endDate
      )} | Total Entri: ${journals.length} | Total Hari Pencatatan: ${totalDaysInRange} Hari`;
      sheet1.getCell('A2').font = { size: 10, italic: true, color: { argb: 'FF475569' } };

      // Bagian 1: Peringkat Pengisian Jurnal Per Siswa
      sheet1.getCell('A4').value =
        '1. PERINGKAT PENGISIAN JURNAL PER SISWA (TERBANYAK KE TERENDAH)';
      sheet1.getCell('A4').font = { bold: true, size: 11, color: { argb: 'FF0F172A' } };

      const header1 = sheet1.getRow(5);
      header1.values = [
        'Peringkat',
        'Nama Siswa',
        'Kelas',
        'Total Pengisian Jurnal',
        'Hari Unik Mengisi',
        'Persentase (%)',
      ];
      styleHeaderRow(header1, 'FF059669');

      const firstStudentRow = 6;
      const lastStudentRow =
        rankedStudents.length > 0 ? firstStudentRow + rankedStudents.length - 1 : firstStudentRow;
      const totalStudentRow = lastStudentRow + 1;

      if (rankedStudents.length === 0) {
        const emptyRow = sheet1.getRow(firstStudentRow);
        emptyRow.values = ['-', 'Belum ada data siswa', '-', 0, 0, 0];
        styleDataRow(emptyRow);
      } else {
        rankedStudents.forEach((item, idx) => {
          const rNum = firstStudentRow + idx;
          const row = sheet1.getRow(rNum);
          const pctResult = journals.length > 0 ? item.totalCount / journals.length : 0;

          row.getCell(1).value = idx + 1;
          row.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
          row.getCell(2).value = item.student.full_name;
          row.getCell(3).value = item.student.class_name;
          row.getCell(3).alignment = { horizontal: 'center', vertical: 'middle' };
          row.getCell(4).value = hasRawData
            ? {
                formula: `COUNTIF('Data Bersih'!$B$2:$B$${lastRawRow}, B${rNum})`,
                result: item.totalCount,
              }
            : 0;
          row.getCell(4).alignment = { horizontal: 'center', vertical: 'middle' };
          row.getCell(5).value = hasRawData
            ? {
                formula: `IF(D${rNum}=0, 0, SUMPRODUCT(('Data Bersih'!$B$2:$B$${lastRawRow}=B${rNum})/COUNTIFS('Data Bersih'!$A$2:$A$${lastRawRow}, 'Data Bersih'!$A$2:$A$${lastRawRow}, 'Data Bersih'!$B$2:$B$${lastRawRow}, 'Data Bersih'!$B$2:$B$${lastRawRow})))`,
                result: item.uniqueDays,
              }
            : 0;
          row.getCell(5).alignment = { horizontal: 'center', vertical: 'middle' };
          row.getCell(6).value = {
            formula: `IF($D$${totalStudentRow}=0, 0, D${rNum}/$D$${totalStudentRow})`,
            result: pctResult,
          };
          row.getCell(6).numFmt = '0.0%';
          row.getCell(6).alignment = { horizontal: 'right', vertical: 'middle' };
          styleDataRow(row);
        });
      }

      const totRow1 = sheet1.getRow(totalStudentRow);
      totRow1.getCell(1).value = '';
      totRow1.getCell(2).value = 'TOTAL KESELURUHAN';
      totRow1.getCell(3).value = '-';
      totRow1.getCell(3).alignment = { horizontal: 'center', vertical: 'middle' };
      totRow1.getCell(4).value = {
        formula: `SUM(D${firstStudentRow}:D${lastStudentRow})`,
        result: journals.length,
      };
      totRow1.getCell(4).alignment = { horizontal: 'center', vertical: 'middle' };
      totRow1.getCell(5).value = '-';
      totRow1.getCell(5).alignment = { horizontal: 'center', vertical: 'middle' };
      totRow1.getCell(6).value = {
        formula: `SUM(F${firstStudentRow}:F${lastStudentRow})`,
        result: journals.length > 0 ? 1 : 0,
      };
      totRow1.getCell(6).numFmt = '0.0%';
      totRow1.getCell(6).alignment = { horizontal: 'right', vertical: 'middle' };
      styleDataRow(totRow1, true);

      // Bagian 2: Rekapitulasi Pengisian Jurnal Per Kelas
      const sec2TitleRow = totalStudentRow + 3;
      sheet1.getCell(`A${sec2TitleRow}`).value =
        '2. REKAPITULASI PENGISIAN JURNAL PER KELAS';
      sheet1.getCell(`A${sec2TitleRow}`).font = {
        bold: true,
        size: 11,
        color: { argb: 'FF0F172A' },
      };

      const clsHeaderRowNum = sec2TitleRow + 1;
      const clsHeaderRow = sheet1.getRow(clsHeaderRowNum);
      clsHeaderRow.values = [
        'No',
        'Kelas',
        'Jumlah Siswa Aktif',
        'Total Pengisian Jurnal',
        'Rata-rata per Siswa',
        'Persentase Kontribusi (%)',
      ];
      styleHeaderRow(clsHeaderRow, 'FF0F766E');

      const classStats = [...new Set(students.map((s) => s.class_name))]
        .map((cls) => {
          const clsStudents = students.filter((s) => s.class_name === cls);
          const ids = new Set(clsStudents.map((s) => s.id));
          const clsJournals = journals.filter((j) => ids.has(j.student_id));
          return {
            cls,
            studentCount: clsStudents.length,
            journalCount: clsJournals.length,
          };
        })
        .sort((a, b) => b.journalCount - a.journalCount || a.cls.localeCompare(b.cls));

      const firstClsRow = clsHeaderRowNum + 1;
      const lastClsRow =
        classStats.length > 0 ? firstClsRow + classStats.length - 1 : firstClsRow;
      const totalClsRowNum = lastClsRow + 1;

      if (classStats.length === 0) {
        const emptyCls = sheet1.getRow(firstClsRow);
        emptyCls.values = ['-', '-', 0, 0, 0, 0];
        styleDataRow(emptyCls);
      } else {
        classStats.forEach((c, idx) => {
          const rNum = firstClsRow + idx;
          const r = sheet1.getRow(rNum);
          const avgResult = c.studentCount > 0 ? c.journalCount / c.studentCount : 0;
          const pctResult = journals.length > 0 ? c.journalCount / journals.length : 0;

          r.getCell(1).value = idx + 1;
          r.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
          r.getCell(2).value = c.cls;
          r.getCell(2).alignment = { horizontal: 'center', vertical: 'middle' };
          r.getCell(3).value = {
            formula: `COUNTIF($C$${firstStudentRow}:$C$${lastStudentRow}, B${rNum})`,
            result: c.studentCount,
          };
          r.getCell(3).alignment = { horizontal: 'center', vertical: 'middle' };
          r.getCell(4).value = {
            formula: `SUMIF($C$${firstStudentRow}:$C$${lastStudentRow}, B${rNum}, $D$${firstStudentRow}:$D$${lastStudentRow})`,
            result: c.journalCount,
          };
          r.getCell(4).alignment = { horizontal: 'center', vertical: 'middle' };
          r.getCell(5).value = {
            formula: `IF(C${rNum}=0, 0, D${rNum}/C${rNum})`,
            result: avgResult,
          };
          r.getCell(5).numFmt = '0.0';
          r.getCell(5).alignment = { horizontal: 'right', vertical: 'middle' };
          r.getCell(6).value = {
            formula: `IF($D$${totalClsRowNum}=0, 0, D${rNum}/$D$${totalClsRowNum})`,
            result: pctResult,
          };
          r.getCell(6).numFmt = '0.0%';
          r.getCell(6).alignment = { horizontal: 'right', vertical: 'middle' };
          styleDataRow(r);
        });
      }

      const totClsRow = sheet1.getRow(totalClsRowNum);
      totClsRow.getCell(1).value = '';
      totClsRow.getCell(2).value = 'TOTAL';
      totClsRow.getCell(2).alignment = { horizontal: 'center', vertical: 'middle' };
      totClsRow.getCell(3).value = {
        formula: `SUM(C${firstClsRow}:C${lastClsRow})`,
        result: students.length,
      };
      totClsRow.getCell(3).alignment = { horizontal: 'center', vertical: 'middle' };
      totClsRow.getCell(4).value = {
        formula: `SUM(D${firstClsRow}:D${lastClsRow})`,
        result: journals.length,
      };
      totClsRow.getCell(4).alignment = { horizontal: 'center', vertical: 'middle' };
      totClsRow.getCell(5).value = {
        formula: `IF(C${totalClsRowNum}=0, 0, D${totalClsRowNum}/C${totalClsRowNum})`,
        result: students.length > 0 ? journals.length / students.length : 0,
      };
      totClsRow.getCell(5).numFmt = '0.0';
      totClsRow.getCell(5).alignment = { horizontal: 'right', vertical: 'middle' };
      totClsRow.getCell(6).value = {
        formula: `SUM(F${firstClsRow}:F${lastClsRow})`,
        result: journals.length > 0 ? 1 : 0,
      };
      totClsRow.getCell(6).numFmt = '0.0%';
      totClsRow.getCell(6).alignment = { horizontal: 'right', vertical: 'middle' };
      styleDataRow(totClsRow, true);

      sheet1.columns = [
        { width: 12 },
        { width: 32 },
        { width: 20 },
        { width: 24 },
        { width: 20 },
        { width: 26 },
      ];

      // Sisipkan Grafik di bawah Rekapitulasi Per Kelas
      let imageRow = totalClsRowNum + 3;
      const chartEntries = Object.values(chartRefs?.current || {}).filter(Boolean);
      for (const entry of chartEntries) {
        const canvas = entry.instance?.canvas;
        if (!canvas) continue;
        const base64 = canvas.toDataURL('image/png');
        const imageId = workbook.addImage({ base64, extension: 'png' });

        sheet1.getCell(`A${imageRow}`).value = entry.title;
        sheet1.getCell(`A${imageRow}`).font = { bold: true, size: 10 };
        sheet1.addImage(imageId, {
          tl: { col: 0, row: imageRow },
          ext: { width: 480, height: 240 },
        });
        imageRow += 15;
      }

      // =====================================================================
      // SHEET 2: Data Bersih
      // =====================================================================
      const sheet2 = workbook.addWorksheet('Data Bersih');
      const rawHeaders = [
        'tanggal',
        'nama',
        'kelas',
        ...questions.map((q) => q.title),
      ];

      const headerRow2 = sheet2.getRow(1);
      headerRow2.values = rawHeaders;
      styleHeaderRow(headerRow2, 'FF059669');

      journals.forEach((j, idx) => {
        const r = sheet2.getRow(idx + 2);
        r.values = [
          formatIndonesianDate(j.journal_date),
          j.student?.full_name || '-',
          j.student?.class_name || '-',
          ...questions.map((q) => formatAnswerDisplay(j, q)),
        ];
        styleDataRow(r);
      });

      sheet2.columns = [
        { width: 24 },
        { width: 28 },
        { width: 10 },
        ...questions.map(() => ({ width: 30 })),
      ];

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const classLabel = selectedClass === 'ALL' ? 'Semua_Kelas' : `Kelas_${selectedClass}`;
      saveAs(blob, `Rekapitulasi_Jurnal_Harian_${classLabel}_${startDate}_sd_${endDate}.xlsx`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={exporting}
      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
    >
      {exporting ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      <span>Download Laporan Excel (.xlsx)</span>
    </button>
  );
}
