import { renderReleaseStatusBadge } from "../components/release-status-badge";
import { renderPanel, renderShell } from "../main";

interface ReleaseRecord {
  createdAt: string;
  id: string;
  kind: string;
  previewUrl: string | null;
  status: string;
}

export function renderReleasesPage(
  releases: ReleaseRecord[],
  liveReleaseId: string | null,
): string {
  const rows = releases
    .map(
      (release) => `<tr>
        <td><code>${release.id}</code>${release.id === liveReleaseId ? " <strong>(live)</strong>" : ""}</td>
        <td>${release.kind}</td>
        <td>${renderReleaseStatusBadge(release.status)}</td>
        <td>${release.previewUrl ? `<a href="${release.previewUrl}" target="_blank" rel="noreferrer">preview</a>` : "—"}</td>
        <td>
          <form action="/ops/actions/releases/${release.id}/rollback" method="post">
            <button type="submit" class="danger">Roll back to this release</button>
          </form>
        </td>
      </tr>`,
    )
    .join("");

  return renderShell(
    "Releases",
    `${renderPanel(
      "Publish current draft",
      `<form action="/ops/actions/releases/publish" method="post">
         <button type="submit">Publish site</button>
       </form>`,
    )}
     ${renderPanel(
       "Release history",
       `<table>
          <thead><tr><th>ID</th><th>Kind</th><th>Status</th><th>Preview</th><th>Rollback</th></tr></thead>
          <tbody>${rows || '<tr><td colspan="5" class="muted">No releases yet.</td></tr>'}</tbody>
        </table>`,
     )}`,
  );
}
