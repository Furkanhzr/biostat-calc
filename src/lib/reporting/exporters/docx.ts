import {
  Document, Packer, Paragraph, TextRun,
  Table, TableRow, TableCell, ImageRun,
  WidthType, AlignmentType, ShadingType,
  UnderlineType,
} from 'docx';
import katex from 'katex';
import type { ReportPayload } from '../types';
import { downloadBlob } from '../utils/download';

// ── Brand colours ─────────────────────────────────────────────────────────────
const PRIMARY_HEX = '003366';
const ACCENT_HEX = '1D4ED8';

// ── Symbol legend (same deterministic mapping as preview) ────────────────────
interface SymbolDef { symbol: string; tr: string; en: string; }

const FORMULA_SYMBOLS: Record<string, SymbolDef[]> = {
  'normal dağılım': normalSym(), 'normal distribution': normalSym(),
  'poisson dağılımı': poissonSym(), 'poisson distribution': poissonSym(),
  'binom dağılımı': binomialSym(), 'binomial distribution': binomialSym(),
  'bernoulli dağılımı': bernoulliSym(), 'bernoulli distribution': bernoulliSym(),
  'geometrik dağılım': geometricSym(), 'geometric distribution': geometricSym(),
  'üstel (exponential) dağılım': exponentialSym(), 'exponential distribution': exponentialSym(),
  'sürekli tekdüze (uniform) dağılım': uniformSym(), 'continuous uniform distribution': uniformSym(),
  'gamma dağılımı': gammaSym(), 'gamma distribution': gammaSym(),
  'erlang dağılımı': erlangSym(), 'erlang distribution': erlangSym(),
  'beta dağılımı': betaSym(), 'beta distribution': betaSym(),
  'ki-kare dağılımı': chiSquareSym(), 'chi-square distribution': chiSquareSym(),
  "student's t-dağılımı": tSym(), "student's t-distribution": tSym(),
  'f dağılımı': fSym(), 'f distribution': fSym(),
  'hipergeometrik dağılım': hypergeomSym(), 'hypergeometric distribution': hypergeomSym(),
  'negatif binom dağılımı': negBinomSym(), 'negative binomial distribution': negBinomSym(),
  'ayrık düzgün dağılım': discUniformSym(), 'discrete uniform distribution': discUniformSym(),
  'skellam dağılımı': skellamSym(), 'skellam distribution': skellamSym(),
};

function normalSym(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişkenin alabileceği değer', en: 'Variable value' },
    { symbol: 'μ (mu)', tr: 'Ortalama', en: 'Mean (expected value)' },
    { symbol: 'σ (sigma)', tr: 'Standart sapma', en: 'Standard deviation' },
    { symbol: 'π', tr: '≈ 3.14159', en: '≈ 3.14159' },
    { symbol: 'e', tr: '≈ 2.71828 (Euler sayısı)', en: '≈ 2.71828 (Euler\'s number)' },
  ];
}
function poissonSym(): SymbolDef[] {
  return [
    { symbol: 'k', tr: 'Gözlenen olay sayısı', en: 'Number of occurrences' },
    { symbol: 'λ (lambda)', tr: 'Birim aralıktaki ortalama olay sayısı', en: 'Average rate of events per interval' },
    { symbol: 'e', tr: '≈ 2.71828 (Euler sayısı)', en: '≈ 2.71828 (Euler\'s number)' },
  ];
}
function binomialSym(): SymbolDef[] {
  return [
    { symbol: 'n', tr: 'Toplam deneme sayısı', en: 'Total number of trials' },
    { symbol: 'k', tr: 'Başarı sayısı', en: 'Number of successes' },
    { symbol: 'p', tr: 'Başarı olasılığı', en: 'Probability of success' },
  ];
}
function bernoulliSym(): SymbolDef[] {
  return [
    { symbol: 'x', tr: '0 (başarısızlık) veya 1 (başarı)', en: '0 (failure) or 1 (success)' },
    { symbol: 'p', tr: 'Başarı olasılığı', en: 'Probability of success' },
  ];
}
function geometricSym(): SymbolDef[] {
  return [
    { symbol: 'k', tr: 'İlk başarının deneme sayısı', en: 'Trial of first success' },
    { symbol: 'p', tr: 'Başarı olasılığı', en: 'Probability of success' },
  ];
}
function exponentialSym(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Süre (x ≥ 0)', en: 'Time (x ≥ 0)' },
    { symbol: 'λ (lambda)', tr: 'Oran parametresi', en: 'Rate parameter' },
    { symbol: 'e', tr: '≈ 2.71828', en: '≈ 2.71828' },
  ];
}
function uniformSym(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişkenin değeri', en: 'Variable value' },
    { symbol: 'a', tr: 'Alt sınır', en: 'Lower bound' },
    { symbol: 'b', tr: 'Üst sınır', en: 'Upper bound' },
  ];
}
function gammaSym(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişken (x > 0)', en: 'Variable (x > 0)' },
    { symbol: 'α (alpha)', tr: 'Şekil parametresi', en: 'Shape parameter' },
    { symbol: 'λ (lambda)', tr: 'Hız parametresi', en: 'Rate parameter' },
    { symbol: 'Γ(α)', tr: 'Gamma fonksiyonu', en: 'Gamma function' },
  ];
}
function erlangSym(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Süre (x ≥ 0)', en: 'Time (x ≥ 0)' },
    { symbol: 'k', tr: 'Şekil parametresi (pozitif tam sayı)', en: 'Shape parameter (positive integer)' },
    { symbol: 'λ', tr: 'Hız parametresi', en: 'Rate parameter' },
  ];
}
function betaSym(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişken (0 < x < 1)', en: 'Variable (0 < x < 1)' },
    { symbol: 'α (alpha)', tr: 'Şekil parametresi 1', en: 'Shape parameter 1' },
    { symbol: 'β (beta)', tr: 'Şekil parametresi 2', en: 'Shape parameter 2' },
  ];
}
function chiSquareSym(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişken (x ≥ 0)', en: 'Variable (x ≥ 0)' },
    { symbol: 'k (df)', tr: 'Serbestlik derecesi', en: 'Degrees of freedom' },
    { symbol: 'e', tr: '≈ 2.71828', en: '≈ 2.71828' },
  ];
}
function tSym(): SymbolDef[] {
  return [
    { symbol: 't', tr: 'Test istatistiği', en: 'Test statistic' },
    { symbol: 'ν (df)', tr: 'Serbestlik derecesi', en: 'Degrees of freedom' },
  ];
}
function fSym(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişken (x ≥ 0)', en: 'Variable (x ≥ 0)' },
    { symbol: 'd₁', tr: 'Pay serbestlik derecesi', en: 'Numerator df' },
    { symbol: 'd₂', tr: 'Payda serbestlik derecesi', en: 'Denominator df' },
  ];
}
function hypergeomSym(): SymbolDef[] {
  return [
    { symbol: 'N', tr: 'Toplam popülasyon büyüklüğü', en: 'Population size' },
    { symbol: 'K', tr: 'Popülasyondaki başarı sayısı', en: 'Successes in population' },
    { symbol: 'n', tr: 'Örneklem büyüklüğü', en: 'Sample size' },
    { symbol: 'k', tr: 'Örneklemdeki başarı sayısı', en: 'Successes in sample' },
  ];
}
function negBinomSym(): SymbolDef[] {
  return [
    { symbol: 'r', tr: 'Hedef başarı sayısı', en: 'Target successes' },
    { symbol: 'k', tr: 'Başarısızlık sayısı', en: 'Failures' },
    { symbol: 'p', tr: 'Başarı olasılığı', en: 'Probability of success' },
  ];
}
function discUniformSym(): SymbolDef[] {
  return [
    { symbol: 'x', tr: 'Değişkenin değeri', en: 'Variable value' },
    { symbol: 'a', tr: 'Alt sınır (tam sayı)', en: 'Lower bound (integer)' },
    { symbol: 'b', tr: 'Üst sınır (tam sayı)', en: 'Upper bound (integer)' },
  ];
}
function skellamSym(): SymbolDef[] {
  return [
    { symbol: 'k', tr: 'İki Poisson değişkeninin farkı', en: 'Difference of two Poisson variables' },
    { symbol: 'μ₁', tr: 'Birinci Poisson ortalaması', en: 'First Poisson mean' },
    { symbol: 'μ₂', tr: 'İkinci Poisson ortalaması', en: 'Second Poisson mean' },
  ];
}

function getSymbols(distributionName: string): SymbolDef[] {
  return FORMULA_SYMBOLS[distributionName.toLowerCase().trim()] ?? [];
}

// ── LaTeX → PNG via KaTeX + Canvas ───────────────────────────────────────────
interface LatexPngResult { data: Uint8Array; displayWidth: number; displayHeight: number; }

/**
 * Renders a LaTeX string to a PNG and returns the bytes together with the
 * recommended display dimensions (aspect-ratio preserved, max 460 pt wide).
 * Falls back to null on any error so callers can degrade gracefully.
 */
async function latexToPng(latex: string): Promise<LatexPngResult | null> {
  try {
    // Render KaTeX to HTML (single pass — previous code rendered 3×, only one is used)
    const svgOutput = katex.renderToString(latex, {
      displayMode: true,
      throwOnError: false,
    });

    const container = document.createElement('div');
    // Extra padding gives the formula visual breathing room in the document
    container.style.cssText =
      'position:fixed;top:-9999px;left:-9999px;background:white;' +
      'padding:14px 24px;font-size:18px;white-space:nowrap;';
    container.innerHTML = svgOutput;

    // Inject KaTeX CSS if not already present
    if (!document.querySelector('link[data-katex]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css';
      link.setAttribute('data-katex', '1');
      document.head.appendChild(link);
    }
    document.body.appendChild(container);

    // Allow the browser to lay out the element before measuring
    await new Promise(r => setTimeout(r, 100));

    const rect = container.getBoundingClientRect();
    const w = Math.max(Math.ceil(rect.width), 280);
    const h = Math.max(Math.ceil(rect.height), 52);

    const dpr = 3; // high-DPI capture
    const canvas = document.createElement('canvas');
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    let pngBytes: Uint8Array | null = null;
    try {
      const html2canvas = (await import('html2canvas')).default;
      const rendered = await html2canvas(container, {
        scale: dpr, backgroundColor: '#ffffff', logging: false,
        width: w, height: h,
      });
      const base64 = rendered.toDataURL('image/png').replace(/^data:image\/png;base64,/, '');
      const binary = atob(base64);
      pngBytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) pngBytes[i] = binary.charCodeAt(i);
    } catch {
      // html2canvas unavailable — pngBytes stays null, caller falls back to text
    }

    document.body.removeChild(container);
    if (!pngBytes) return null;

    // Scale to fit a max display width of 460 pt while preserving aspect ratio
    const maxDisplayW = 460;
    const displayWidth = Math.min(maxDisplayW, w);
    const displayHeight = Math.max(Math.round(h * (displayWidth / w)), 40);

    return { data: pngBytes, displayWidth, displayHeight };
  } catch {
    return null;
  }
}

// ── Helper: paragraph building blocks ────────────────────────────────────────
const sectionHeadPara = (text: string) =>
  new Paragraph({
    children: [new TextRun({ text, bold: true, color: PRIMARY_HEX, size: 28 })],
    spacing: { before: 400, after: 120 },
  });

const aiSubHeadPara = (title: string) =>
  new Paragraph({
    children: [new TextRun({
      text: title, bold: true, color: ACCENT_HEX, size: 24,
      underline: { type: UnderlineType.SINGLE, color: ACCENT_HEX },
    })],
    spacing: { before: 320, after: 80 },
  });

const bodyPara = (text: string) =>
  new Paragraph({
    children: [new TextRun({ text, color: '374151' })],
    spacing: { after: 140 },
  });

// ── Helper: data table ────────────────────────────────────────────────────────
const createDataTable = (data: { label: string; value: string | number }[]) =>
  new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: data.map((item, idx) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: 45, type: WidthType.PERCENTAGE },
            shading: { fill: idx % 2 === 0 ? 'EFF6FF' : 'F9FAFB', type: ShadingType.CLEAR },
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: [new Paragraph({ children: [new TextRun({ text: item.label, bold: true, color: '111827' })] })],
          }),
          new TableCell({
            width: { size: 55, type: WidthType.PERCENTAGE },
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: [new Paragraph({ children: [new TextRun({ text: String(item.value), color: '1F2937' })] })],
          }),
        ],
      })
    ),
  });

// ── Helper: symbol legend paragraphs ─────────────────────────────────────────
function symbolLegendParagraphs(distributionName: string, language: 'tr' | 'en'): Paragraph[] {
  const symbols = getSymbols(distributionName);
  if (symbols.length === 0) return [];
  const isTr = language === 'tr';
  return [
    new Paragraph({
      children: [new TextRun({ text: isTr ? 'Sembol Açıklamaları:' : 'Symbol Legend:', bold: true, color: ACCENT_HEX, size: 20 })],
      spacing: { before: 80, after: 40 },
    }),
    ...symbols.map(s =>
      new Paragraph({
        children: [
          new TextRun({ text: `${s.symbol}`, bold: true, font: 'Courier New', color: ACCENT_HEX }),
          new TextRun({ text: `: ${isTr ? s.tr : s.en}`, color: '475569' }),
        ],
        bullet: { level: 0 },
        spacing: { after: 40 },
      })
    ),
  ];
}

// ── Main export ───────────────────────────────────────────────────────────────
export async function exportToDocx(
  payload: ReportPayload,
  t: (key: string, fallback?: string) => string
): Promise<void> {
  const children: any[] = [];
  const lang = payload.language;

  // ── Title ──────────────────────────────────────────────────────────────────
  children.push(
    new Paragraph({ children: [new TextRun({ text: payload.title, bold: true, color: PRIMARY_HEX, size: 52 })], spacing: { after: 120 } }),
    new Paragraph({ children: [new TextRun({ text: payload.distributionName, color: '4B5563', size: 28 })], spacing: { after: 160 } }),
  );

  // Spacer after subtitle
  //children.push(new Paragraph({ spacing: { after: 320 } }));

  // ── Parameters ────────────────────────────────────────────────────────────
  children.push(sectionHeadPara(t('reporting.sections.parameters')), createDataTable(payload.parameters));

  // ── Results ───────────────────────────────────────────────────────────────
  children.push(sectionHeadPara(t('reporting.sections.results')), createDataTable(payload.results));

  // ── Deterministic Comment ─────────────────────────────────────────────────
  if (payload.deterministicComment) {
    children.push(
      sectionHeadPara(t('reporting.sections.deterministicComment')),
      new Paragraph({ children: [new TextRun({ text: payload.deterministicComment, italics: true, color: '166534' })], spacing: { after: 200 } }),
    );
  }

  // ── Limitations ───────────────────────────────────────────────────────────
  if (payload.limitations?.length) {
    children.push(sectionHeadPara(t('reporting.sections.limitations')));
    payload.limitations.forEach(l => children.push(new Paragraph({ text: l, bullet: { level: 0 }, spacing: { after: 60 } })));
  }

  // ── AI Sections ───────────────────────────────────────────────────────────
  if (payload.aiSections?.length) {
    children.push(sectionHeadPara(t('reporting.sections.aiAnalysis', lang === 'tr' ? 'Yapay Zeka Değerlendirmesi' : 'AI Analysis')));

    for (const section of payload.aiSections) {
      children.push(aiSubHeadPara(section.title));

      // Formula: try to render as PNG image, fall back to plain text
      if (section.formulaLatex) {
        const pngResult = await latexToPng(section.formulaLatex);
        if (pngResult) {
          children.push(
            new Paragraph({
              children: [
                new ImageRun({
                  data: pngResult.data,
                  transformation: {
                    width: pngResult.displayWidth,
                    height: pngResult.displayHeight,
                  },
                  type: 'png',
                }),
              ],
              spacing: { before: 100, after: 120 },
            })
          );
        } else {
          // Fallback: styled monospace paragraph
          children.push(new Paragraph({
            children: [
              new TextRun({ text: lang === 'tr' ? 'Formül: ' : 'Formula: ', bold: true, color: ACCENT_HEX }),
              new TextRun({ text: section.formulaLatex, font: 'Courier New', color: '1E3A5F', size: 20 }),
            ],
            spacing: { before: 80, after: 80 },
            shading: { fill: 'F0F7FF', type: ShadingType.CLEAR },
            indent: { left: 200 },
          }));
        }

        // Symbol legend
        children.push(...symbolLegendParagraphs(payload.distributionName, lang));
      }

      // Content paragraphs
      section.content.split(/\n\n+/).map(p => p.trim()).filter(Boolean).forEach(p => children.push(bodyPara(p)));
    }
  }

  // ── Legacy aiAnalysis ─────────────────────────────────────────────────────
  if (!payload.aiSections && payload.aiAnalysis) {
    children.push(
      sectionHeadPara(t('reporting.sections.aiAnalysis', lang === 'tr' ? 'Yapay Zeka Değerlendirmesi' : 'AI Analysis')),
      bodyPara(payload.aiAnalysis),
    );
  }

  // ── Chart ─────────────────────────────────────────────────────────────────
  if (payload.chartImageBase64) {
    children.push(new Paragraph({ spacing: { before: 400 } }));
    const base64Data = payload.chartImageBase64.replace(/^data:image\/(png|jpeg);base64,/, '');
    try {
      const binary = atob(base64Data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      children.push(new Paragraph({
        children: [new ImageRun({ data: bytes, transformation: { width: 600, height: 337 }, type: 'png' })],
        alignment: AlignmentType.CENTER,
      }));
    } catch (e) {
      console.error('Chart embed error:', e);
    }
  }

  // ── Build & download ──────────────────────────────────────────────────────
  const doc = new Document({ sections: [{ properties: {}, children }] });
  const rawBlob = await Packer.toBlob(doc);
  // Explicitly set the OOXML MIME type. Some versions of the docx library and
  // some browsers (notably Safari) receive an empty or generic MIME type from
  // Packer.toBlob, causing the browser to navigate to the blob URL (blank page)
  // instead of triggering a file download. Wrapping with the correct type fixes this.
  const blob = new Blob([rawBlob], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  const filename = `${payload.distributionName.replace(/\s+/g, '_').toLowerCase()}_report.docx`;

  downloadBlob(blob, filename);
}