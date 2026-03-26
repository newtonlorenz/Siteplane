import { renderReleaseStatusBadge } from "../components/release-status-badge";
import { renderPanel, renderShell } from "../main";

interface BackupRecord {
  createdAt: string;
  id: string;
  status: string;
}

export function renderBackupsPage(backups: BackupRecord[]): string {
  const rows = backups
    .map(
      (backup) => `<tr>
        <td><code>${backup.id}</code></td>
        <td>${backup.createdAt}</td>
        <td>${renderReleaseStatusBadge(backup.status)}</td>
        <td>
          <form action="/ops/actions/backups/${backup.id}/restore" method="post">
            <button type="submit" class="danger">Restore backup</button>
          </form>
        </td>
      </tr>`,
    )
    .join("");

  return renderShell(
    "Backups",
    `${renderPanel(
      "Create backup",
      `<form action="/ops/actions/backups" method="post">
         <button type="submit">Create backup</button>
       </form>`,
    )}
     ${renderPanel(
       "Backup history",
       `<table>
          <thead><tr><th>ID</th><th>Created</th><th>Status</th><th>Restore</th></tr></thead>
          <tbody>${rows || '<tr><td colspan="4" class="muted">No backups yet.</td></tr>'}</tbody>
        </table>`,
     )}`,
  );
}
