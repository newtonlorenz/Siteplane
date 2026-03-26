function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderShell(title: string, body: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <style>
      body { font-family: ui-sans-serif, system-ui, sans-serif; margin: 0; background: #f8fafc; color: #0f172a; }
      header, main { max-width: 72rem; margin: 0 auto; padding: 1.5rem; }
      nav a { margin-right: 1rem; color: #0f766e; text-decoration: none; }
      .panel { background: white; padding: 1rem; border-radius: 0.75rem; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08); margin-bottom: 1rem; }
      .row { display: flex; gap: 1rem; flex-wrap: wrap; }
      .row > * { flex: 1 1 18rem; }
      button, input, textarea { font: inherit; }
      button { background: #0f766e; color: white; border: 0; border-radius: 0.5rem; padding: 0.6rem 0.9rem; cursor: pointer; }
      table { width: 100%; border-collapse: collapse; }
      td, th { text-align: left; padding: 0.5rem; border-bottom: 1px solid #e2e8f0; }
      code, pre { background: #e2e8f0; border-radius: 0.25rem; padding: 0.1rem 0.3rem; }
      .badge { display: inline-block; padding: 0.2rem 0.5rem; border-radius: 999px; background: #d1fae5; color: #065f46; font-size: 0.875rem; }
      .danger { background: #b91c1c; }
      .muted { color: #475569; }
      .stack > * + * { margin-top: 0.75rem; }
    </style>
  </head>
  <body>
    <header>
      <p class="muted">Siteplane operations</p>
      <nav>
        <a href="/ops/releases">Releases</a>
        <a href="/ops/previews">Previews</a>
        <a href="/ops/assets">Assets</a>
        <a href="/ops/backups">Backups</a>
      </nav>
    </header>
    <main>${body}</main>
  </body>
</html>`;
}

export function renderPanel(title: string, body: string): string {
  return `<section class="panel"><h2>${escapeHtml(title)}</h2>${body}</section>`;
}
