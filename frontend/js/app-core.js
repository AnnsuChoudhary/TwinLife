const sidebarMarkup = (active) => `
<aside class="sidebar" id="sidebar" aria-label="Main navigation">
  <a class="brand" href="/dashboard.html" aria-label="TwinLife home">
    <span class="brand-mark" aria-hidden="true">t</span><span>TwinLife</span>
  </a>
  <div class="workspace-label">WORKSPACE</div>
  <nav class="primary-nav">
    ${[
      ["overview", "/dashboard.html", "⌂", "Overview"],
      ["health-twin", "/health-twin.html", "◉", "Health Twin"],
      ["reports", "/reports.html", "▤", "Reports"],
      ["nutrition", "/nutrition.html", "◇", "Nutrition"],
      ["fitness", "/fitness.html", "⌁", "Fitness"],
      ["timeline", "/timeline.html", "◷", "Health Timeline"],
      ["emergency", "/emergency.html", "+", "Emergency Hub"],
    ].map(([key, href, icon, label]) =>
      `<a class="nav-link ${active === key ? "is-active" : ""}" href="${href}" ${active === key ? 'aria-current="page"' : ""}>
        <span class="nav-icon" aria-hidden="true">${icon}</span><span>${label}</span>
      </a>`
    ).join("")}
  </nav>
  <div class="sidebar-bottom">
    <div class="profile-chip">
      <span class="avatar" id="sidebar-avatar" aria-hidden="true">TL</span>
      <span class="profile-copy"><strong id="sidebar-name">TwinLife user</strong><span>My workspace</span></span>
    </div>
    <div class="sidebar-profile-actions">
      <a href="/profile.html">My Profile</a>
      <button type="button" id="sidebar-logout">Logout</button>
    </div>
  </div>
</aside>`;

export function renderAppShell(active, title = "") {
  const shell = document.querySelector("[data-app-shell]");
  if (!shell) return;
  shell.innerHTML = `
    ${sidebarMarkup(active)}
    <main class="main-content">
      <header class="topbar">
        <button class="menu-toggle" id="menu-toggle" type="button" aria-controls="sidebar" aria-expanded="false" aria-label="Open navigation">
          <span></span><span></span><span></span>
        </button>
        <div class="breadcrumbs"><span>Workspace</span><span aria-hidden="true">/</span><strong>${title}</strong></div>
        <div class="topbar-actions"><span class="demo-pill"><span aria-hidden="true"></span> Private data</span></div>
      </header>
      <div class="page-content" id="page-content"></div>
    </main>`;

  const sidebar = document.querySelector("#sidebar");
  const menuToggle = document.querySelector("#menu-toggle");
  menuToggle.addEventListener("click", () => {
    const open = sidebar.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      sidebar.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
  document.querySelector("#sidebar-logout")?.addEventListener("click", async () => {
    window.dispatchEvent(new CustomEvent("twinlife:logout"));
  });
}

export function toast(message) {
  let node = document.querySelector(".toast");
  if (!node) {
    node = document.createElement("div");
    node.className = "toast";
    document.body.appendChild(node);
  }
  node.textContent = message;
  node.classList.add("is-visible");
  clearTimeout(node._timer);
  node._timer = setTimeout(() => node.classList.remove("is-visible"), 3200);
}

export function initials(name) {
  return String(name || "TwinLife")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase()).join("") || "TL";
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
