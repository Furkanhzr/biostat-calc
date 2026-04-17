import React from 'react';
import { useTranslation } from 'react-i18next';
import type { ReportPayload, AiReportSection } from '../../lib/reporting/types';
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

// ── Deterministic formula symbol legend ───────────────────────────────────────
// Keyed by canonical distribution name (lowercase, trimmed).
// Language-independent symbols; labels are provided in both TR and EN.

interface SymbolDef {
  symbol: string;
  tr: string;
  en: string;
}

const FORMULA_SYMBOLS: Record<string, SymbolDef[]> = {
  // ── Continuous
  'normal dağılım': normalSymbols(),
  'normal distribution': normalSymbols(),
  'üstel (exponential) dağılım': exponentialSymbols(),
  'exponential distribution': exponentialSymbols(),
  'sürekli tekdüze (uniform) dağılım': uniformSymbols(),
  'continuous uniform distribution': uniformSymbols(),
  'gamma dağılımı': gammaSymbols(),
  'gamma distribution': gammaSymbols(),
  'erlang dağılımı': erlangSymbols(),
  'erlang distribution': erlangSymbols(),
  'beta dağılımı': betaSymbols(),
  'beta distribution': betaSymbols(),
  'ki-kare dağılımı': chiSquareSymbols(),
  'chi-square distribution': chiSquareSymbols(),
  "student's t-dağılımı": tSymbols(),
  "student's t-distribution": tSymbols(),
  'f dağılımı': fSymbols(),
  'f distribution': fSymbols(),
  // ── Discrete
  'poisson dağılımı': poissonSymbols(),
  'poisson distribution': poissonSymbols(),
  'binom dağılımı': binomialSymbols(),
  'binomial distribution': binomialSymbols(),
  'bernoulli dağılımı': bernoulliSymbols(),
  'bernoulli distribution': bernoulliSymbols(),
  'geometrik dağılım': geometricSymbols(),
  'geometric distribution': geometricSymbols(),
  'hipergeometrik dağılım': hypergeometricSymbols(),
  'hypergeometric distribution': hypergeometricSymbols(),
  'negatif binom dağılımı': negativeBinomialSymbols(),
  'negative binomial distribution': negativeBinomialSymbols(),
  'multinomial (çok terimli) dağılım': multinomialSymbols(),
  'multinomial distribution': multinomialSymbols(),
  'ayrık düzgün dağılım': discreteUniformSymbols(),
  'discrete uniform distribution': discreteUniformSymbols(),
  'skellam dağılımı': skellamSymbols(),
  'skellam distribution': skellamSymbols(),
};

function normalSymbols(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişkenin alabileceği değer', en: 'Variable value' },
    { symbol: 'μ (mu)', tr: 'Ortalama (beklenen değer)', en: 'Mean (expected value)' },
    { symbol: 'σ (sigma)', tr: 'Standart sapma', en: 'Standard deviation' },
    { symbol: 'π', tr: '≈ 3.14159', en: '≈ 3.14159' },
    { symbol: 'e', tr: '≈ 2.71828 (Euler sayısı)', en: '≈ 2.71828 (Euler\'s number)' },
  ];
}
function poissonSymbols(): SymbolDef[] {
  return [
    { symbol: 'k', tr: 'Gözlenen olay sayısı', en: 'Number of occurrences' },
    { symbol: 'λ (lambda)', tr: 'Birim aralıktaki ortalama olay sayısı', en: 'Average rate of events per interval' },
    { symbol: 'e', tr: '≈ 2.71828 (Euler sayısı)', en: '≈ 2.71828 (Euler\'s number)' },
  ];
}
function binomialSymbols(): SymbolDef[] {
  return [
    { symbol: 'n', tr: 'Toplam deneme sayısı', en: 'Total number of trials' },
    { symbol: 'k', tr: 'Başarı sayısı', en: 'Number of successes' },
    { symbol: 'p', tr: 'Tek denemedeki başarı olasılığı', en: 'Probability of success in one trial' },
    { symbol: 'C(n,k)', tr: 'Binom katsayısı (kombinasyon)', en: 'Binomial coefficient (combination)' },
  ];
}
function bernoulliSymbols(): SymbolDef[] {
  return [
    { symbol: 'x', tr: '0 (başarısızlık) veya 1 (başarı)', en: '0 (failure) or 1 (success)' },
    { symbol: 'p', tr: 'Başarı olasılığı', en: 'Probability of success' },
  ];
}
function geometricSymbols(): SymbolDef[] {
  return [
    { symbol: 'k', tr: 'İlk başarının gerçekleştiği deneme sayısı', en: 'Trial number of the first success' },
    { symbol: 'p', tr: 'Her denemedeki başarı olasılığı', en: 'Probability of success on each trial' },
  ];
}
function exponentialSymbols(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Süre (x ≥ 0)', en: 'Time value (x ≥ 0)' },
    { symbol: 'λ (lambda)', tr: 'Oran parametresi (olayların ortalama hızı)', en: 'Rate parameter (average event rate)' },
    { symbol: 'e', tr: '≈ 2.71828 (Euler sayısı)', en: '≈ 2.71828 (Euler\'s number)' },
  ];
}
function uniformSymbols(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişkenin değeri', en: 'Variable value' },
    { symbol: 'a', tr: 'Alt sınır', en: 'Lower bound' },
    { symbol: 'b', tr: 'Üst sınır', en: 'Upper bound' },
  ];
}
function gammaSymbols(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişken (x > 0)', en: 'Variable (x > 0)' },
    { symbol: 'α (alpha)', tr: 'Şekil parametresi', en: 'Shape parameter' },
    { symbol: 'λ (lambda)', tr: 'Hız parametresi', en: 'Rate parameter' },
    { symbol: 'Γ(α)', tr: 'Gamma fonksiyonu', en: 'Gamma function' },
    { symbol: 'e', tr: '≈ 2.71828 (Euler sayısı)', en: '≈ 2.71828 (Euler\'s number)' },
  ];
}
function erlangSymbols(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Süre (x ≥ 0)', en: 'Time (x ≥ 0)' },
    { symbol: 'k', tr: 'Şekil parametresi (pozitif tam sayı)', en: 'Shape parameter (positive integer)' },
    { symbol: 'λ (lambda)', tr: 'Hız parametresi', en: 'Rate parameter' },
    { symbol: 'e', tr: '≈ 2.71828 (Euler sayısı)', en: '≈ 2.71828 (Euler\'s number)' },
  ];
}
function betaSymbols(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişken (0 < x < 1)', en: 'Variable (0 < x < 1)' },
    { symbol: 'α (alpha)', tr: 'Şekil parametresi 1', en: 'Shape parameter 1' },
    { symbol: 'β (beta)', tr: 'Şekil parametresi 2', en: 'Shape parameter 2' },
    { symbol: 'B(α,β)', tr: 'Beta fonksiyonu', en: 'Beta function' },
  ];
}
function chiSquareSymbols(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişken (x ≥ 0)', en: 'Variable (x ≥ 0)' },
    { symbol: 'k (df)', tr: 'Serbestlik derecesi', en: 'Degrees of freedom' },
    { symbol: 'Γ(k/2)', tr: 'Gamma fonksiyonu', en: 'Gamma function' },
    { symbol: 'e', tr: '≈ 2.71828 (Euler sayısı)', en: '≈ 2.71828 (Euler\'s number)' },
  ];
}
function tSymbols(): SymbolDef[] {
  return [
    { symbol: 't', tr: 'Test istatistiği değeri', en: 'Test statistic value' },
    { symbol: 'ν (df)', tr: 'Serbestlik derecesi', en: 'Degrees of freedom' },
    { symbol: 'Γ(·)', tr: 'Gamma fonksiyonu', en: 'Gamma function' },
    { symbol: 'π', tr: '≈ 3.14159', en: '≈ 3.14159' },
  ];
}
function fSymbols(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişken (x ≥ 0)', en: 'Variable (x ≥ 0)' },
    { symbol: 'd₁', tr: 'Pay serbestlik derecesi', en: 'Numerator degrees of freedom' },
    { symbol: 'd₂', tr: 'Payda serbestlik derecesi', en: 'Denominator degrees of freedom' },
    { symbol: 'B(·,·)', tr: 'Beta fonksiyonu', en: 'Beta function' },
  ];
}
function hypergeometricSymbols(): SymbolDef[] {
  return [
    { symbol: 'N', tr: 'Toplam popülasyon büyüklüğü', en: 'Total population size' },
    { symbol: 'K', tr: 'Popülasyondaki başarı sayısı', en: 'Number of successes in population' },
    { symbol: 'n', tr: 'Örneklem büyüklüğü', en: 'Sample size' },
    { symbol: 'k', tr: 'Örneklemdeki başarı sayısı', en: 'Number of successes in sample' },
    { symbol: 'C(·,·)', tr: 'Kombinasyon (binom katsayısı)', en: 'Combination (binomial coefficient)' },
  ];
}
function negativeBinomialSymbols(): SymbolDef[] {
  return [
    { symbol: 'r', tr: 'Hedef başarı sayısı', en: 'Target number of successes' },
    { symbol: 'k', tr: 'Başarısızlık sayısı', en: 'Number of failures' },
    { symbol: 'p', tr: 'Başarı olasılığı', en: 'Probability of success' },
  ];
}
function multinomialSymbols(): SymbolDef[] {
  return [
    { symbol: 'n', tr: 'Toplam deneme sayısı', en: 'Total number of trials' },
    { symbol: 'kᵢ', tr: 'i. kategorideki gözlem sayısı', en: 'Count in category i' },
    { symbol: 'pᵢ', tr: 'i. kategorinin olasılığı', en: 'Probability of category i' },
  ];
}
function discreteUniformSymbols(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişkenin değeri', en: 'Variable value' },
    { symbol: 'a', tr: 'Alt sınır (minimum tam sayı)', en: 'Lower bound (minimum integer)' },
    { symbol: 'b', tr: 'Üst sınır (maksimum tam sayı)', en: 'Upper bound (maximum integer)' },
  ];
}
function skellamSymbols(): SymbolDef[] {
  return [
    { symbol: 'k', tr: 'İki Poisson değişkeninin farkı', en: 'Difference of two Poisson variables' },
    { symbol: 'μ₁', tr: 'Birinci Poisson dağılımının ortalaması', en: 'Mean of first Poisson distribution' },
    { symbol: 'μ₂', tr: 'İkinci Poisson dağılımının ortalaması', en: 'Mean of second Poisson distribution' },
    { symbol: 'Iₖ(·)', tr: 'Değiştirilmiş Bessel fonksiyonu (birinci tür)', en: 'Modified Bessel function (first kind)' },
  ];
}

/** Lookup symbol legend for a given distribution name. Case+space insensitive. */
function getSymbols(distributionName: string): SymbolDef[] {
  const key = distributionName.toLowerCase().trim();
  return FORMULA_SYMBOLS[key] ?? [];
}

// ── ErrorBoundary for KaTeX render failures ──────────────────────────────────
interface EBState { hasError: boolean }
class KatexErrorBoundary extends React.Component<{ latex: string; children: React.ReactNode }, EBState> {
  constructor(props: { latex: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          fontFamily: '"Courier New", monospace', fontSize: '0.85rem', color: '#1e3a5f',
          backgroundColor: '#f0f7ff', padding: '10px 14px', borderRadius: '4px',
          overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all',
        }}>
          {this.props.latex}
        </div>
      );
    }
    return this.props.children;
  }
}

// ── Formula block with symbol legend ─────────────────────────────────────────
interface FormulaBlockProps {
  latex: string;
  distributionName: string;
  language: 'tr' | 'en';
}

const FormulaBlock: React.FC<FormulaBlockProps> = ({ latex, distributionName, language }) => {
  const symbols = getSymbols(distributionName);
  const isTr = language === 'tr';

  return (
    <div style={{
      backgroundColor: '#f8fafc', border: '1px solid #e2e8f0',
      borderLeft: '3px solid #3b82f6', borderRadius: '6px',
      padding: '14px 16px', margin: '10px 0',
    }}>
      {/* LaTeX rendered formula.
          key={latex} is critical: it forces the error boundary to remount whenever
          the formula string changes (e.g. after a language switch that produces a new
          AI response). Without it, a hasError=true state from a previous formula would
          persist and display the error fallback even for a perfectly valid new formula. */}
      <div style={{ overflowX: 'auto' }}>
        <KatexErrorBoundary key={latex} latex={latex}>
          <BlockMath math={latex} />
        </KatexErrorBoundary>
      </div>

      {/* Symbol legend */}
      {symbols.length > 0 && (
        <div style={{
          marginTop: '10px', paddingTop: '10px',
          borderTop: '1px dashed #cbd5e1',
        }}>
          <p style={{
            fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8',
            textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 6px 0',
          }}>
            {isTr ? 'Sembol Açıklamaları' : 'Symbol Legend'}
          </p>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '4px 20px' }}>
            {symbols.map((s) => (
              <li key={s.symbol} style={{ fontSize: '0.8rem', color: '#475569', whiteSpace: 'nowrap' }}>
                <span style={{ fontWeight: 700, color: '#1d4ed8', fontFamily: '"Courier New", monospace' }}>
                  {s.symbol}
                </span>
                {': '}
                {isTr ? s.tr : s.en}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

// ── One AI section block ──────────────────────────────────────────────────────
interface AiSectionProps {
  section: AiReportSection;
  index: number;
  distributionName: string;
  language: 'tr' | 'en';
}

const AiSectionBlock: React.FC<AiSectionProps> = ({ section, index, distributionName, language }) => {
  const accentColors = ['#1d4ed8', '#0369a1', '#0f766e', '#7c3aed'];
  const accent = accentColors[index % accentColors.length];

  return (
    <div style={{ borderLeft: `3px solid ${accent}`, paddingLeft: '16px', marginBottom: '24px' }}>
      <h4 style={{
        fontSize: '0.78rem', fontWeight: 700, color: accent, margin: '0 0 8px 0',
        letterSpacing: '0.01em', textTransform: 'uppercase' as const,
      }}>
        {section.title}
      </h4>
      {section.formulaLatex && (
        <FormulaBlock
          latex={section.formulaLatex}
          distributionName={distributionName}
          language={language}
        />
      )}
      <p style={{ margin: 0, lineHeight: 1.7, color: '#374151', fontSize: '0.875rem', whiteSpace: 'pre-wrap' }}>
        {section.content}
      </p>
    </div>
  );
};

// ── Main component ────────────────────────────────────────────────────────────
interface ReportPreviewSummaryProps {
  payload: ReportPayload;
  renderChart?: (tLocal: any, isCaptureMode?: boolean) => React.ReactNode;
}

export const ReportPreviewSummary: React.FC<ReportPreviewSummaryProps> = ({ payload, renderChart }) => {
  // Pin the translation function to the payload's language so section headings
  // ("Parameters", "Results", …) always match the selected report locale, independent
  // of the global app locale. This is the only correct way to avoid i18n.changeLanguage.
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(payload.language);
  const lang = payload.language;

  const styles = {
    container: { display: 'flex', flexDirection: 'column' as const, gap: '24px', fontSize: '0.875rem', color: '#374151' },
    header: { borderBottom: '2px solid #e5e7eb', paddingBottom: '16px' },
    title: { fontSize: '1.25rem', fontWeight: 700, margin: '0 0 4px 0', color: '#111827' },
    subtitle: { color: '#6b7280', margin: 0, fontSize: '0.875rem' },
    sectionTitle: {
      fontSize: '0.75rem', fontWeight: 600, marginBottom: '10px', color: '#6b7280',
      textTransform: 'uppercase' as const, letterSpacing: '0.08em',
    },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' },
    gridLabel: { padding: '8px 12px', color: '#4b5563', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb', fontWeight: 500 },
    gridValue: { padding: '8px 12px', color: '#111827', backgroundColor: '#fff', borderBottom: '1px solid #e5e7eb', fontWeight: 500 },
    aiBox: { backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '20px', display: 'flex', flexDirection: 'column' as const, gap: '4px' },
    commentBox: { backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', padding: '14px 16px', borderRadius: '8px', fontStyle: 'italic' as const, color: '#166534', lineHeight: 1.6, fontSize: '0.875rem' },
    limitBox: { backgroundColor: '#fff7ed', border: '1px solid #fed7aa', padding: '14px 16px', borderRadius: '8px', color: '#9a3412' },
    list: { margin: '4px 0 0 0', paddingLeft: '20px' },
    image: { maxWidth: '100%', height: 'auto', border: '1px solid #e5e7eb', borderRadius: '8px' },
  };

  return (
    <div style={styles.container}>
      {/* ── Header ── */}
      <div style={styles.header}>
        <h3 style={styles.title}>{payload.title}</h3>
        <p style={styles.subtitle}>{payload.distributionName}</p>
      </div>

      {/* ── Parameters ── */}
      <div>
        <p style={styles.sectionTitle}>{t('reporting.sections.parameters')}</p>
        <div style={styles.grid}>
          {payload.parameters.map((p, i) => (
            <React.Fragment key={i}>
              <div style={{ ...styles.gridLabel, ...(i === payload.parameters.length - 1 ? { borderBottom: 'none' } : {}) }}>
                {p.label}
              </div>
              <div style={{ ...styles.gridValue, ...(i === payload.parameters.length - 1 ? { borderBottom: 'none' } : {}) }}>
                {p.value}
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ── Results ── */}
      <div>
        <p style={styles.sectionTitle}>{t('reporting.sections.results')}</p>
        <div style={{ ...styles.grid, borderColor: '#bfdbfe' }}>
          {payload.results.map((r, i) => (
            <React.Fragment key={i}>
              <div style={{ ...styles.gridLabel, backgroundColor: '#eff6ff', borderColor: '#bfdbfe', ...(i === payload.results.length - 1 ? { borderBottom: 'none' } : {}) }}>
                {r.label}
              </div>
              <div style={{ ...styles.gridValue, borderColor: '#bfdbfe', ...(i === payload.results.length - 1 ? { borderBottom: 'none' } : {}) }}>
                {r.value}
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ── Deterministic Comment ── */}
      {payload.deterministicComment && (
        <div>
          <p style={styles.sectionTitle}>{t('reporting.sections.deterministicComment')}</p>
          <div style={styles.commentBox}>{payload.deterministicComment}</div>
        </div>
      )}

      {/* ── AI Sections (structured, preferred) ── */}
      {payload.aiSections && payload.aiSections.length > 0 && (
        <div>
          <p style={styles.sectionTitle}>{t('reporting.sections.aiAnalysis')}</p>
          <div style={styles.aiBox}>
            {payload.aiSections.map((section, i) => (
              <AiSectionBlock
                key={i}
                section={section}
                index={i}
                distributionName={payload.distributionName}
                language={lang}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Legacy aiAnalysis (fallback string) ── */}
      {!payload.aiSections && payload.aiAnalysis && (
        <div>
          <p style={styles.sectionTitle}>{t('reporting.sections.aiAnalysis')}</p>
          <div style={{ ...styles.aiBox, whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
            {payload.aiAnalysis}
          </div>
        </div>
      )}

      {/* ── Limitations ── */}
      {payload.limitations && payload.limitations.length > 0 && (
        <div>
          <p style={styles.sectionTitle}>{t('reporting.sections.limitations')}</p>
          <div style={styles.limitBox}>
            <ul style={styles.list}>
              {payload.limitations.map((limit, i) => (
                <li key={i} style={{ marginBottom: '4px', lineHeight: 1.5, fontSize: '0.875rem' }}>{limit}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ── Chart ── */}
      {renderChart ? (
        <div>
          <p style={styles.sectionTitle}>{lang === 'tr' ? 'Grafik' : 'Chart'}</p>
          <div style={{ width: '100%', height: '400px', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
            {renderChart(t, false)}
          </div>
        </div>
      ) : payload.chartImageBase64 ? (
        <div>
          <p style={styles.sectionTitle}>{lang === 'tr' ? 'Grafik' : 'Chart'}</p>
          <img src={payload.chartImageBase64} alt="Distribution Chart" style={styles.image} />
        </div>
      ) : null}
    </div>
  );
};