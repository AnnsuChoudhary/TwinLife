import { renderAppShell, escapeHtml, toast, initials } from "./app-core.js";
import { requireAuth, getSession, getUid, logout } from "./auth.js";
import { getProfile, listCollection, addCollectionItem, deleteCollectionItem, addTimelineEntry } from "./data-store.js";
import { initFirebase } from "./firebase-auth.js";
import { localGet, localSet } from "./local-store.js";

await requireAuth();
window.addEventListener("twinlife:logout", logout);
const session = await getSession();
const profile = await getProfile();
const name = profile.fullName || session?.displayName || "TwinLife user";
renderAppShell("reports", "Reports");
document.querySelector("#sidebar-name").textContent = name;
document.querySelector("#sidebar-avatar").textContent = initials(name);

document.querySelector("#page-content").innerHTML = `
<section class="page-header"><div><p class="eyebrow">HEALTH DOCUMENT VAULT</p><h1>Reports</h1><p>Upload and organize medical documents.</p></div></section>
<section class="card" style="padding:20px;margin-bottom:16px">
  <form id="upload-form"><div class="form-grid">
    <div class="field"><label for="category">Category</label><select id="category" name="category"><option>Blood test</option><option>Vaccination</option><option>Prescription</option><option>Scan / image</option><option>Doctor visit</option><option>Other</option></select></div>
    <div class="field"><label for="document">Document</label><input id="document" name="document" type="file" accept=".pdf,image/*" required></div>
  </div><div style="margin-top:16px"><button class="button button-primary" type="submit">Upload report</button></div></form>
</section>
<section class="card" style="padding:20px">
  <div class="toolbar" style="justify-content:space-between;margin-bottom:12px">
    <strong>Documents</strong>
    <div class="toolbar"><input class="control" id="search" placeholder="Search"><select class="control" id="filter" style="width:auto"><option value="">All categories</option><option>Blood test</option><option>Vaccination</option><option>Prescription</option><option>Scan / image</option><option>Doctor visit</option><option>Other</option></select></div>
  </div>
  <div class="data-list" id="reports-list"></div>
</section>`;

document.querySelector("#upload-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const file = document.querySelector("#document").files[0];
  if (!file) return toast("Choose a PDF or image.");
  if (file.size > 10 * 1024 * 1024) return toast("Maximum file size is 10 MB.");
  const button = event.currentTarget.querySelector("[type=submit]");
  button.disabled = true;
  try {
    const state = await initFirebase();
    let url = "";
    let storagePath = "";
    if (state.configured) {
      const uid = await getUid();
      storagePath = `users/${uid}/reports/${crypto.randomUUID()}-${file.name}`;
      const reference = state.storageModule.ref(state.storage, storagePath);
      await state.storageModule.uploadBytes(reference, file);
      url = await state.storageModule.getDownloadURL(reference);
    } else {
      url = await readFile(file);
    }
    await addCollectionItem("reports", {
      name: file.name,
      category: document.querySelector("#category").value,
      size: file.size,
      type: file.type,
      url,
      storagePath,
    });
    await addTimelineEntry("Report", file.name, "Medical report uploaded");
    event.currentTarget.reset();
    toast("Report uploaded.");
    await refreshReports();
  } catch (error) { toast(error.message || "Could not upload report."); }
  finally { button.disabled = false; }
});

async function refreshReports() {
  const reports = await listCollection("reports");
  const search = document.querySelector("#search").value.toLowerCase();
  const filter = document.querySelector("#filter").value;
  const filtered = reports.filter((item) =>
    (!filter || item.category === filter) &&
    JSON.stringify(item).toLowerCase().includes(search)
  );
  document.querySelector("#reports-list").innerHTML = filtered.length ? filtered.map((item) => `
    <div class="list-row">
      <span class="file-icon" aria-hidden="true">${item.type?.includes("pdf") ? "PDF" : "IMG"}</span>
      <span class="list-row-copy"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.category)} · ${formatSize(item.size)} · ${new Date(item.createdAt).toLocaleDateString()}</small></span>
      ${item.url ? `<a class="button button-secondary" href="${escapeHtml(item.url)}" target="_blank" rel="noopener">Preview</a>` : ""}
      ${item.url ? `<a class="button button-secondary" href="${escapeHtml(item.url)}" download="${escapeHtml(item.name)}">Download</a>` : ""}
      <button class="button button-secondary button-danger" type="button" data-delete="${escapeHtml(item.id)}">Delete</button>
    </div>`).join("") : '<div class="empty-state">No reports match this view.</div>';
  document.querySelectorAll("[data-delete]").forEach((button) => button.addEventListener("click", async () => {
    if (!confirm("Delete this report?")) return;
    const item = filtered.find((entry) => entry.id === button.dataset.delete);
    if (item?.storagePath) {
      const state = await initFirebase();
      if (state.configured) {
        try { await state.storageModule.deleteObject(state.storageModule.ref(state.storage, item.storagePath)); } catch {}
      }
    }
    await deleteCollectionItem("reports", button.dataset.delete);
    toast("Report deleted.");
    await refreshReports();
  }));
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
function formatSize(bytes) {
  if (!bytes) return "0 KB";
  return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

document.querySelector("#search").addEventListener("input", refreshReports);
document.querySelector("#filter").addEventListener("change", refreshReports);
await refreshReports();
