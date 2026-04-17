import ExcelJS from 'exceljs';
import type { Dataset } from '../types/simulation';

/**
 * Exports a given dataset to an XLSX file and triggers automatic download in browser.
 * Uses exceljs instead of xlsx (SheetJS) to avoid security vulnerabilities.
 *
 * @param headers Array of column names
 * @param data Array of arrays representing rows
 * @param filename Default filename to save as (e.g. simulation_data.xlsx)
 * @returns boolean indicating success
 */
export const exportToXlsx = async (headers: string[], data: Dataset, filename = 'simulation_data.xlsx'): Promise<boolean> => {
  if (!headers || !data || data.length === 0) return false;

  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('simulation_data');

    // Add headers and center align them
    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell((cell) => {
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.font = { bold: true };
    });

    // Add data rows
    data.forEach(row => {
      const addedRow = worksheet.addRow(row);
      addedRow.eachCell((cell) => {
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      });
    });

    // Write file to memory buffer
    const buffer = await workbook.xlsx.writeBuffer();

    // Trigger download
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);

    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.setAttribute('download', filename);
    downloadLink.style.display = 'none';

    document.body.appendChild(downloadLink);
    downloadLink.click();

    // Cleanup
    document.body.removeChild(downloadLink);
    setTimeout(() => URL.revokeObjectURL(url), 100);

    return true;
  } catch (error) {
    console.error("XLSX Export Error:", error);
    return false;
  }
};
