/**
 * Robust cross-browser blob download helper.
 * Solves the "white screen" and "silently failing download" bugs.
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  
  // Safely append to body (required by Firefox and some Safari versions)
  a.style.display = 'none';
  document.body.appendChild(a);
  
  // Trigger download
  a.click();
  
  // Defer cleanup with a long timeout (1000ms+).
  // A short timeout causes the browser to navigate to the blob URL (white screen)
  // because the URL is revoked before the internal download manager intercepts it.
  setTimeout(() => {
    try {
      if (document.body.contains(a)) {
        document.body.removeChild(a);
      }
      URL.revokeObjectURL(url);
    } catch (e) {
      console.warn('Cleanup error during download', e);
    }
  }, 1000);
}
