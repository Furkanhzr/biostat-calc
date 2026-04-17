import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SimulationResult, SimulationConfig } from '../types/simulation';
import { useColumnResize } from '../hooks/useColumnResize';
import { exportToCsv } from '../utils/exportCsv';
import { exportToXlsx } from '../utils/exportXlsx';
import { Download, ChevronDown, ChevronUp, FileSpreadsheet, Key, CheckCircle } from 'lucide-react';
import { CustomSelect } from './CustomSelect';

type ExportFormat = 'csv' | 'xlsx';

interface DatasetPreviewTableProps {
  result: SimulationResult | null;
  config: SimulationConfig;
}

export const DatasetPreviewTable: React.FC<DatasetPreviewTableProps> = ({ result, config }) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(true);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('xlsx');

  const headers = result?.headers || [];
  const initialWidths = headers.reduce((acc, h) => ({ ...acc, [h]: 130 }), {});
  const { columnWidths, startResize } = useColumnResize(initialWidths);

  if (!result || !result.data || result.data.length === 0) {
    return null;
  }

  const PREVIEW_LIMIT = 100;
  const isClipped = result.data.length > PREVIEW_LIMIT;
  const previewData = isClipped ? result.data.slice(0, PREVIEW_LIMIT) : result.data;

  const handleExport = async () => {
    if (exportFormat === 'csv') {
      exportToCsv(result.headers, result.data, 'simulation_data.csv');
    } else if (exportFormat === 'xlsx') {
      await exportToXlsx(result.headers, result.data, 'simulation_data.xlsx');
    }
  };

  return (
    <section className="sim-section">
      <header className="sim-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h2 className="sim-section-title">{t('simulation.step3')}</h2>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            className="sim-btn-secondary"
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? "Daralt" : "Genişlet"}
            style={{ padding: '8px 12px' }}
          >
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'stretch' }}>
            <CustomSelect
              value={exportFormat}
              onChange={(val) => setExportFormat(val as ExportFormat)}
              disabled={!result.data || result.data.length === 0}
              options={[
                { value: 'xlsx', label: 'Excel (XLSX)' },
                { value: 'csv', label: 'CSV' }
              ]}
              style={{ width: '150px' }}
            />

            <button
              className="sim-btn-primary"
              style={{ padding: '0 20px', fontSize: '1rem', width: 'auto', whiteSpace: 'nowrap' }}
              onClick={handleExport}
              disabled={!result.data || result.data.length === 0}
              title={!result.data?.length ? "İndirilecek veri yok" : t('simulation.preview.exportBtn') || "Dışa Aktar"}
            >
              <Download size={18} />
              {t('simulation.preview.exportBtn') || "İndir"}
            </button>
          </div>
        </div>
      </header>

      {isExpanded && (
        <div className="sim-section-body">
          {/* Summary Panel */}
          <div className="sim-summary">
            <div className="sim-summary-title">
              <CheckCircle size={20} />
              {t('simulation.summary.successMessage')}
            </div>

            <div className="sim-summary-grid">
              <div className="sim-stat">
                <span className="sim-stat-label">{t('simulation.summary.totalRows')}</span>
                <span className="sim-stat-value" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FileSpreadsheet size={16} className="text-muted" />
                  {result.data.length.toLocaleString('tr-TR')}
                </span>
              </div>
              <div className="sim-stat">
                <span className="sim-stat-label">{t('simulation.summary.totalCols')}</span>
                <span className="sim-stat-value" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Key size={16} className="text-muted" />
                  {result.headers.length}
                </span>
              </div>
              <div className="sim-stat">
                <span className="sim-stat-label">{t('simulation.summary.modeUsed')}</span>
                <span className="sim-stat-value">
                  {config.mode === 'global'
                    ? t('simulation.summary.modeGlobalDesc')
                    : t('simulation.summary.modeIndividualDesc')}
                </span>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'end' }}>
            <h3 style={{ margin: 0, fontSize: '1.125rem', color: 'var(--color-primary)' }}>
              {t('simulation.preview.title')}
            </h3>
            <span className="text-muted" style={{ fontSize: '0.875rem' }}>
              {t('simulation.preview.showing', { count: previewData.length, total: result.data.length })}
            </span>
          </div>

          <div className="sim-table-preview-container">
            <table className="sim-table-resizable">
              <thead>
                <tr>
                  <th style={{ width: '60px', textAlign: 'center', minWidth: '60px' }}>#</th>
                  {result.headers.map((h, i) => (
                    <th key={i} style={{ width: columnWidths[h] || 130, minWidth: columnWidths[h] || 130, textAlign: 'center' }}>
                      <span className="sim-cell-content" title={h}>{h}</span>
                      <div
                        className="sim-col-resizer"
                        onMouseDown={(e) => startResize(e, h)}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewData.map((row, rIdx) => (
                  <tr key={rIdx}>
                    <td style={{ textAlign: 'center', color: 'var(--color-text-muted)', backgroundColor: 'var(--color-bg-hover)' }}>
                      <strong>{rIdx + 1}</strong>
                    </td>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        style={{
                          fontVariantNumeric: 'tabular-nums',
                          textAlign: 'center'
                        }}
                      >
                        <span className="sim-cell-content" title={String(cell)}>
                          {typeof cell === 'number' ? Number.isInteger(cell) ? cell : cell.toFixed(4) : cell}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {isClipped && (
            <div style={{
              textAlign: 'center',
              padding: '12px',
              backgroundColor: 'var(--color-bg-hover)',
              color: 'var(--color-text-muted)',
              fontSize: '0.875rem',
              fontStyle: 'italic',
              borderBottomLeftRadius: '8px',
              borderBottomRightRadius: '8px',
              border: '1px solid var(--color-border)',
              borderTop: 'none'
            }}>
              {t('simulation.preview.clipped', { limit: PREVIEW_LIMIT })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
