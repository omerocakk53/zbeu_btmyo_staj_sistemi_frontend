export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || 'belge';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function openBlobInNewTab(blob, filename = 'belge.pdf') {
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank', 'noopener,noreferrer');
  if (!win) {
    // popup engellendiyse indir
    saveBlob(blob, filename);
  }
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function previewBlobUrl(blob) {
  return URL.createObjectURL(blob);
}
