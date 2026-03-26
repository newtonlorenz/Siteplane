import { renderAssetUploadForm } from "../components/asset-upload-form";
import { renderPanel, renderShell } from "../main";

interface AssetView {
  currentRevisionId: string;
  data: {
    contentType: string;
    fileName: string;
    publicPath: string;
    size: number;
  };
  id: string;
}

export function renderAssetsPage(assets: AssetView[]): string {
  const tableRows = assets
    .map(
      (asset) => `<tr>
        <td>${asset.data.fileName}</td>
        <td>${asset.data.contentType}</td>
        <td>${asset.data.size}</td>
        <td><code>${asset.data.publicPath}</code></td>
      </tr>`,
    )
    .join("");

  return renderShell(
    "Assets",
    `${renderPanel("Upload", renderAssetUploadForm())}
     ${renderPanel(
       "Managed assets",
       `<table>
          <thead><tr><th>Name</th><th>Type</th><th>Size</th><th>Public path</th></tr></thead>
          <tbody>${tableRows || '<tr><td colspan="4" class="muted">No assets yet.</td></tr>'}</tbody>
        </table>`,
     )}`,
  );
}
