import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { ReportPayload } from '../../lib/reporting/types';
import type { NarrativeTone } from '../../lib/ai/types';
import { ReportPreviewSummary } from './ReportPreviewSummary';
import { exportToDocx } from '../../lib/reporting/exporters/docx';
import { enhanceReportWithAi } from '../../lib/ai/services/generateReportNarrative';
import { CustomSelect } from '../../modules/data-simulation/components/CustomSelect';
import '../../modules/data-simulation/data-simulation.css';
import { X, FileText, FileDown, Sparkles, Loader2 } from 'lucide-react';

interface ReportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  basePayload: ReportPayload | null;
  /** The locale that governs all modal UI text and exports — decoupled from global i18n. */
  reportLocale: 'tr' | 'en';
  onLanguageChange: (lang: 'tr' | 'en') => void;
  renderChart?: (tLocal: any, isCaptureMode?: boolean) => React.ReactNode;
}

export const ReportDialog: React.FC<ReportDialogProps> = ({ isOpen, onClose, basePayload, reportLocale, onLanguageChange, renderChart }) => {
  // i18n.getFixedT returns a translation function pinned to `reportLocale` WITHOUT
  // mutating the global i18n language. Every label in this modal — headers, buttons,
  // section titles, export labels — uses this locale-fixed `t`.
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(reportLocale);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [includeAi, setIncludeAi] = useState(false);
  const [tone, setTone] = useState<NarrativeTone>('academic');
  const [activePayload, setActivePayload] = useState<ReportPayload | null>(null);

  // Reset transient loading states when the dialog closes so the next open
  // never inherits a stale "generating / exporting" spinner.
  useEffect(() => {
    if (!isOpen) {
      setIsGeneratingAi(false);
      setIsExportingDocx(false);
    }
  }, [isOpen]);

  // Sync activePayload whenever the base data, AI toggle, or tone changes.
  // Key points:
  //  1. setActivePayload(basePayload) runs synchronously first — prevents blank
  //     screen during the async AI call and acts as a safe fallback if AI fails.
  //  2. The `cancelled` flag ensures only the latest effect's result is applied,
  //     eliminating the race condition when basePayload changes rapidly
  //     (e.g. language switch while AI is in progress).
  useEffect(() => {
    if (!basePayload) return;

    // Immediate synchronous fallback: renders deterministic content right away.
    setActivePayload(basePayload);

    if (!includeAi) {
      setIsGeneratingAi(false);
      return;
    }

    let cancelled = false;
    setIsGeneratingAi(true);

    enhanceReportWithAi(basePayload, tone)
      .then(enhanced => {
        if (!cancelled) setActivePayload(enhanced);
      })
      .catch(e => {
        console.error('AI error', e);
        // activePayload is already set to basePayload above — no blank screen.
      })
      .finally(() => {
        if (!cancelled) setIsGeneratingAi(false);
      });

    return () => {
      // Mark the in-flight call as stale; its result will be discarded.
      cancelled = true;
    };
  }, [basePayload, includeAi, tone]);

  // Guard: only requires isOpen + basePayload. activePayload is always either
  // set synchronously (non-AI) or falls back to basePayload during AI loading,
  // so the `!activePayload` check is no longer needed here.
  if (!isOpen || !basePayload) return null;

  const displayPayload = activePayload ?? basePayload;

  // Bridge: i18next TFunction has complex overloads; exporters expect a simple (key, fallback?) => string
  const tStr = (key: string, fallback?: string): string =>
    t(key, { defaultValue: fallback ?? '' }) as string;

  const handleExportDocx = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      setIsExportingDocx(true);
      await exportToDocx(displayPayload, tStr);
    } catch (err) {
      console.error(err);
    } finally {
      setIsExportingDocx(false);
    }
  };


  // Minimalist internal styling since Tailwind is not available
  const styles = {
    overlay: {
      position: 'fixed' as const, top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(2px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 999999, padding: '24px'
    },
    modal: {
      backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
      width: '100%', maxWidth: '1000px', maxHeight: 'calc(100vh - 48px)',
      display: 'flex', flexDirection: 'column' as const, overflow: 'hidden'
    },
    header: {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '16px 20px', borderBottom: '1px solid #e5e7eb', backgroundColor: '#fff', flexShrink: 0
    },
    title: {
      display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#1f2937'
    },
    closeBtn: {
      background: 'none', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '50%', color: '#6b7280'
    },
    footer: {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '16px 20px', borderTop: '1px solid #e5e7eb', backgroundColor: '#fff',
      flexWrap: 'wrap' as const, gap: '16px', flexShrink: 0
    },
    btn: {
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
      padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer',
      fontWeight: 500, transition: 'all 0.2s', fontSize: '0.95rem'
    },
    btnDocx: {
      backgroundColor: 'var(--color-primary, #003366)', color: '#fff', opacity: (isExportingDocx || isGeneratingAi) ? 0.5 : 1
    },
    select: {
      width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db',
      backgroundColor: '#fff', fontSize: '0.875rem', marginTop: '6px'
    },
    label: {
      fontSize: '0.875rem', fontWeight: 500, color: '#374151', display: 'block'
    },
    checkboxWrapper: {
      display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #f3f4f6'
    }
  };

  const modalContent = (
    <div style={styles.overlay}>
      <div style={styles.modal}>

        {/* Header */}
        <div style={styles.header}>
          <h2 style={styles.title}>
            <FileText size={20} color="var(--color-primary)" />
            {t('reporting.reportPreview')}
          </h2>
          <button type="button" style={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="report-dialog-body">
          {/* Sidebar */}
          <div className="report-dialog-sidebar">
            <div>
              <h3 style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '16px' }}>
                {t('reporting.options.title', 'REPORT OPTIONS')}
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Language Select */}
                <div>
                  <label style={styles.label}>{t('reporting.languageLabel')}</label>
                  <CustomSelect
                    value={reportLocale}
                    onChange={(val) => onLanguageChange(val as 'tr'|'en')}
                    options={[
                      { value: 'tr', label: t('reporting.languageTr') as string },
                      { value: 'en', label: t('reporting.languageEn') as string }
                    ]}
                    style={{ marginTop: '6px' }}
                    className="report-dialog-select"
                  />
                </div>

                {/* AI Toggle — custom-styled, native input for a11y */}
                <label style={styles.checkboxWrapper}>
                  <span className="report-dialog-ai-checkbox-wrap">
                    <input
                      type="checkbox"
                      className="report-dialog-ai-checkbox-input"
                      checked={includeAi}
                      onChange={(e) => setIncludeAi(e.target.checked)}
                    />
                    <span className="report-dialog-ai-checkbox-face" aria-hidden="true" />
                  </span>
                  <div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1f2937', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Sparkles size={16} color="var(--color-secondary)" />
                      {t('reporting.options.includeAi', 'Include AI Analysis')}
                    </span>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '4px', lineHeight: 1.5 }}>
                      {t('reporting.options.aiDesc', 'Interpret the results professionally using artificial intelligence.')}
                    </p>
                  </div>
                </label>

                {/* AI Tone Select */}
                {includeAi && (
                  <div style={{ marginTop: '4px', animation: 'fadeIn 0.3s ease' }}>
                    <label style={styles.label}>{t('reporting.options.aiTone', 'Narrative Tone')}</label>
                    <CustomSelect
                      value={tone} 
                      onChange={(val) => setTone(val as NarrativeTone)}
                      options={[
                        { value: 'academic', label: t('ai.tones.academic') as string },
                        { value: 'concise', label: t('ai.tones.concise') as string },
                        { value: 'student_friendly', label: t('ai.tones.student_friendly') as string },
                        { value: 'clinical_cautious', label: t('ai.tones.clinical_cautious') as string }
                      ]}
                      disabled={isGeneratingAi}
                      style={{ marginTop: '6px' }}
                      className="report-dialog-select ai-tone-select"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content - Preview */}
          <div className="report-dialog-content">
            {isGeneratingAi && (
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(2px)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                zIndex: 10, borderRadius: '8px'
              }}>
                <Loader2 size={48} color="var(--color-primary)" style={{ animation: 'spin 1s linear infinite', marginBottom: '16px' }} />
                <p style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-primary)', textAlign: 'center' }}>
                  {t('reporting.generatingAi', 'Generating AI analysis...')}
                </p>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '8px', maxWidth: '250px', textAlign: 'center' }}>
                  {t('reporting.generatingAiDesc', 'This process may take a few seconds depending on the selected tone.')}
                </p>
              </div>
            )}

            <div style={{
              backgroundColor: '#fff', padding: '24px', borderRadius: '12px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)', border: '1px solid #f3f4f6',
              opacity: isGeneratingAi ? 0.4 : 1, pointerEvents: isGeneratingAi ? 'none' : 'auto',
              transition: 'all 0.3s ease'
            }}>
              <ReportPreviewSummary
                payload={displayPayload}
                renderChart={renderChart}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <div style={{ fontSize: '0.875rem', fontWeight: 500, color: '#6b7280' }}>
            {displayPayload.aiSections?.length || displayPayload.aiAnalysis ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--color-primary)', backgroundColor: 'var(--color-bg-hover)', padding: '4px 12px', borderRadius: '99px', border: '1px solid #dbeafe' }}>
                <Sparkles size={14} /> {t('reporting.aiEnhancedBadge', 'AI Enhanced Report')}
              </span>
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#6b7280', backgroundColor: '#f3f4f6', padding: '4px 12px', borderRadius: '99px', border: '1px solid #e5e7eb' }}>
                {t('reporting.deterministicBadge', 'Standard Report')}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleExportDocx}
              disabled={isExportingDocx || isGeneratingAi}
              style={{ ...styles.btn, ...styles.btnDocx }}
            >
              {isExportingDocx ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <FileDown size={16} />}
              {t('reporting.downloadDocx')}
            </button>
          </div>
        </div>

        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          .report-dialog-body {
            display: flex;
            flex: 1;
            overflow: hidden;
            background-color: #f9fafb;
            flex-direction: row;
          }
          
          .report-dialog-sidebar {
            width: 280px;
            flex-shrink: 0;
            border-right: 1px solid #e5e7eb;
            background-color: #fff;
            padding: 24px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 24px;
          }
          
          .report-dialog-content {
            flex: 1;
            padding: 24px;
            overflow-y: auto;
            position: relative;
          }
          
          @media (max-width: 768px) {
            .report-dialog-body {
              flex-direction: column;
              overflow-y: auto;
            }
            .report-dialog-sidebar {
              width: 100%;
              border-right: none;
              border-bottom: 1px solid #e5e7eb;
              overflow-y: visible;
              flex-shrink: 0;
            }
            .report-dialog-content {
              overflow-y: visible;
              padding: 16px;
            }
          }
          
          /* Match original native <select> (styles.select): padding 10px, 0.875rem, 8px radius */
          .report-dialog-select > .sim-custom-select-trigger {
            box-sizing: border-box;
            width: 100%;
            padding: 10px;
            border-radius: 8px;
            border: 1px solid #d1d5db;
            background-color: #fff;
            font-size: 0.875rem;
            line-height: 1.25;
            min-height: unset !important;
            height: auto;
            display: flex !important;
            align-items: center;
          }

          .report-dialog-select .sim-custom-select-option {
            padding: 10px;
            font-size: 0.875rem;
            line-height: 1.25;
            box-sizing: border-box;
          }

          .report-dialog-select.ai-tone-select > .sim-custom-select-trigger {
            background-color: var(--color-bg-hover, #f8fafc);
            border-color: var(--color-secondary);
          }

          /* AI toggle — themed custom checkbox (input overlaid for hit target + keyboard) */
          .report-dialog-ai-checkbox-wrap {
            position: relative;
            flex-shrink: 0;
            width: 20px;
            height: 20px;
            margin-top: 2px;
          }

          .report-dialog-ai-checkbox-input {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            margin: 0;
            opacity: 0;
            cursor: pointer;
            z-index: 2;
          }

          .report-dialog-ai-checkbox-face {
            position: absolute;
            inset: 0;
            display: block;
            border-radius: 5px;
            border: 2px solid var(--color-border);
            background: var(--color-bg-card);
            box-sizing: border-box;
            transition: border-color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
            pointer-events: none;
          }

          .report-dialog-ai-checkbox-wrap:hover .report-dialog-ai-checkbox-input:not(:checked) + .report-dialog-ai-checkbox-face {
            border-color: var(--color-primary-light);
          }

          .report-dialog-ai-checkbox-wrap:hover .report-dialog-ai-checkbox-input:checked + .report-dialog-ai-checkbox-face {
            background: var(--color-primary-light);
            border-color: var(--color-primary-light);
          }

          .report-dialog-ai-checkbox-input:checked + .report-dialog-ai-checkbox-face {
            background: var(--color-primary);
            border-color: var(--color-primary);
            box-shadow: 0 1px 3px rgba(0, 51, 102, 0.22);
          }

          .report-dialog-ai-checkbox-input:checked + .report-dialog-ai-checkbox-face::after {
            content: '';
            position: absolute;
            left: 6px;
            top: 2px;
            width: 5px;
            height: 10px;
            border: solid var(--color-text-inverse);
            border-width: 0 2px 2px 0;
            transform: rotate(45deg);
            box-sizing: border-box;
          }

          .report-dialog-ai-checkbox-input:focus-visible + .report-dialog-ai-checkbox-face {
            outline: 2px solid var(--color-border-focus);
            outline-offset: 2px;
          }

          .report-dialog-ai-checkbox-input:disabled {
            cursor: not-allowed;
          }

          .report-dialog-ai-checkbox-input:disabled + .report-dialog-ai-checkbox-face {
            opacity: 0.45;
            filter: grayscale(0.35);
          }
        `}</style>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};