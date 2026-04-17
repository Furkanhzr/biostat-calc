import html2canvas from 'html2canvas';

/**
 * Converts a chart DOM element to a high-resolution Base64 PNG image.
 *
 * Strategy:
 *  1. If the element contains an SVG (recharts renders SVG), serialize and rasterize
 *     the SVG at 3× resolution — this gives crisp, publication-quality output.
 *  2. Fall back to html2canvas at scale 3 for non-SVG or mixed-content containers.
 */
export async function chartToImage(
  elementId: string
): Promise<string | undefined> {
  try {
    const element = document.getElementById(elementId);
    if (!element) return undefined;

    const svgEl = element.querySelector('svg');
    if (svgEl instanceof SVGSVGElement) {
      return await svgToDataUrl(svgEl, 3);
    }

    // Fallback for non-SVG charts
    const canvas = await html2canvas(element, {
      scale: 3,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    });
    return canvas.toDataURL('image/png');
  } catch (error) {
    console.error('Error converting chart to image:', error);
    return undefined;
  }
}

/**
 * Serializes an SVG element and rasterizes it onto a high-DPI canvas.
 * Recharts stores all visual properties as inline attributes/styles, so a
 * straight clone + serialize produces a faithful reproduction without needing
 * to walk computed CSS.
 */
async function svgToDataUrl(
  svgEl: SVGSVGElement,
  scale: number
): Promise<string> {
  const bbox = svgEl.getBoundingClientRect();
  const naturalW = Math.max(bbox.width, 10);
  const naturalH = Math.max(bbox.height, 10);

  const cloned = svgEl.cloneNode(true) as SVGSVGElement;
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  cloned.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  cloned.setAttribute('width', String(naturalW));
  cloned.setAttribute('height', String(naturalH));

  // Resolve CSS custom-property colors so they survive
  resolveCustomProperties(svgEl, cloned);

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(cloned);

  // Use a data URI to avoid blob-URL timing issues in all browsers.
  const dataUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);

  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(naturalW * scale);
      canvas.height = Math.round(naturalH * scale);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get 2D context'));
        return;
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('Failed to load serialized SVG as image'));
    img.src = dataUri;
  });
}

/**
 * Walks the live SVG and its clone in parallel, replacing CSS custom-property
 * references (e.g. "var(--color-primary)") with their resolved computed values.
 * Only fill, stroke, and color are targeted — the properties recharts actually uses.
 */
function resolveCustomProperties(source: Element, target: Element): void {
  const PROPS = ['fill', 'stroke', 'color'] as const;
  const computed = window.getComputedStyle(source);
  const targetEl = target as SVGElement | HTMLElement;

  for (const prop of PROPS) {
    const val = computed.getPropertyValue(prop).trim();
    if (val && !val.startsWith('var(')) {
      targetEl.style.setProperty(prop, val);
    }
  }

  const srcChildren = source.children;
  const tgtChildren = target.children;
  const len = Math.min(srcChildren.length, tgtChildren.length);
  for (let i = 0; i < len; i++) {
    resolveCustomProperties(srcChildren[i], tgtChildren[i]);
  }
}
