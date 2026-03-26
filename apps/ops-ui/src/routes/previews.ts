import { renderPreviewFrame } from "../components/preview-frame";
import { renderReleaseStatusBadge } from "../components/release-status-badge";
import { renderPanel, renderShell } from "../main";

interface PreviewRecord {
  createdAt: string;
  id: string;
  previewUrl: string | null;
  status: string;
}

export function renderPreviewsPage(previews: PreviewRecord[]): string {
  const cards = previews
    .map(
      (preview) => `<section class="panel">
        <div class="row">
          <div>
            <h2>${preview.id}</h2>
            <p class="muted">${preview.createdAt}</p>
          </div>
          <div>${renderReleaseStatusBadge(preview.status)}</div>
        </div>
        ${renderPreviewFrame(preview.previewUrl)}
      </section>`,
    )
    .join("");

  return renderShell(
    "Previews",
    `${renderPanel(
      "Create preview",
      `<form action="/ops/actions/previews" method="post">
         <button type="submit">Build preview</button>
       </form>`,
    )}
     ${cards || '<section class="panel"><p class="muted">No previews yet.</p></section>'}`,
  );
}
