export function renderPreviewFrame(url: string | null): string {
  if (!url) {
    return '<p class="muted">No preview URL available.</p>';
  }

  return `<p><a href="${url}" target="_blank" rel="noreferrer">${url}</a></p>`;
}
