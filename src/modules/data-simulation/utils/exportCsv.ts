import type { Dataset } from '../types/simulation';

/**
 * Escapes a cell value for standard CSV compatibility.
 * Safely encloses everything in double quotes and escapes existing quotes.
 */
const escapeCell = (val: any): string => {
  if (val === null || val === undefined) return '""';

  // Format numbers without surrounding quotes so Excel/CSV tools recognize them as numeric types.
  // Since we use the European ';' delimiter natively suitable for Turkish Excel versions, 
  // replacing the dot with a comma guarantees proper detection and consistent right-alignment.
  if (typeof val === 'number') {
    return Number.isInteger(val) ? val.toString() : val.toFixed(4).replace('.', ',');
  }

  // Enclose strings in quotes and escape existing quotes
  const strVal = String(val);
  const escaped = strVal.replace(/"/g, '""');
  return `"${escaped}"`;
};

/**
 * Exports a given dataset to a CSV file and triggers automatic download in browser.
 * Fixes single-column Excel issues using CRLF and Double Quotes.
 * 
 * @param headers Array of column names
 * @param data Array of arrays representing rows
 * @param filename Default filename to save as
 * @returns boolean indicating success
 */
export const exportToCsv = (headers: string[], data: Dataset, filename = 'simulation_data.csv'): boolean => {
  if (!headers || !data || data.length === 0) return false;

  // Use semicolon for European/Turkish Excel compatibility natively
  const delimiter = ';';
  const csvRows: string[] = [];

  // UTF-8 Byte Order Mark (BOM) helps Excel recognize UTF-8 characters correctly
  const BOM = '\uFEFF';

  // Sadece 1. satırdaki (header) yazıları Excel'de ortalanmış gibi göstermek için boşlukla destekliyoruz.
  const padHeader = (header: string): string => {
    const targetLength = 14; // Default Excel column looks centered with this length
    if (header.length >= targetLength) return escapeCell(header);
    const totalSpaces = targetLength - header.length;
    const leftPad = Math.floor(totalSpaces / 2) + 1; // Sola hafif fazla boşluk koyarak Excel'in sola dayatmasını dengeliyoruz
    const rightPad = Math.max(0, totalSpaces - leftPad);
    const padded = ' '.repeat(leftPad) + header + ' '.repeat(rightPad);
    return escapeCell(padded);
  };

  csvRows.push(headers.map(padHeader).join(delimiter));

  // Process rows
  for (const row of data) {
    csvRows.push(row.map(escapeCell).join(delimiter));
  }

  // CR+LF (\r\n) is crucial. Windows Excel fails to break rows properly without it sometimes.
  const csvString = BOM + csvRows.join('\r\n');
  const csvBlob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });

  const url = URL.createObjectURL(csvBlob);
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
};
