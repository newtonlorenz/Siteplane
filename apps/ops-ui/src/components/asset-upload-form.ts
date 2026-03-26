export function renderAssetUploadForm(): string {
  return `<form class="stack" action="/ops/actions/assets/upload" method="post" enctype="multipart/form-data">
    <label>
      Asset file
      <input type="file" name="asset" required>
    </label>
    <button type="submit">Upload asset</button>
  </form>`;
}
