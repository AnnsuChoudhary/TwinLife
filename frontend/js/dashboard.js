import { renderAppShell, initials, toast } from "./app-core.js";
import { requireAuth, getSession, logout } from "./auth.js";
import { getProfile, listCollection } from "./data-store.js";

const user = await requireAuth();
renderAppShell("overview", "Overview");
window.addEventListener("twinlife:logout", logout);

const profile = await getProfile();
const session = await getSession();
const name = profile.fullName || session?.displayName || session?.email?.split("@")[0] || "TwinLife user";
document.querySelector("#sidebar-name").textContent = name;
document.querySelector("#sidebar-avatar").textContent = initials(name);

const fields = ["fullName","dateOfBirth","gender","phone","bloodGroup","height","weight","emergencyContact","emergencyPhone"];
const completed = fields.filter((key) => profile[key]).length;
const percentage = Math.round((completed / fields.length) * 100);
const timeline = await listCollection("timeline");
const reports = await listCollection("reports");

document.querySelector("#page-content").innerHTML = `
  <section class="page-header">
    <div><p class="eyebrow">PERSONAL HEALTH WORKSPACE</p><h1>Welcome, ${name.split(" ")[0]}.</h1><p>Your health information at a glance.</p></div>
  </section>
  <section class="overview-grid">
    <article class="card completion-card">
      <div class="card-heading"><div><p class="card-label">PROFILE SNAPSHOT</p><h2>Profile completion</h2></div></div>
      <div class="completion-body"><div class="completion-ring"><span><strong>${percentage}</strong><small>%</small></span></div>
        <div><strong class="body-title">${percentage === 100 ? "Profile complete" : "Keep building your profile"}</strong><p class="muted-copy">Complete the remaining details for a clearer health picture.</p>
        <a class="text-link" href="/profile.html">Edit profile →</a></div>
      </div>
    </article>
    <article class="card activity-card">
      <div class="card-heading"><div><p class="card-label">HEALTH TWIN</p><h2>Medical overview</h2></div></div>
      <div class="activity-total"><strong>${profile.bloodGroup || "—"}</strong><span>Blood group</span></div>
      <a class="text-link" href="/health-twin.html">Open Health Twin →</a>
    </article>
    <article class="card documents-card">
      <div class="card-heading"><div><p class="card-label">YOUR RECORDS</p><h2>Recent reports</h2></div></div>
      <div class="report-total"><strong>${String(reports.length).padStart(2,"0")}</strong><span>saved documents</span></div>
      <a class="text-link" href="/reports.html">Browse reports →</a>
    </article>
  </section>
  <section class="section-grid lower-grid">
    <article class="card twin-card"><div class="section-heading"><div><p class="card-label">RECENT ACTIVITY</p><h2>Health timeline</h2></div></div>
      <div class="data-list">${timeline.slice(0,5).map((item)=>`<div class="list-row"><span class="list-row-copy"><strong>${item.title}</strong><small>${item.category} · ${new Date(item.date || item.createdAt).toLocaleDateString()}</small></span></div>`).join("") || '<div class="empty-state">No health activity yet.</div>'}</div>
    </article>
    <article class="card emergency-card"><div class="emergency-heading"><div><p class="card-label">EMERGENCY HUB</p><h2>Important information</h2></div></div>
      <div class="emergency-details"><div><small>Contact</small><strong>${profile.emergencyContact || "Not set"}</strong></div><div><small>Phone</small><strong>${profile.emergencyPhone || "Not set"}</strong></div></div>
      <a class="text-link" href="/emergency.html">View emergency card →</a>
    </article>
  </section>`;
