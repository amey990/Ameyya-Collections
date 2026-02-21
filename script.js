async function fetchAsArrayBuffer(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch: ${url}`);
  return await res.arrayBuffer();
}

function filenameFromPath(path) {
  const clean = path.split("?")[0];
  return clean.substring(clean.lastIndexOf("/") + 1);
}

function downloadBlob(blob, filename) {
  const a = document.createElement("a");
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function downloadZip(zipName, files, btn) {
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Preparing…";

  try {
    const zip = new JSZip();

    for (const file of files) {
      btn.textContent = `Adding ${filenameFromPath(file)}…`;
      const data = await fetchAsArrayBuffer(file);
      zip.file(filenameFromPath(file), data);
    }

    btn.textContent = "Zipping…";
    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, `${zipName}.zip`);

    btn.textContent = "Downloaded ✓";
    setTimeout(() => (btn.textContent = originalText), 1200);
  } catch (e) {
    console.error(e);
    alert("Download failed. Check the console.");
    btn.textContent = originalText;
  } finally {
    btn.disabled = false;
  }
}

document.querySelectorAll(".downloadBtn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const zipName = btn.dataset.zip || "business-card";
    const files = (btn.dataset.files || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (!files.length) return;
    downloadZip(zipName, files, btn);
  });
});