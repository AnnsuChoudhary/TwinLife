import { renderAppShell, escapeHtml, toast, initials } from "./app-core.js";
import { requireAuth, getSession, logout } from "./auth.js";
import { getProfile, listCollection, addCollectionItem, deleteCollectionItem, addTimelineEntry } from "./data-store.js";
import { initFirebase } from "./firebase-auth.js";

await requireAuth();
window.addEventListener("twinlife:logout", logout);
const page = document.body.dataset.page;
const session = await getSession();
const profile = await getProfile();
const name = profile.fullName || session?.displayName || "TwinLife user";

const config = {
  "health-twin": {active:"health-twin", title:"Health Twin", heading:"Health Twin", collection:"healthTwin", category:"Medical", fields:["title","category","detail","date"], text:"Medical history and current health details."},
  nutrition: {active:"nutrition", title:"Nutrition", heading:"Nutrition", collection:"nutrition", category:"Nutrition", fields:["title","calories","protein","carbs","fat","date"], text:"Record meals and review daily nutrition."},
  fitness: {active:"fitness", title:"Fitness", heading:"Fitness", collection:"fitness", category:"Fitness", fields:["title","steps","sleep","water","exercise","date"], text:"Track movement, rest, hydration and exercise."},
  timeline: {active:"timeline", title:"Health Timeline", heading:"Health Timeline", collection:"timeline", category:"Timeline", fields:["title","category","detail","date"], text:"A chronological view of your health activity."},
};

if (page === "emergency") {
  renderAppShell("emergency", "Emergency Hub");
  document.querySelector("#sidebar-name").textContent = name;
  document.querySelector("#sidebar-avatar").textContent = initials(name);
  document.querySelector("#page-content").innerHTML = `
  <section class="page-header"><div><p class="eyebrow">USER-MAINTAINED INFORMATION</p><h1>Emergency Hub</h1><p>Keep essential details easy to find.</p></div><button class="button button-secondary" id="print-card" type="button">Print card</button></section>
  <section class="card emergency-card" id="emergency-card">
    <div class="emergency-heading"><div class="emergency-symbol">+</div><div><p class="card-label">EMERGENCY CARD</p><h2>${escapeHtml(profile.fullName || name)}</h2></div></div>
    <div class="emergency-details">
      <div><small>Blood group</small><strong>${escapeHtml(profile.bloodGroup || "Not set")}</strong></div>
      <div><small>Emergency contact</small><strong>${escapeHtml(profile.emergencyContact || "Not set")}</strong></div>
      <div><small>Contact number</small><strong>${escapeHtml(profile.emergencyPhone || "Not set")}</strong></div>
      <div><small>Height / Weight</small><strong>${escapeHtml(profile.height || "—")} cm / ${escapeHtml(profile.weight || "—")} kg</strong></div>
    </div>
  </section>
  <p class="data-caption" style="margin-top:12px">TwinLife is not an emergency service. This card displays information entered by the user.</p>`;
  document.querySelector("#print-card").addEventListener("click", () => window.print());
} else {
  const c = config[page];
  renderAppShell(c.active, c.title);
  document.querySelector("#sidebar-name").textContent = name;
  document.querySelector("#sidebar-avatar").textContent = initials(name);
  document.querySelector("#page-content").innerHTML = `
  <section class="page-header"><div><p class="eyebrow">${escapeHtml(c.category.toUpperCase())}</p><h1>${c.heading}</h1><p>${c.text}</p></div></section>
  <section class="card" style="padding:20px;margin-bottom:16px">
    <form id="entry-form"><div class="form-grid" id="entry-fields"></div><div style="margin-top:16px"><button class="button button-primary" type="submit" id="save-entry">Add entry</button></div></form>
  </section>
  <section class="card" style="padding:20px"><div class="toolbar" style="justify-content:space-between;margin-bottom:12px"><strong>Entries</strong><input class="control" id="search" style="width:min(220px,100%)" placeholder="Search"></div><div class="data-list" id="entries"></div></section>`;
  buildFields(c);
  await refreshEntries(c);
  document.querySelector("#entry-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (!data.title) return toast("A title or name is required.");
    if (!data.date) data.date = new Date().toISOString();
    const editId = event.currentTarget.dataset.editId;
    if (editId) await deleteCollectionItem(c.collection, editId);
    await addCollectionItem(c.collection, editId ? {...data,id:editId} : data);
    if (page !== "timeline") await addTimelineEntry(c.category, data.title, data.detail || `${c.heading} entry added`);
    event.currentTarget.reset();
    delete event.currentTarget.dataset.editId;
    document.querySelector("#save-entry").textContent = "Add entry";
    toast("Entry saved.");
    await refreshEntries(c);
  });
  document.querySelector("#search").addEventListener("input", () => refreshEntries(c));
}

function buildFields(c) {
  const labels = {title:"Name / title",category:"Category",detail:"Details",date:"Date",calories:"Calories",protein:"Protein (g)",carbs:"Carbohydrates (g)",fat:"Fat (g)",steps:"Steps",sleep:"Sleep (hours)",water:"Water (ml)",exercise:"Exercise"};
  document.querySelector("#entry-fields").innerHTML = c.fields.map((field) => {
    const type = ["date"].includes(field) ? "date" : ["calories","protein","carbs","fat","steps","sleep","water"].includes(field) ? "number" : "text";
    return `<div class="field"><label for="${field}">${labels[field]}</label><input id="${field}" name="${field}" type="${type}" ${field==="title"?"required":""}></div>`;
  }).join("");
}

async function refreshEntries(c) {
  const items = await listCollection(c.collection);
  const query = (document.querySelector("#search")?.value || "").toLowerCase();
  const filtered = items.filter((item) => JSON.stringify(item).toLowerCase().includes(query));
  document.querySelector("#entries").innerHTML = filtered.length ? filtered.map((item) => `
    <div class="list-row">
      <span class="list-row-copy"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.category || c.category)} · ${escapeHtml(item.detail || Object.entries(item).filter(([key])=>!["id","title","category","detail","date","createdAt"].includes(key)).map(([,value])=>value).filter(Boolean).join(" · "))} · ${item.date ? new Date(item.date).toLocaleDateString() : ""}</small></span>
      <button class="button button-secondary" type="button" data-edit="${escapeHtml(item.id)}">Edit</button>
      <button class="button button-secondary button-danger" type="button" data-delete="${escapeHtml(item.id)}">Delete</button>
    </div>`).join("") : '<div class="empty-state">No entries yet.</div>';
  filtered.forEach((item) => {
    const row = [...document.querySelectorAll("[data-edit]")].find((button) => button.dataset.edit === item.id);
  });
  document.querySelectorAll("[data-edit]").forEach((button) => button.addEventListener("click", () => {
    const item = filtered.find((entry) => entry.id === button.dataset.edit);
    if (!item) return;
    c.fields.forEach((field) => {
      const input = document.querySelector(`[name="${field}"]`);
      if (input) input.value = item[field] || "";
    });
    document.querySelector("#entry-form").dataset.editId = item.id;
    document.querySelector("#save-entry").textContent = "Save changes";
  }));
  document.querySelectorAll("[data-delete]").forEach((button) => button.addEventListener("click", async () => {
    if (!confirm("Delete this entry?")) return;
    await deleteCollectionItem(c.collection, button.dataset.delete);
    toast("Entry deleted.");
    await refreshEntries(c);
  }));
}
