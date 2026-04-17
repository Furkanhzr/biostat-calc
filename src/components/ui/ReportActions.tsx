import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { buildReportPayload } from '../../lib/reporting/buildReportPayload';
import type { ReportBuilderConfig } from '../../lib/reporting/buildReportPayload';
import { chartToImage } from '../../lib/reporting/utils/chartToImage';
import { ReportDialog } from './ReportDialog';
import type { ReportPayload } from '../../lib/reporting/types';
import { FileText, Loader2 } from 'lucide-react';

interface ReportActionsProps {
  configBuilder: (locale: 'tr' | 'en') => ReportBuilderConfig | null;
  chartElementId?: string;
  renderChart?: (tLocal: any, isCaptureMode?: boolean) => React.ReactNode;
}

export const ReportActions: React.FC<ReportActionsProps> = ({ configBuilder, chartElementId, renderChart }) => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [payload, setPayload] = useState<ReportPayload | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // reportLocale is intentionally decoupled from the global i18n language.
  // Changing report language must NEVER affect the global app locale.
  const [reportLocale, setReportLocale] = useState<'tr' | 'en'>(() =>
    (i18n.language === 'en' ? 'en' : 'tr')
  );

  const [snapshotState, setSnapshotState] = useState<{
    lang: 'tr' | 'en';
    resolve: (val: string | undefined) => void;
  } | null>(null);

  React.useEffect(() => {
    if (snapshotState) {
      // Allow React to commit the DOM, Recharts needs a tiny bit of time
      // to calculate text bounding boxes and layout ResponsiveContainers.
      const timer = setTimeout(async () => {
        let base64;
        try {
          base64 = await chartToImage('report-capture-container-inner');
        } catch (e) {
          console.error('Snapshot error', e);
        }
        snapshotState.resolve(base64);
        setSnapshotState(null);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [snapshotState]);


  const handleGenerate = async (targetLang?: 'tr' | 'en') => {
    setIsLoading(true);
    try {
      // When the user clicks the FAB without an explicit target language, always
      // initialise the report locale from the *current* app locale so the modal
      // opens in the same language the user is currently viewing the app in.
      // When the user changes the language from within the modal (targetLang set),
      // use that explicit choice — NEVER mutate i18n.changeLanguage.
      const appLang: 'tr' | 'en' = i18n.language === 'en' ? 'en' : 'tr';
      const langToUse: 'tr' | 'en' = targetLang ?? appLang;
      if (langToUse !== reportLocale) {
        setReportLocale(langToUse);
      }

      const config = configBuilder(langToUse);
      if (!config) return;

      config.language = langToUse;

      config.language = langToUse;

      let imageBase64: string | undefined;

      if (renderChart) {
        // Feature Fix: Native Chart Isolation
        // Instead of string-replacing SVG (which breaks Recharts' layout),
        // we natively mount the React component in a hidden offline portal
        // using the target locale. Recharts perfectly computes widths/margins.
        imageBase64 = await new Promise<string | undefined>((resolve) => {
          setSnapshotState({ lang: langToUse, resolve });
        });
      } else if (chartElementId) {
        // Legacy fallback
        try {
          imageBase64 = await chartToImage(chartElementId);
        } catch (e) {
          console.error('Failed capturing snapshot', e);
        }
      }

      if (imageBase64) {
        config.chartImageBase64 = imageBase64;
      }

      const builtPayload = buildReportPayload(config);
      setPayload(builtPayload);
      setIsOpen(true);
    } catch (e) {
      console.error('Failed to generate report payload', e);
    } finally {
      setIsLoading(false);
    }
  };

  // Prevent perceived background flicker: Do NOT change the label text while loading.
  // A spinning icon is sufficient context.
  const fabLabel = t('reporting.generateReport');

  const fab = (
    <>
      {snapshotState && renderChart && (
        <div
          id="report-capture-container-outer"
          style={{
            position: 'absolute',
            top: '-9999px',
            left: '-9999px',
            opacity: 0,
            pointerEvents: 'none',
          }}
          aria-hidden="true"
        >
          <div id="report-capture-container-inner" style={{ width: '800px', height: '400px', backgroundColor: '#ffffff' }}>
            {/* Provide the target locale and isCaptureMode=true purely to this isolated tree */}
            {renderChart(i18n.getFixedT(snapshotState.lang), true)}
          </div>
        </div>
      )}

      {/* ── Floating Action Button ───────────────────────────────────────────── */}
      <button
        onClick={() => handleGenerate()}
        disabled={isLoading}
        aria-label={fabLabel}
        title={fabLabel}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '14px 22px',
          backgroundColor: 'var(--color-primary, #003366)',
          color: '#fff',
          borderRadius: '50px',
          border: 'none',
          boxShadow: '0 6px 20px rgba(0, 51, 102, 0.4)',
          cursor: isLoading ? 'not-allowed' : 'pointer',
          opacity: isLoading ? 0.75 : 1,
          fontWeight: 600,
          fontSize: '0.925rem',
          transition: 'background-color 0.2s, box-shadow 0.2s, opacity 0.2s',
          whiteSpace: 'nowrap',
          userSelect: 'none',
        }}
        onMouseOver={(e) => {
          if (!isLoading) {
            e.currentTarget.style.backgroundColor = 'var(--color-primary-light, #1A5276)';
            e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 51, 102, 0.5)';
          }
        }}
        onMouseOut={(e) => {
          if (!isLoading) {
            e.currentTarget.style.backgroundColor = 'var(--color-primary, #003366)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 51, 102, 0.4)';
          }
        }}
      >
        {isLoading
          ? <Loader2 size={20} style={{ animation: 'report-fab-spin 1s linear infinite', flexShrink: 0 }} />
          : <FileText size={20} style={{ flexShrink: 0 }} />
        }
        {/* Label is hidden on very small screens to keep the FAB compact */}
        <span className="report-fab-label">{fabLabel}</span>
      </button>

      {/* ── Scoped styles for the FAB ─────────────────────────────────────────── */}
      <style>{`
        @keyframes report-fab-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @media (max-width: 480px) {
          .report-fab-label { display: none; }
        }
      `}</style>

      <ReportDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        basePayload={payload}
        reportLocale={reportLocale}
        onLanguageChange={(lang) => handleGenerate(lang)}
        renderChart={renderChart}
      />
    </>
  );

  // Render via portal so the FAB sits at the document root — prevents any
  // ancestor overflow:hidden or transform from clipping/breaking fixed positioning.
  return createPortal(fab, document.body);
};