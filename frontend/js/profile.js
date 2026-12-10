import { renderAppShell, initials, toast } from "./app-core.js";
import { requireAuth, getSession, logout } from "./auth.js";
import { getProfile, saveProfile } from "./data-store.js";

await requireAuth();
renderAppShell("overview", "My Profile");
window.addEventListener("twinlife:logout", logout);

const profile = await getProfile();
const session = await getSession();
const name = profile.fullName || session?.displayName || "";
document.querySelector("#sidebar-name").textContent = name || "TwinLife user";
document.querySelector("#sidebar-avatar").textContent = initials(name);

document.querySelector("#page-content").innerHTML = `
<section class="page-header"><div><p class="eyebrow">ACCOUNT SETTINGS</p><h1>My Profile</h1><p>Update your personal and emergency information.</p></div></section>
<section class="card" style="padding:20px">
  <form id="profile-form">
    <div class="form-grid">
      ${field("fullName","Full name","text",profile.fullName || "")}
      ${field("dateOfBirth","Date of birth","date",profile.dateOfBirth || "")}
      ${selectField("gender","Gender",["","Female","Male","Non-binary","Prefer not to say"],profile.gender || "")}
      ${field("phone","Phone number","tel",profile.phone || "")}
      ${selectField("bloodGroup","Blood group",["","A+","A-","B+","B-","AB+","AB-","O+","O-"],profile.bloodGroup || "")}
      ${field("height","Height (cm)","number",profile.height || "")}
      ${field("weight","Weight (kg)","number",profile.weight || "")}
      ${field("emergencyContact","Emergency contact","text",profile.emergencyContact || "")}
      ${field("emergencyPhone","Emergency phone","tel",profile.emergencyPhone || "")}
    </div>
    <div style="margin-top:18px"><button class="button button-primary" type="submit">Save profile</button></div>
  </form>
</section>`;

function field(id,label,type,value) {
  return `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" value="${String(value).replaceAll('"',"&quot;")}"></div>`;
}
function selectField(id,label,options,value) {
  return `<div class="field"><label for="${id}">${label}</label><select id="${id}" name="${id}">${options.map((option)=>`<option ${option===value?"selected":""} value="${option}">${option||"Not specified"}</option>`).join("")}</select></div>`;
}

document.querySelector("#profile-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  const button = event.currentTarget.querySelector("[type=submit]");
  button.disabled = true;
  try {
    await saveProfile(data);
    document.querySelector("#sidebar-name").textContent = data.fullName || "TwinLife user";
    document.querySelector("#sidebar-avatar").textContent = initials(data.fullName);
    toast("Profile saved.");
  } catch (error) { toast(error.message || "Could not save profile."); }
  finally { button.disabled = false; }
});
