const API = "/api";

// API base override for Slate deployments (static SPA, no same-origin
// server): stored in localStorage, editable on the login card. Empty =
// same-origin /api (local dev server or the site's /admin proxy).
function apiBase() {
  return (localStorage.getItem("samithi_api_base") || window.SAMITHI_API_BASE || "").replace(/\/$/, "");
}
function apiUrl(path) {
  return apiBase() + API + path;
}

// Session state. sessionMode = function-style login (multi-tenant SaaS);
// legacy = shared ADMIN_TOKEN prompt (old standalone server compat).
let session = null; // {token, samithi_id, name, role} | null
let sessionMode = false;
let legacyMode = false;
let authed = false;
let activeSamithi = null; // owner picks a samithi context; convenors fixed

try {
  const saved = JSON.parse(sessionStorage.getItem("samithi_session") || "null");
  if (saved && saved.token) {
    session = saved;
    sessionMode = true;
    authed = true;
    if (session.role !== "owner") activeSamithi = session.samithi_id || null;
    else activeSamithi = sessionStorage.getItem("samithi_active_samithi") || null;
  }
} catch {}

function setActiveSamithi(slug) {
  activeSamithi = slug;
  if (slug) sessionStorage.setItem("samithi_active_samithi", slug);
  else sessionStorage.removeItem("samithi_active_samithi");
}

function saveSession(s) {
  session = s;
  if (s) sessionStorage.setItem("samithi_session", JSON.stringify(s));
  else sessionStorage.removeItem("samithi_session");
}

function clearSession() {
  saveSession(null);
  sessionMode = false;
  legacyMode = false;
  authed = false;
  setActiveSamithi(null);
  store = {};
  render();
}

function isOwner() {
  return !!(sessionMode && session && session.role === "owner");
}

// Personal-data collections are excluded from the public /api/site aggregate
// (server-side security) — the CMS loads them individually with the token.
const PRIVATE_COLLECTIONS = ["members", "balvikas"];

// Every view the console can open. `hint` says what the section changes on the
// public website (shown on the dashboard cards); `site` is where it appears.
const COLLECTIONS = [
  { name: "events", label: "Upcoming Events", addLabel: "Add Event", icon: "📅", group: "Website content", hint: "Festival banners and dated programs on the homepage.", site: "Home → Upcoming Events" },
  { name: "services", label: "Weekly Services", addLabel: "Add Service", icon: "🤝", group: "Website content", hint: "Regular activities with timings, venue and contact details.", site: "Home → Services" },
  { name: "coordinators", label: "Coordinators", addLabel: "Add Coordinator", icon: "👥", group: "Website content", hint: "The seva council shown on the homepage.", site: "Home → Coordinators" },
  { name: "gallery", label: "Gallery Folders", addLabel: "Add Gallery Folder", icon: "🖼️", group: "Website content", hint: "Photo folders, covers and captions.", site: "Gallery pages" },
  { name: "homegallery", label: "Homepage Memories", addLabel: "Add Homepage Memory", icon: "🏠", group: "Website content", hint: "The photos in the homepage Memories strip.", site: "Home → Memories" },
  { name: "about", label: "About Content", addLabel: "Add About Section", icon: "📄", group: "Website content", hint: "Core-activity text shown in the About section.", site: "Home → About" },
  { name: "content", label: "Page Content", addLabel: "Add Text Override", icon: "✏️", group: "Website content", hint: "Headings, descriptions and button labels shown across the public site.", site: "Every page" },
  { name: "stats", label: "Counters & Stats", addLabel: "Add Counter", icon: "📊", group: "Numbers", hint: "The four counters under the hero.", site: "Home → hero counters" },
  { name: "activities", label: "Activity Levels", addLabel: "Add Activity Level", icon: "📈", group: "Numbers", hint: "Legacy percentage data. The bar section is not shown on the current homepage.", site: "Not published" },
  { name: "members", label: "Members", addLabel: "Add Member", icon: "🧑‍🤝‍🧑", group: "People", hint: "Internal member records. Never shown on the public site.", site: "Private" },
  { name: "balvikas", label: "Balvikas Children", addLabel: "Add Child Record", icon: "🧒", group: "People", hint: "Internal children records. Never shown on the public site.", site: "Private" },
  { name: "siteconfig", label: "Site Settings", addLabel: "Edit Site Settings", icon: "⚙️", group: "Settings", hint: "Name, address, phone, email, map, social links and navigation.", site: "Header, footer and contact" },
];

// Every Page Content key the website reads, grouped by where it appears.
// The list only powers suggestions and labels - keys stay free text, so new
// ones can be added without changing the admin.
const CONTENT_CATALOG = [
  ["Hero", [["home.hero.welcome", "Welcome line"], ["home.hero.summary", "Intro paragraph"], ["home.hero.cta.primary", "Main button"], ["home.hero.cta.secondary", "Balvikas button"], ["home.hero.trust.location", "Location chip"], ["home.hero.trust.free", "Free chip"], ["home.hero.trust.welcome", "Welcome chip"]]],
  ["Upcoming Events", [["home.events.eyebrow", "Eyebrow"], ["home.events.title", "Title"], ["home.events.description", "Description"]]],
  ["Regular Activities", [["home.services.eyebrow", "Eyebrow"], ["home.services.title", "Title"], ["home.services.description", "Description"]]],
  ["This Week", [["home.thisweek.eyebrow", "Eyebrow"], ["home.thisweek.title", "Title"], ["home.thisweek.description", "Description"]]],
  ["Memories", [["home.memories.eyebrow", "Eyebrow"], ["home.memories.title", "Title"], ["home.memories.cta", "Gallery button"]]],
  ["Balvikas highlight", [["home.balvikas.eyebrow", "Eyebrow"], ["home.balvikas.title", "Title"], ["home.balvikas.description", "Description"], ["home.balvikas.cta", "Button"], ["home.balvikas.bullet.1", "Bullet 1"], ["home.balvikas.bullet.2", "Bullet 2"], ["home.balvikas.bullet.3", "Bullet 3"], ["home.balvikas.bullet.4", "Bullet 4"], ["home.balvikas.excellence.title", "Excellence card title"], ["home.balvikas.excellence.text", "Excellence card text"]]],
  ["Coordinators", [["home.coordinators.eyebrow", "Eyebrow"], ["home.coordinators.title", "Title"], ["home.coordinators.description", "Description"]]],
  ["Contact", [["home.contact.eyebrow", "Eyebrow"], ["home.contact.title", "Title"], ["home.contact.description", "Description"]]],
  ["About", [["home.about.title", "Title"], ["home.about.intro", "Intro paragraph"], ["home.about.mission", "Mission"], ["home.about.join", "Join-in paragraph"], ["home.about.values", "Values heading"], ["home.about.value.truth.title", "Truth · title"], ["home.about.value.truth.line", "Truth · line"], ["home.about.value.right-conduct.title", "Right Conduct · title"], ["home.about.value.right-conduct.line", "Right Conduct · line"], ["home.about.value.peace.title", "Peace · title"], ["home.about.value.peace.line", "Peace · line"], ["home.about.value.love.title", "Love · title"], ["home.about.value.love.line", "Love · line"], ["home.about.value.non-violence.title", "Non-Violence · title"], ["home.about.value.non-violence.line", "Non-Violence · line"]]],
  ["Footer", [["home.footer.note", "Footer note"]]],
  ["Gallery page", [["gallery.index.eyebrow", "Eyebrow"], ["gallery.index.title", "Title"], ["gallery.index.description", "Description"]]],
].map(([group, keys]) => ({ group, keys: keys.map(([key, label]) => ({ key, label })) }));

const CONTENT_INDEX = CONTENT_CATALOG.flatMap((g) => g.keys.map((k) => ({ ...k, group: g.group })));
const contentInfo = (key) => CONTENT_INDEX.find((e) => e.key === key) || null;
const CONTENT_KEY_SUGGESTIONS = CONTENT_INDEX.map((e) => ({ value: e.key, label: `${e.group} · ${e.label}` }));

// Homepage order -> the admin sections that control each block. Rendered on
// the dashboard so an admin can start from "where does this appear?".
const WEBSITE_MAP = [
  { section: "Hero & welcome", where: "Samithi name, tagline, welcome text and buttons", targets: ["siteconfig", "content"] },
  { section: "This Week", where: "Recurring activities and dated programmes", targets: ["services", "events"] },
  { section: "Upcoming Events", where: "Festival banner and event cards", targets: ["events"] },
  { section: "Regular Activities", where: "The activity cards and their descriptions", targets: ["services"] },
  { section: "Balvikas highlight", where: "Teaser text and its button", targets: ["content"] },
  { section: "About & Five Values", where: "Story, mission, activity points and values", targets: ["about", "content"] },
  { section: "Memories", where: "Homepage photo strip", targets: ["homegallery"] },
  { section: "Coordinators", where: "The seva council members", targets: ["coordinators"] },
  { section: "Counters", where: "Numbers shown below Coordinators", targets: ["stats"] },
  { section: "Contact", where: "Phone, email, map, form and FAQ", targets: ["siteconfig", "content"] },
  { section: "Footer", where: "Footer note, social links and navigation", targets: ["siteconfig", "content"] },
];

// One-line guidance shown at the top of each collection page.
const EDIT_TIPS = {
  events: "Past events hide themselves automatically. For a multi-day programme, set Ends to the last day so the full range is shown.",
  services: "The recurring schedule (day, time, venue) is what powers the This Week list.",
  coordinators: "A photo is optional; name and role are what visitors see first.",
  gallery: "The album with the most photos becomes the featured album on the gallery page.",
  homegallery: "These photos form the Memories strip. Keep captions short.",
  about: "Each point appears in the About section; the heading is shown above them.",
  stats: "Counters appear under the Coordinators section on the homepage.",
  activities: "Legacy data. The percentage-bar section was removed from the homepage, so these rows are not published anywhere.",
  content: "Override any heading or paragraph. Leave a value blank (or delete the row) to use the built-in text.",
  siteconfig: "Identity, contact details, social links and the navigation order for the whole site.",
  members: "Private records - never shown on the public website.",
  balvikas: "Private child records - never shown on the public website.",
};

// Pseudo-views: rendered by dedicated screens, never saved as collections.
const PSEUDO_VIEWS = [
  { name: "owner", label: "Owner Console", icon: "👑", group: "Admin", pseudo: true, ownerOnly: true },
  { name: "account", label: "Account", icon: "👤", group: "Admin", pseudo: true },
];

function allViews() {
  return COLLECTIONS.concat(PSEUDO_VIEWS);
}

function findView(name) {
  return allViews().find((c) => c.name === name);
}

let store = {};
let activeCollection = null; // null = dashboard
let dirty = false;

const $ = (sel) => document.querySelector(sel);
const el = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  attrs = attrs || {};
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null) node.setAttribute(k, v);
  }
  for (const c of children) {
    if (c === null || c === undefined) continue;
    node.append(c.nodeType ? c : document.createTextNode(c));
  }
  return node;
};

function toast(msg, type = "ok") {
  document.querySelectorAll(".toast").forEach((old) => old.remove());
  const t = el("div", { class: `toast ${type}` }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), 2800);
}

async function getToken() {
  let token = sessionStorage.getItem("samithi_admin_token") || "";
  if (!token) {
    token = window.prompt("Enter admin token:") || "";
    token = token.trim();
    if (token) sessionStorage.setItem("samithi_admin_token", token);
  }
  return token;
}

function authHeaders(extra = {}) {
  // Session transport: X-Session-Token. NEVER Authorization: Bearer — the
  // Catalyst gateway intercepts Bearer as its own OAuth and 401s.
  if (sessionMode && session && session.token) {
    return { ...extra, "X-Session-Token": session.token };
  }
  const token = sessionStorage.getItem("samithi_admin_token") || "";
  return token ? { ...extra, Authorization: `Bearer ${token}` } : extra;
}

async function api(path, opts = {}, retried = false) {
  const res = await fetch(apiUrl(path), {
    ...opts,
    headers: { "Content-Type": "application/json", ...authHeaders(opts.headers || {}) },
  });
  if (res.status === 401 && !retried) {
    if (sessionMode) {
      // Session died server-side (or was never valid here): back to login.
      clearSession();
      throw new Error("401 Session expired — please sign in again");
    }
    sessionStorage.removeItem("samithi_admin_token");
    const token = await getToken();
    if (token) return api(path, opts, true);
  }
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      if (body && body.error) detail = body.error;
    } catch {}
    const err = new Error(`${res.status} ${detail}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// Sign in with convenor credentials. Throws on failure; on legacy servers
// without /auth/login (404) the caller falls back to the token prompt.
async function doLogin(login, password) {
  let res;
  try {
    res = await fetch(apiUrl("/auth/login"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login, password }),
    });
  } catch {
    throw new Error("Server unreachable — is it running?");
  }
  if (res.status === 404) {
    const err = new Error("legacy server");
    err.status = 404;
    throw err;
  }
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      if (body && body.error) detail = body.error;
    } catch {}
    throw new Error(`${res.status} ${detail}`);
  }
  const data = await res.json();
  saveSession({ token: data.token, samithi_id: data.samithi_id || "", name: data.name || login, role: data.role || "convenor" });
  sessionMode = true;
  legacyMode = false;
  authed = true;
  activeSamithi = data.role === "owner" ? null : data.samithi_id || null;
  sessionStorage.removeItem("samithi_active_samithi");
}

// Sign-in screen: convenor login first, API base configurable for Slate.
function renderLogin(view) {
  const card = el("div", { class: "login-card" });
  card.append(
    el("aside", { class: "login-brand" },
      el("img", { class: "login-logo", src: "/_ui/img/sssso-emblem-192.png", alt: "", width: "64", height: "64" }),
      el("p", { class: "login-eyebrow" }, "Sri Sathya Sai Seva Organisations"),
      el("h3", null, "Samithi Content Studio"),
      el("p", { class: "login-brand-sub" }, "Valasaravakkam Samithi · Chennai Metro West"),
      el("ul", { class: "login-points" },
        el("li", null, "Events, services, coordinators and galleries"),
        el("li", null, "Live preview before you publish"),
        el("li", null, "One-click publish to the website")),
      el("p", { class: "login-brand-foot" }, "Love All · Serve All · Help Ever · Hurt Never")
    )
  );
  const form = el("div", { class: "login-form" });
  form.append(
    el("div", { class: "login-form-head" },
      el("p", { class: "login-eyebrow" }, "Welcome back"),
      el("h3", null, "Sign in"),
      el("p", null, "Use the login issued by your Samithi."))
  );
  const errBox = el("div", { class: "login-error", role: "alert", style: { display: "none" } });
  const loginInput = el("input", { type: "text", name: "login", placeholder: "e.g. owner", autocomplete: "username" });
  const passInput = el("input", { type: "password", name: "password", placeholder: "Your password", autocomplete: "current-password" });
  const passToggle = el("button", {
    type: "button",
    class: "password-toggle",
    "aria-label": "Show password",
    onclick: () => {
      const show = passInput.type === "password";
      passInput.type = show ? "text" : "password";
      passToggle.textContent = show ? "Hide" : "Show";
      passToggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
    },
  }, "Show");
  const baseInput = el("input", {
    type: "text",
    placeholder: "https://…/server/site-api/execute",
    value: localStorage.getItem("samithi_api_base") || "",
  });
  const baseState = el("p", { class: "login-api-state" });
  const paintBaseState = () => {
    const v = baseInput.value.trim().replace(/\/$/, "");
    baseState.textContent = v
      ? `Requests go to ${v}`
      : "Empty = same origin (the server this page came from).";
  };
  baseInput.addEventListener("input", paintBaseState);
  paintBaseState();
  const baseDetails = el("details", { class: "login-advanced" },
    el("summary", null, "Connection settings"),
    el("div", { class: "field" },
      el("label", null, "API server"),
      baseInput,
      baseState));
  const submit = async () => {
    errBox.style.display = "none";
    const login = loginInput.value.trim();
    const password = passInput.value;
    if (!login || !password) {
      errBox.textContent = "Enter your login id and password.";
      errBox.style.display = "block";
      return;
    }
    localStorage.setItem("samithi_api_base", baseInput.value.trim().replace(/\/$/, ""));
    submitBtn.disabled = true;
    submitBtn.textContent = "Signing in…";
    try {
      await doLogin(login, password);
    } catch (e) {
      if (e.status === 404) {
        // Legacy standalone server without /auth/* — fall back to token prompt.
        submitBtn.disabled = false;
        submitBtn.textContent = "Sign In";
        legacyMode = true;
        try {
          const token = await getToken();
          if (!token) {
            errBox.textContent = "Sign-in cancelled.";
            errBox.style.display = "block";
            return;
          }
          authed = true;
          await loadAll();
          buildNav();
          render();
          updateUndoRedoButtons();
          toast("✅ Signed in (legacy token mode)");
          const s = $("#save-state");
          if (s) { s.textContent = ""; s.className = "save-state"; }
        } catch (err2) {
          errBox.textContent = "Failed to load: " + err2.message;
          errBox.style.display = "block";
        }
        return;
      }
      errBox.textContent = "Sign-in failed: " + e.message;
      errBox.style.display = "block";
      submitBtn.disabled = false;
      submitBtn.textContent = "Sign In";
      return;
    }
    try {
      if (isOwner() && !activeSamithi) {
        // Owner picks a samithi context after signing in.
        buildNav();
        selectCollection("owner");
        updateUndoRedoButtons();
        toast(`✅ Signed in as ${session.name} (owner)`);
        return;
      }
      await loadAll();
      buildNav();
      render();
      updateUndoRedoButtons();
      toast(`✅ Signed in as ${session.name}`);
    } catch (e) {
      errBox.textContent = "Failed to load: " + e.message;
      errBox.style.display = "block";
      submitBtn.disabled = false;
      submitBtn.textContent = "Sign In";
    }
  };
  const submitBtn = el("button", { class: "btn btn-primary login-submit", onclick: submit }, "Sign In");
  const onKey = (e) => { if (e.key === "Enter") submit(); };
  loginInput.addEventListener("keydown", onKey);
  passInput.addEventListener("keydown", onKey);
  form.append(
    el("div", { class: "field" }, el("label", null, "Login id"), loginInput),
    el("div", { class: "field" }, el("label", null, "Password"), el("div", { class: "password-wrap" }, passInput, passToggle)),
    errBox,
    submitBtn,
    baseDetails,
    el("p", { class: "login-foot" }, "No public signup · access is limited to authorised Samithi users.")
  );
  card.append(form);
  view.append(el("div", { class: "login-shell" }, card));
  setTimeout(() => loginInput.focus(), 50);
}

async function loadAll() {
  if (sessionMode) {
    // Multi-tenant SaaS path: one tenant payload per session (owner picks a
    // samithi context first — without it there is nothing to load).
    if (isOwner() && !activeSamithi) {
      store = {};
      undoStack = [];
      redoStack = [];
      buildNav();
      render();
      updateUndoRedoButtons();
      return;
    }
    const q = isOwner() ? `?samithi=${encodeURIComponent(activeSamithi)}` : "";
    const data = await api(`/content${q}`);
    store = data;
    undoStack = [];
    redoStack = [];
    buildNav();
    render();
    updateUndoRedoButtons();
    return;
  }
  const data = await api("/site");
  store = data;
  // Fetch private collections separately (token-gated server-side). A 401
  // here means the token wasn't accepted — keep the UI usable with empty
  // lists rather than blanking the dashboard.
  for (const name of PRIVATE_COLLECTIONS) {
    if (!Array.isArray(store[name])) {
      try {
        const list = await api(`/${name}`);
        store[name] = Array.isArray(list) ? list : [];
      } catch {
        store[name] = store[name] || [];
      }
    }
  }
  undoStack = [];
  redoStack = [];
  buildNav();
  render();
  updateUndoRedoButtons();
}

/* ================================================================
   Navigation
   ================================================================ */

/** Sidebar chip: which samithi's live content is loaded, and from where. */
function updateLiveSource() {
  const label = $("#live-source-label");
  const chip = $("#live-source");
  if (!label || !chip) return;
  const name = store.samithi?.name || store.siteconfig?.siteConfig?.name || "Samithi";
  label.textContent =
    authed && isOwner() && !activeSamithi
      ? "No samithi selected"
      : authed
        ? `Live · ${name}`
        : "Live content";
  const origin = apiBase() || window.location.origin;
  chip.title = `Content is loaded from the live store at ${origin}. Use ↻ to reload it.`;
}

function buildNav() {
  const nav = $("#nav");
  nav.innerHTML = "";
  updateLiveSource();

  // Dashboard button
  const dashBtn = el(
    "button",
    {
      class: `nav-item ${activeCollection === null ? "active" : ""}`,
      onclick: () => selectCollection(null),
    },
    el("span", { class: "nav-num", "aria-hidden": "true" }, "00"),
    el("span", { class: "nav-icon" }, "📊"),
    el("span", { class: "nav-label" }, "Dashboard")
  );
  nav.append(dashBtn);

  // Group by category (owner console only visible to owners when signed in)
  const groups = {};
  const visible = COLLECTIONS.concat(
    PSEUDO_VIEWS.filter((c) => {
      if (c.ownerOnly && !isOwner()) return false;
      if (!authed) return false;
      return true;
    })
  );
  for (const c of visible) {
    if (!groups[c.group]) groups[c.group] = [];
    groups[c.group].push(c);
  }

  let navNum = 0;
  for (const [groupName, items] of Object.entries(groups)) {
    nav.append(el("div", { class: "nav-section-label" }, groupName));
    for (const c of items) {
      navNum += 1;
      const count = Array.isArray(store[c.name]) ? store[c.name].length : null;
      nav.append(
        el(
          "button",
          {
            class: `nav-item ${activeCollection === c.name ? "active" : ""}`,
            title: c.hint || c.label,
            onclick: () => selectCollection(c.name),
          },
          el("span", { class: "nav-num", "aria-hidden": "true" }, String(navNum).padStart(2, "0")),
          el("span", { class: "nav-icon" }, c.icon),
          el("span", { class: "nav-label" }, c.label),
          count !== null ? el("span", { class: "count" }, String(count)) : null
        )
      );
    }
  }
}

function selectCollection(name) {
  activeCollection = name;
  searchQuery = "";
  sortBy = "default";
  selectedItems = new Set();
  $("#sidebar").classList.remove("open");
  const backdrop = $("#sidebar-backdrop");
  if (backdrop) backdrop.classList.remove("visible");
  buildNav();
  render();
  // Close quick-add dropdown
  const dd = $("#quick-add-dropdown");
  if (dd) dd.classList.remove("open");
}

/* ================================================================
   Render
   ================================================================ */

let currentViewMode = localStorage.getItem("admin-view-mode") || "list";

function render() {
  document.body.classList.toggle("auth-screen", !authed);
  updateBreadcrumb();
  // #page-title was removed from the markup (breadcrumb shows location);
  // guard keeps this safe if the element ever returns.
  const pageTitle = $("#page-title");
  const view = $("#view");
  view.innerHTML = "";
  if (!authed) {
    if (pageTitle) pageTitle.textContent = "Sign in";
    renderLogin(view);
    updateQuickAdd();
    return;
  }
  if (activeCollection === null) {
    if (pageTitle) pageTitle.textContent = "Dashboard";
    renderDashboard(view);
  } else if (activeCollection === "owner") {
    if (!isOwner()) {
      selectCollection(null);
      return;
    }
    if (pageTitle) pageTitle.textContent = "Owner Console";
    renderOwner(view);
  } else if (activeCollection === "account") {
    if (pageTitle) pageTitle.textContent = "Account";
    renderAccount(view);
  } else {
    const meta = findView(activeCollection);
    if (pageTitle) pageTitle.textContent = meta ? meta.label : "";
    if (activeCollection === "siteconfig") renderSiteConfig(view);
    else renderCollection(view, activeCollection, meta);
  }
  updateQuickAdd();
}

function updateBreadcrumb() {
  const bc = $("#breadcrumb");
  if (!bc) return;
  bc.innerHTML = "";
  bc.append(el("span", { class: "breadcrumb-home", onclick: () => selectCollection(null), style: { cursor: "pointer" } }, "Dashboard"));
  if (activeCollection) {
    const meta = findView(activeCollection);
    bc.append(el("span", { class: "breadcrumb-sep" }, "/"));
    bc.append(el("span", { class: "breadcrumb-current" }, meta ? meta.label : activeCollection));
  }
}

function updateQuickAdd() {
  const dd = $("#quick-add-dropdown");
  if (!dd) return;
  dd.innerHTML = "";
  const addable = COLLECTIONS.filter((c) => !c.pseudo && c.name !== "siteconfig" && c.name !== "stats" && c.name !== "activities");
  for (const c of addable) {
    dd.append(
      el(
        "button",
        { class: "quick-add-item", onclick: () => { dd.classList.remove("open"); editItem(c.name, null); } },
        el("span", { class: "qai-icon" }, c.icon),
        c.addLabel || `Add ${c.label}`
      )
    );
  }
}

/* ================================================================
   Dashboard Overview
   ================================================================ */

function dashboardSection(title, subtitle) {
  return el(
    "div",
    { class: "dashboard-section-head" },
    el("h3", { class: "dashboard-section-title" }, title),
    subtitle ? el("p", { class: "dashboard-section-sub" }, subtitle) : null
  );
}

/** One card per manageable area: what it is, what it changes, how many items. */
function manageCard(c) {
  const items = Array.isArray(store[c.name]) ? store[c.name].length : null;
  const isPrivate = c.site === "Private";
  return el(
    "button",
    { class: "manage-card", type: "button", onclick: () => selectCollection(c.name) },
    el("span", { class: "manage-icon", "aria-hidden": "true" }, c.icon),
    el(
      "span",
      { class: "manage-body" },
      el(
        "span",
        { class: "manage-title" },
        c.label,
        items !== null ? el("span", { class: "manage-count" }, String(items)) : null
      ),
      el("span", { class: "manage-hint" }, c.hint || ""),
      c.site
        ? el(
            "span",
            { class: `manage-site ${isPrivate ? "is-private" : ""}` },
            isPrivate ? "🔒 Private — not published" : `On the site: ${c.site}`
          )
        : null,
      el("span", { class: "manage-open" }, "Open section")
    ),
    el("span", { class: "manage-arrow", "aria-hidden": "true" }, "→")
  );
}

function renderDashboard(view) {
  const sc = store.siteconfig?.siteConfig || {};
  const countOf = (n) => (Array.isArray(store[n]) ? store[n].length : 0);
  const liveEvents = (store.events || []).filter(
    (e) => e.startsAt && new Date(e.endsAt || e.startsAt).getTime() >= Date.now()
  ).length;
  const photos =
    (store.gallery || []).reduce((a, g) => a + (g.images?.length || 0), 0) + countOf("homegallery");
  const totalLive = ["events", "services", "coordinators", "gallery", "homegallery", "about"].reduce(
    (a, n) => a + countOf(n),
    0
  );

  view.append(
    el(
      "div",
      { class: "dashboard-hero" },
      el(
        "div",
        { class: "dashboard-hero-copy" },
        el("p", { class: "dashboard-eyebrow" }, "Content studio"),
        el("h2", { class: "dashboard-title" }, "Welcome back"),
        el(
          "p",
          { class: "dashboard-sub" },
          "Pick a section below, edit with a live preview beside the form, then publish — the website updates itself."
        ),
        el(
          "div",
          { class: "dash-stats" },
          el("div", { class: "dash-stat" }, el("b", null, String(totalLive)), el("span", null, "Live items")),
          el("div", { class: "dash-stat" }, el("b", null, String(liveEvents)), el("span", null, "Upcoming events")),
          el("div", { class: "dash-stat" }, el("b", null, String(photos)), el("span", null, "Photos")),
          el(
            "div",
            { class: "dash-stat" },
            el("b", null, String(countOf("members") + countOf("balvikas"))),
            el("span", null, "Private records")
          )
        )
      ),
      el(
        "button",
        { class: "btn btn-ghost dashboard-hero-btn", onclick: () => selectCollection("siteconfig") },
        "Site settings →"
      )
    )
  );

  view.append(
    el(
      "div",
      { class: "workflow-strip", "aria-label": "Publishing workflow" },
      el(
        "div",
        { class: "workflow-step" },
        el("span", { class: "workflow-num" }, "1"),
        el("div", null, el("strong", null, "Pick a section"), el("p", null, "Events, services, photos, people…"))
      ),
      el("span", { class: "workflow-arrow", "aria-hidden": "true" }, "→"),
      el(
        "div",
        { class: "workflow-step" },
        el("span", { class: "workflow-num" }, "2"),
        el("div", null, el("strong", null, "Edit & preview"), el("p", null, "See exactly how it looks on the site."))
      ),
      el("span", { class: "workflow-arrow", "aria-hidden": "true" }, "→"),
      el(
        "div",
        { class: "workflow-step" },
        el("span", { class: "workflow-num" }, "3"),
        el(
          "div",
          null,
          el("strong", null, "Save & publish"),
          el("p", null, "The bottom bar appears — or press Ctrl+S.")
        )
      )
    )
  );

  view.append(dashboardSection("Where to edit what", "Follow the homepage from top to bottom."));
  const siteMap = el("div", { class: "site-map" });
  for (const row of WEBSITE_MAP) {
    const targets = row.targets.map((n) => findView(n)).filter(Boolean);
    siteMap.append(
      el(
        "div",
        { class: "site-map-row" },
        el(
          "div",
          { class: "site-map-text" },
          el("span", { class: "site-map-section" }, row.section),
          el("span", { class: "site-map-where" }, row.where)
        ),
        el(
          "div",
          { class: "site-map-actions" },
          ...targets.map((t, i) =>
            el(
              "button",
              {
                type: "button",
                class: `btn btn-sm ${i === 0 ? "btn-primary" : "btn-ghost"}`,
                onclick: () => selectCollection(t.name),
              },
              t.label
            )
          )
        )
      )
    );
  }
  view.append(siteMap);

  view.append(dashboardSection("Website content", "These sections are visible to visitors."));
  const contentGrid = el("div", { class: "manage-grid" });
  for (const name of ["events", "services", "coordinators", "gallery", "homegallery", "about"]) {
    contentGrid.append(manageCard(findView(name)));
  }
  view.append(contentGrid);

  view.append(dashboardSection("Numbers", "Counters and participation figures shown on the homepage."));
  const numbersGrid = el("div", { class: "manage-grid" });
  for (const name of ["stats", "activities"]) numbersGrid.append(manageCard(findView(name)));
  view.append(numbersGrid);

  view.append(dashboardSection("People", "Internal records, kept private and never published."));
  const peopleGrid = el("div", { class: "manage-grid" });
  for (const name of ["members", "balvikas"]) peopleGrid.append(manageCard(findView(name)));
  view.append(peopleGrid);

  view.append(dashboardSection("Settings", "Contact details and the identity shown across the site."));
  view.append(
    el(
      "button",
      { class: "manage-card manage-card-wide", type: "button", onclick: () => selectCollection("siteconfig") },
      el("span", { class: "manage-icon", "aria-hidden": "true" }, "⚙️"),
      el(
        "span",
        { class: "manage-body" },
        el("span", { class: "manage-title" }, "Site Settings"),
        el("span", { class: "manage-hint" }, sc.address || "Address, phone, email, map and social links"),
        el("span", { class: "manage-site" }, [sc.email, sc.phone].filter(Boolean).join(" · ")),
        el("span", { class: "manage-open" }, "Open section")
      ),
      el("span", { class: "manage-arrow", "aria-hidden": "true" }, "→")
    )
  );
}


/* ================================================================
   Dirty tracking
   ================================================================ */

function setPublishBar(visible) {
  const bar = $("#publish-bar");
  if (bar) bar.hidden = !visible;
  document.body.classList.toggle("is-dirty", !!visible);
}

function markDirty() {
  dirty = true;
  const s = $("#save-state");
  if (s) {
    s.textContent = "Unsaved changes";
    s.className = "save-state";
  }
  setPublishBar(true);
}

function clearDirty(msg) {
  dirty = false;
  const s = $("#save-state");
  if (s) {
    s.textContent = msg || "";
    s.className = "save-state saved";
  }
  setPublishBar(false);
}

/* ================================================================
   Generic collection editor (arrays of objects)
   ================================================================ */

let searchQuery = "";
let sortBy = "default";
let selectedItems = new Set(); // Set of original indices for current collection
let dragSourceIndex = null; // Track the index being dragged
let isSaving = false; // Guard against double-save

/* ================================================================
   Undo / Redo History
   ================================================================ */

let undoStack = [];
let redoStack = [];
const MAX_HISTORY = 50;

function cloneStore() {
  return JSON.parse(JSON.stringify(store));
}

function pushSnapshot() {
  undoStack.push(cloneStore());
  if (undoStack.length > MAX_HISTORY) undoStack.shift();
  redoStack = [];
  updateUndoRedoButtons();
}

function undo() {
  if (undoStack.length === 0) return;
  redoStack.push(cloneStore());
  store = undoStack.pop();
  markDirty();
  render();
  updateUndoRedoButtons();
  logActivity("undo", "↩ Undid last action");
  toast("↩ Undone");
}

function redo() {
  if (redoStack.length === 0) return;
  undoStack.push(cloneStore());
  store = redoStack.pop();
  markDirty();
  render();
  updateUndoRedoButtons();
  logActivity("redo", "↪ Redid last action");
  toast("↪ Redone");
}

function updateUndoRedoButtons() {
  const undoBtn = $("#undo-btn");
  const redoBtn = $("#redo-btn");
  if (undoBtn) {
    undoBtn.disabled = undoStack.length === 0;
    undoBtn.title = undoStack.length > 0
      ? `Undo (${undoStack.length} step${undoStack.length > 1 ? "s" : ""}) — Ctrl+Z`
      : "Nothing to undo — Ctrl+Z";
  }
  if (redoBtn) {
    redoBtn.disabled = redoStack.length === 0;
    redoBtn.title = redoStack.length > 0
      ? `Redo (${redoStack.length} step${redoStack.length > 1 ? "s" : ""}) — Ctrl+Shift+Z`
      : "Nothing to redo — Ctrl+Shift+Z";
  }
}

function getSortOptions(name) {
  const opts = [
    { value: "default", label: "Default order" },
    { value: "az", label: "A → Z" },
    { value: "za", label: "Z → A" },
  ];
  // Add date-based sort for collections that likely have time-based data
  if (["events", "gallery", "homegallery"].includes(name)) {
    opts.push({ value: "newest", label: "Newest first" });
    opts.push({ value: "oldest", label: "Oldest first" });
  }
  return opts;
}

function filterItems(items, query) {
  if (!query.trim()) return items;
  const q = query.toLowerCase().trim();
  return items.filter((item) => {
    const searchable = [
      pickTitle(item),
      pickSub(item),
      item?.role,
      item?.name,
      item?.label,
      item?.slug,
      item?.heading,
      item?.icon,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return searchable.includes(q);
  });
}

function sortItems(items, sort) {
  if (sort === "default") return items;
  const sorted = [...items];
  switch (sort) {
    case "az":
      return sorted.sort((a, b) => pickTitle(a).localeCompare(pickTitle(b)));
    case "za":
      return sorted.sort((a, b) => pickTitle(b).localeCompare(pickTitle(a)));
    case "newest":
      return sorted.reverse(); // newest = last added
    case "oldest":
      return sorted;
    default:
      return sorted;
  }
}

function renderCollection(view, name, meta) {
  const allItems = Array.isArray(store[name]) ? store[name] : [];
  const filtered = sortItems(filterItems(allItems, searchQuery), sortBy);

  const card = el("div", { class: "card" });

  // Bulk toolbar placeholder (shown when items selected)
  const bulkToolbar = el("div", { class: "bulk-toolbar", style: { display: "none" } });
  const bulkCount = el("span", { class: "bulk-count" }, "0 selected");
  const bulkActions = el("div", { class: "bulk-actions" });
  bulkToolbar.append(bulkCount, bulkActions);

  function updateBulkToolbar() {
    const count = selectedItems.size;
    if (count === 0) {
      bulkToolbar.style.display = "none";
    } else {
      bulkToolbar.style.display = "flex";
      bulkCount.textContent = `${count} selected`;
      bulkActions.innerHTML = "";

      bulkActions.append(
        el("button", { class: "btn btn-ghost btn-sm", onclick: () => exportSelectedJSON(name, meta) }, "📥 Export JSON"),
        el("button", { class: "btn btn-danger btn-sm", onclick: () => bulkDelete(name) }, "🗑️ Delete Selected")
      );
    }
  }

  // Header with count + select all + add button
  const headerRight = el("div", { class: "collection-actions", style: { display: "flex", alignItems: "center", gap: "12px" } });

  if (allItems.length > 0) {
    const selectAllWrap = el("div", { class: "select-all-checkbox" });
    const selectAllCb = el("input", { type: "checkbox" });
    const selectAllLabel = el("label", null, "Select all");
    selectAllLabel.setAttribute("for", `select-all-${name}`);
    selectAllCb.id = `select-all-${name}`;
    selectAllCb.addEventListener("change", () => {
      if (selectAllCb.checked) {
        filtered.forEach((item) => selectedItems.add(allItems.indexOf(item)));
      } else {
        filtered.forEach((item) => selectedItems.delete(allItems.indexOf(item)));
      }
      updateBulkToolbar();
      renderCollectionGrid(grid, emptyState, name, allItems, filtered, meta, resultsCount, updateBulkToolbar);
    });
    selectAllWrap.append(selectAllCb, selectAllLabel);
    headerRight.append(selectAllWrap);
  }

  if (allItems.length > 0) {
    // View toggle (grid/list)
    const viewToggle = el("div", { class: "view-toggle" });
    viewToggle.append(
      el("button", {
        class: `view-toggle-btn ${currentViewMode === "list" ? "active" : ""}`,
        title: "List view",
        onclick: () => { currentViewMode = "list"; localStorage.setItem("admin-view-mode", "list"); render(); },
      }, "☰"),
      el("button", {
        class: `view-toggle-btn ${currentViewMode === "grid" ? "active" : ""}`,
        title: "Grid view",
        onclick: () => { currentViewMode = "grid"; localStorage.setItem("admin-view-mode", "grid"); render(); },
      }, "⊞")
    );
    headerRight.append(viewToggle);
    headerRight.append(el("button", { class: "btn btn-ghost btn-sm", onclick: () => exportSelectedJSON(name, meta) }, "📥 Export JSON"));
  }
  headerRight.append(
    el("button", {
      type: "button",
      class: "btn btn-primary btn-sm",
      onclick: () => {
        searchQuery = "";
        sortBy = "default";
        selectedItems = new Set();
        editItem(name, null);
      },
    }, meta.addLabel || `+ Add ${meta.label}`)
  );

  card.append(
    el(
      "div",
      { class: "collection-topbar" },
      pageHead(meta.icon, meta.label, `${allItems.length} item${allItems.length === 1 ? "" : "s"} · ${meta.hint || ""}`, meta.site || ""),
      headerRight
    )
  );

  const tip = EDIT_TIPS[name];
  if (meta.hint || meta.site || tip) {
    card.append(
      el(
        "div",
        { class: "edit-guide" },
        el("span", { class: "edit-guide-icon", "aria-hidden": "true" }, "💡"),
        el(
          "div",
          { class: "edit-guide-body" },
          meta.hint ? el("p", null, el("strong", null, "What this changes: "), meta.hint) : null,
          meta.site ? el("p", null, el("strong", null, "Where it appears: "), meta.site) : null,
          tip ? el("p", null, el("strong", null, "Tip: "), tip) : null
        )
      )
    );
  }

  card.append(bulkToolbar);

  // Search & filter toolbar (only show if there are items)
  if (allItems.length > 0) {
    const toolbar = el("div", { class: "toolbar" });

    // Search box
    const searchBox = el("div", { class: "search-box" });
    const searchIcon = el("span", { class: "search-icon" }, "🔍");
    const searchInput = el("input", {
      type: "text",
      placeholder: `Search ${meta.label.toLowerCase()}...`,
      value: searchQuery,
    });
    const clearBtn = el("button", {
      class: `search-clear ${searchQuery ? "visible" : ""}`,
      onclick: () => {
        searchInput.value = "";
        searchQuery = "";
        renderCollection(view, name, meta);
      },
    }, "✕");

    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      clearBtn.classList.toggle("visible", searchQuery.length > 0);
      renderCollectionGrid(grid, emptyState, name, allItems, sortItems(filterItems(allItems, searchQuery), sortBy), meta, resultsCount, updateBulkToolbar);
    });

    searchBox.append(searchIcon, searchInput, clearBtn);
    toolbar.append(searchBox);

    // Sort dropdown
    const sortOpts = getSortOptions(name);
    if (sortOpts.length > 1) {
      const filterGroup = el("div", { class: "filter-group" });
      filterGroup.append(el("label", null, "Sort:"));
      const select = el("select", { class: "filter-select" });
      for (const opt of sortOpts) {
        select.append(el("option", { value: opt.value, selected: sortBy === opt.value ? "selected" : null }, opt.label));
      }
      select.addEventListener("change", (e) => {
        sortBy = e.target.value;
        renderCollectionGrid(grid, emptyState, name, allItems, sortItems(filterItems(allItems, searchQuery), sortBy), meta, resultsCount, updateBulkToolbar);
      });
      filterGroup.append(select);
      toolbar.append(filterGroup);
    }

    // Results count
    const resultsCount = el("span", { class: "results-count" }, `${filtered.length} shown`);
    toolbar.append(resultsCount);

    card.append(toolbar);
  }

  // Grid of items
  const grid = el("div", { class: `grid view-${currentViewMode}` });
  const emptyState = el("div", { class: "empty" });

  renderCollectionGrid(grid, emptyState, name, allItems, filtered, meta, allItems.length > 0 ? el("span", { class: "results-count" }, `${filtered.length} shown`) : null, updateBulkToolbar);

  card.append(grid);
  card.append(emptyState);
  view.append(card);
}

function renderCollectionGrid(grid, emptyState, name, allItems, filtered, meta, resultsCount, updateBulkToolbar) {
  grid.innerHTML = "";
  emptyState.innerHTML = "";
  grid.classList.toggle("view-list", currentViewMode !== "grid");
  grid.classList.toggle("view-grid", currentViewMode === "grid");

  const canDrag = !searchQuery && sortBy === "default";
  if (!canDrag) grid.classList.add("drag-disabled");
  else grid.classList.remove("drag-disabled");

  if (allItems.length === 0) {
    emptyState.append(
      el("div", { class: "empty-icon" }, meta.icon),
      el("h3", { class: "empty-title" }, `No ${meta.label.toLowerCase()} yet`),
      el("p", { class: "empty-desc" }, meta.hint || "Add the first item to get started."),
      el(
        "button",
        {
          type: "button",
          class: "btn btn-primary",
          style: { marginTop: "14px" },
          onclick: () => editItem(name, null),
        },
        meta.addLabel || `+ Add ${meta.label}`
      )
    );
    emptyState.style.display = "block";
    return;
  }

  if (filtered.length === 0) {
    emptyState.append(
      el("div", { class: "no-results-icon" }, "🔍"),
      el("div", {}, `No results for `),
      el("span", { class: "no-results-query" }, `"${searchQuery}"`),
      el("div", { style: { marginTop: "6px", fontSize: "12px" } }, `Try a different search term or clear the filter.`)
    );
    emptyState.style.display = "block";
    if (resultsCount) resultsCount.textContent = `0 shown`;
    return;
  }

  emptyState.style.display = "none";
  if (resultsCount) resultsCount.textContent = `${filtered.length} shown`;

  // Re-find original indices for edit/delete
  filtered.forEach((item) => {
    const originalIndex = allItems.indexOf(item);
    grid.append(collectionCard(name, item, originalIndex, updateBulkToolbar));
  });

  // Set up drag-over and drop handlers on the grid
  // Remove old listeners first to prevent accumulation
  grid.removeEventListener("dragover", handleDragOver);
  grid.removeEventListener("dragleave", handleDragLeave);
  if (grid._dropHandler) grid.removeEventListener("drop", grid._dropHandler);
  if (canDrag) {
    grid.addEventListener("dragover", handleDragOver);
    grid.addEventListener("dragleave", handleDragLeave);
    grid._dropHandler = (e) => handleDrop(e, name);
    grid.addEventListener("drop", grid._dropHandler);
  }
}

/* ---------- Drag & Drop handlers ---------- */

function getDragTargetRow(e) {
  const row = e.target.closest(".row");
  if (!row) return null;
  const grid = row.parentElement;
  if (!grid || !grid.classList.contains("grid")) return null;
  // Only respond to drops within the same grid
  const rows = [...grid.querySelectorAll(".row")];
  const targetIndex = rows.indexOf(row);
  if (targetIndex === -1) return null;
  return { row, targetIndex, grid };
}

function handleDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = "move";
  const target = getDragTargetRow(e);
  if (!target) return;

  // Clean previous indicators
  document.querySelectorAll(".row.drag-over, .row.drag-over-bottom").forEach((el) => {
    el.classList.remove("drag-over", "drag-over-bottom");
  });

  // Determine if dropping above or below the midpoint
  const rect = target.row.getBoundingClientRect();
  const midY = rect.top + rect.height / 2;
  if (e.clientY < midY) {
    target.row.classList.add("drag-over");
  } else {
    target.row.classList.add("drag-over", "drag-over-bottom");
  }
}

function handleDragLeave(e) {
  const row = e.target.closest(".row");
  if (row && !row.contains(e.relatedTarget)) {
    row.classList.remove("drag-over", "drag-over-bottom");
  }
}

function handleDrop(e, name) {
  e.preventDefault();
  const target = getDragTargetRow(e);
  if (!target || dragSourceIndex === null) return;

  const sourceIndex = dragSourceIndex;
  const targetIndex = target.targetIndex;

  // Clean indicators
  document.querySelectorAll(".row.drag-over, .row.drag-over-bottom").forEach((el) => {
    el.classList.remove("drag-over", "drag-over-bottom");
  });

  if (sourceIndex === targetIndex) return;

  // Determine drop position (above or below midpoint)
  const rect = target.row.getBoundingClientRect();
  const midY = rect.top + rect.height / 2;
  let insertAt = e.clientY < midY ? targetIndex : targetIndex + 1;

  // Adjust if dragging from before the insert point
  if (sourceIndex < insertAt) insertAt--;

  // Perform the reorder
  pushSnapshot();
  reorderItem(name, sourceIndex, insertAt);
  markDirty();
  logActivity("reorder", `Reordered item in <strong>${name}</strong>`);
  toast("↕️ Item reordered");
  render();
}

function reorderItem(name, fromIndex, toIndex) {
  if (!Array.isArray(store[name])) return;
  if (fromIndex < 0 || fromIndex >= store[name].length) return;
  if (toIndex < 0 || toIndex > store[name].length) return;
  const [item] = store[name].splice(fromIndex, 1);
  store[name].splice(toIndex > fromIndex ? toIndex - 1 : toIndex, 0, item);
}

/* ---------- Collection rows ---------- */

/** Small status pills shown under each item's title. */
function itemTags(name, item) {
  const tags = [];
  if (name === "events") {
    if (!item.startsAt) {
      tags.push({ text: "No date — hidden", tone: "warn" });
    } else {
      const end = item.endsAt || item.startsAt;
      const ended = new Date(end).getTime() < Date.now();
      const startD = new Date(item.startsAt);
      const endD = new Date(end);
      const multiDay = Boolean(item.endsAt) && startD.toDateString() !== endD.toDateString();
      const dayCount =
        Math.round(
          (Date.UTC(endD.getFullYear(), endD.getMonth(), endD.getDate()) -
            Date.UTC(startD.getFullYear(), startD.getMonth(), startD.getDate())) /
            86_400_000,
        ) + 1;
      tags.push({
        text: multiDay ? `${formatFriendly(item.startsAt)} → ${formatFriendly(end)}` : formatFriendly(item.startsAt),
        tone: ended ? "muted" : "ok",
      });
      if (multiDay && dayCount > 1) tags.push({ text: `${dayCount} days`, tone: "muted" });
      tags.push({ text: ended ? "Ended" : "Live", tone: ended ? "muted" : "ok" });
    }
    if (item.location) tags.push({ text: item.location, tone: "muted" });
  } else if (name === "gallery") {
    tags.push({ text: `${(item.images || []).length} photo(s)`, tone: "muted" });
  } else if (name === "coordinators" && item.role) {
    tags.push({ text: item.role, tone: "muted" });
  } else if (name === "stats" && item.value !== undefined) {
    tags.push({ text: `${item.value}${item.suffix ? " " + item.suffix : ""}`, tone: "muted" });
  } else if (name === "activities" && item.value !== undefined) {
    tags.push({ text: `${item.value}%`, tone: "muted" });
  } else if (name === "homegallery") {
    tags.push({ text: "Homepage memory", tone: "muted" });
  } else if (name === "content") {
    const info = contentInfo(item.key);
    tags.push({ text: info ? info.group : "Custom key", tone: info ? "muted" : "warn" });
    tags.push({ text: item.value ? "Override" : "Uses default", tone: item.value ? "ok" : "muted" });
  }
  return tags;
}

function collectionCard(name, item, index, updateBulkToolbar) {
  const title = pickTitle(item);
  const sub = pickSub(item);
  const preview = pickPreview(item);
  const isSelected = selectedItems.has(index);
  const canDrag = !searchQuery && sortBy === "default";
  const tags = itemTags(name, item);

  const checkbox = el("input", { type: "checkbox" });
  checkbox.checked = isSelected;
  const checkboxWrap = el("label", { class: "item-checkbox", title: "Select" },
    checkbox,
    el("span", { class: "checkmark" }, "✓")
  );

  const box = el(
    "div",
    { class: `row${isSelected ? " selected" : ""}` },
    checkboxWrap,
    canDrag ? el("span", { class: "drag-handle", title: "Drag to reorder" }, "⠿") : null,
    preview !== null
      ? el("img", { class: "thumb", src: preview, alt: "", onerror: "this.style.display='none'" })
      : null,
    el(
      "div",
      { class: "row-main" },
      el("div", { class: "row-title" }, title),
      sub ? el("div", { class: "row-sub" }, sub) : null,
      tags.length
        ? el("div", { class: "row-tags" }, ...tags.map((t) => el("span", { class: `tag tag-${t.tone}` }, t.text)))
        : null
    ),
    el(
      "div",
      { class: "row-actions" },
      el("button", { type: "button", class: "btn btn-ghost btn-sm", title: "Edit", onclick: () => editItem(name, index) }, "✏️ Edit"),
      el("button", {
        type: "button",
        class: "btn btn-ghost btn-sm row-delete",
        title: "Delete",
        "aria-label": "Delete",
        onclick: () => deleteItem(name, index),
      }, "🗑️")
    )
  );

  checkbox.addEventListener("change", () => {
    if (checkbox.checked) selectedItems.add(index);
    else selectedItems.delete(index);
    box.classList.toggle("selected", checkbox.checked);
    if (updateBulkToolbar) updateBulkToolbar();
  });

  if (canDrag) {
    box.draggable = true;
    box.addEventListener("dragstart", (e) => {
      dragSourceIndex = index;
      box.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(index));
      requestAnimationFrame(() => box.classList.add("dragging"));
    });
    box.addEventListener("dragend", () => {
      dragSourceIndex = null;
      box.classList.remove("dragging");
      document.querySelectorAll(".row.drag-over, .row.drag-over-bottom").forEach((el) => {
        el.classList.remove("drag-over", "drag-over-bottom");
      });
    });
  }

  return box;
}
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function pickTitle(item) {
  if (typeof item !== "object") return escapeHtml(String(item));
  const raw = item.title || item.label || item.name || item.heading || item.strong || item.key || JSON.stringify(item).slice(0, 60);
  return escapeHtml(String(raw));
}

function pickSub(item) {
  if (typeof item !== "object") return "";
  const raw = item.description || item.role || item.text || item.href || item.value || "";
  return escapeHtml(String(raw));
}

function pickPreview(item) {
  if (typeof item !== "object") return null;
  return item.image || (item.images && item.images[0] && item.images[0].src) || item.src || null;
}

/* ---------- Bulk actions ---------- */

function bulkDelete(name) {
  const count = selectedItems.size;
  if (count === 0) return;
  if (!confirm(`Delete ${count} item(s)? This cannot be undone.`)) return;

  pushSnapshot();
  // Sort indices descending so splicing doesn't shift
  const indices = [...selectedItems].sort((a, b) => b - a);
  for (const i of indices) {
    if (Array.isArray(store[name]) && i >= 0 && i < store[name].length) {
      store[name].splice(i, 1);
    }
  }
  selectedItems = new Set();
  markDirty();
  toast(`🗑️ Deleted ${count} item(s)`);
  render();
}

function exportSelectedJSON(name, meta) {
  const items = Array.isArray(store[name]) ? store[name] : [];
  const selected = [...selectedItems]
    .filter((i) => i >= 0 && i < items.length)
    .map((i) => items[i]);

  const data = selected.length > 0 ? selected : items;
  const label = selected.length > 0 ? `${selected.length} selected` : `all ${items.length}`;

  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `samithi-${name}-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast(`📥 Exported ${label} ${meta.label} as JSON`);
}

/* ---------- Edit / create ---------- */

/* ================================================================
   Item editor + gallery editor
   ================================================================ */

/** Right-hand preview: shows roughly how the item will look on the site. */
function buildEditorAside(name, form) {
  const aside = el("div", { class: "editor-aside-inner" });

  const preview = el("div", { class: "preview-card" });
  const imageBox = el("div", { class: "preview-image" });
  const titleEl = el("div", { class: "preview-title" });
  const metaEl = el("div", { class: "preview-meta" });
  const bodyEl = el("div", { class: "preview-body" });
  const viewMeta = findView(name);
  const chrome = el(
    "div",
    { class: "preview-chrome", "aria-hidden": "true" },
    el("span", { class: "preview-dots" }, el("i"), el("i"), el("i")),
    el("span", { class: "preview-url" }, viewMeta?.site ? `Live site · ${viewMeta.site}` : "Live site preview")
  );
  preview.append(chrome, imageBox, titleEl, metaEl, bodyEl);
  aside.append(el("div", { class: "aside-label" }, "Live preview — as visitors see it"), preview);

  const val = (k) => form.querySelector(`[name="${k}"]`)?.value?.trim() || "";
  const imageVal = () =>
    form.querySelector('input[type="hidden"][name="image"], input[type="hidden"][name="src"]')?.value || "";

  const paint = () => {
    const image = imageVal();
    imageBox.innerHTML = "";
    if (image) {
      imageBox.append(el("img", { src: image, alt: "", onerror: "this.style.display='none'" }));
      imageBox.style.display = "block";
    } else {
      imageBox.style.display = "none";
    }
    titleEl.textContent = val("title") || val("name") || val("label") || val("heading") || "Untitled";
    if (name === "stats") {
      metaEl.textContent = [val("value"), val("suffix")].filter(Boolean).join(" ");
    } else if (name === "activities") {
      metaEl.textContent = val("value") ? `${val("value")}%` : "";
    } else {
      metaEl.textContent = [val("role"), val("date"), val("location")].filter(Boolean).join(" · ");
    }
    bodyEl.textContent = val("description") || "";
    bodyEl.style.display = bodyEl.textContent ? "block" : "none";
  };
  form.addEventListener("input", paint);
  form.addEventListener("change", paint);
  paint();

  if (name === "events") {
    const status = el("div", { class: "aside-note" });
    const paintStatus = () => {
      const start = form.querySelector('[name="startsAt"]')?.value;
      const end = form.querySelector('[name="endsAt"]')?.value;
      status.className = "aside-note";
      if (!start) {
        status.classList.add("warn");
        status.textContent = "⚠️ No start date — this event stays hidden from the site.";
      } else if (end && new Date(end).getTime() < Date.now()) {
        status.classList.add("warn");
        status.textContent = "This event has already ended, so it is hidden from the site.";
      } else if (!end) {
        status.classList.add("warn");
        status.textContent = `Visible until ${formatFriendly(start)} (the start time). Add an end time to keep it up longer.`;
      } else {
        status.classList.add("ok");
        const startD = new Date(start);
        const endD = new Date(end);
        const dayCount =
          Math.round(
            (Date.UTC(endD.getFullYear(), endD.getMonth(), endD.getDate()) -
              Date.UTC(startD.getFullYear(), startD.getMonth(), startD.getDate())) /
              86_400_000,
          ) + 1;
        status.textContent = `✅ Visible on the site until ${formatFriendly(end)}${
          dayCount > 1 ? ` (${dayCount} days)` : ""
        }.`;
      }
    };
    form.addEventListener("input", paintStatus);
    form.addEventListener("change", paintStatus);
    paintStatus();
    aside.append(status);
  }

  if (viewMeta?.site === "Private") {
    aside.append(el("div", { class: "aside-note warn" }, "🔒 Private records never appear on the public website."));
  }
  aside.append(
    el(
      "div",
      { class: "aside-tip" },
      el("kbd", null, "Ctrl+Enter"),
      " save item · ",
      el("kbd", null, "Esc"),
      " close · publish from the bottom bar when done"
    )
  );
  return aside;
}

function editItem(name, index) {
  const isNew = index === null;
  if (!isNew && (!Array.isArray(store[name]) || index < 0 || index >= store[name].length)) {
    toast("Invalid item index", "err");
    return;
  }
  if (name === "gallery") {
    editGalleryItem(index);
    return;
  }

  const item = isNew ? {} : { ...store[name][index] };
  const meta = findView(name) || { label: name, icon: "📄", site: "" };
  const schema = SCHEMA[name] || {};
  const singular = schema.singular || (meta.label || name).toLowerCase();

  openOverlay(
    isNew ? `New ${singular}` : `Edit ${singular}`,
    (overlay) => {
      const form = renderFormFor(name, item);
      const aside = buildEditorAside(name, form);
      const actions = el(
        "div",
        { class: "editor-actions" },
        el("span", { class: "editor-hint" }, "Draft — then Save & publish in the bottom bar (Ctrl+S)"),
        el("div", { class: "spacer" }),
        el("button", { type: "button", class: "btn btn-ghost", onclick: () => overlay.remove() }, "Cancel"),
        el(
          "button",
          {
            type: "button",
            class: "btn btn-primary",
            onclick: (e) => {
              e.preventDefault();
              const rules = VALIDATION_RULES[name];
              if (rules && !validateForm(form, rules)) return;

              pushSnapshot();
              const value = collectForm(form, name);
              if (value === null) return;
              if (isNew) {
                if (Array.isArray(store[name])) store[name].push(value);
                else store[name] = value;
                logActivity("create", `Created <strong>${pickTitle(value)}</strong> in ${name}`);
              } else {
                if (Array.isArray(store[name])) store[name][index] = value;
                else store[name] = value;
                logActivity("update", `Updated <strong>${pickTitle(value)}</strong> in ${name}`);
              }
              markDirty();
              overlay.remove();
              render();
              toast(isNew ? "✅ Added — publish when ready" : "✅ Updated — publish when ready");
            },
          },
          isNew ? "➕ Create" : "💾 Save item"
        )
      );
      return { body: form, aside, actions };
    },
    {
      icon: meta.icon,
      subtitle: isNew
        ? `Add a new ${singular}. It stays a draft until you publish.`
        : `${meta.site ? `Shown on ${meta.site}. ` : ""}${schema.intro || ""}`.trim(),
      wide: true,
    }
  );
}

/* ---------- Gallery folder editor ---------- */

function galleryImageCard(folder, i, repaint) {
  const img = folder.images[i];
  const card = el("div", { class: "gallery-edit-card" });
  const preview = el("img", { src: img.src, alt: "", onerror: "this.style.display='none'" });
  const titleInput = el("input", {
    type: "text",
    value: img.title || "",
    placeholder: "Photo title",
    oninput: (e) => {
      img.title = e.target.value;
      markDirty();
    },
  });
  const captionInput = el("input", {
    type: "text",
    value: img.description || "",
    placeholder: "Caption",
    oninput: (e) => {
      img.description = e.target.value;
      markDirty();
    },
  });

  const replace = el("label", { class: "btn btn-ghost btn-sm ge-replace", title: "Replace photo" },
    "🔄",
    el("input", {
      type: "file",
      accept: "image/*",
      onchange: async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          img.src = await uploadImageFile(file);
          markDirty();
          repaint();
          toast("✅ Photo replaced — publish to go live");
        } catch (err) {
          toast(err.message, "err");
        }
      },
    })
  );

  const up = el("button", {
    type: "button",
    class: "btn btn-ghost btn-sm",
    title: "Move left",
    "aria-label": "Move left",
    disabled: i === 0 ? "disabled" : undefined,
    onclick: () => {
      [folder.images[i - 1], folder.images[i]] = [folder.images[i], folder.images[i - 1]];
      markDirty();
      repaint();
    },
  }, "←");

  const down = el("button", {
    type: "button",
    class: "btn btn-ghost btn-sm",
    title: "Move right",
    "aria-label": "Move right",
    disabled: i === folder.images.length - 1 ? "disabled" : undefined,
    onclick: () => {
      [folder.images[i + 1], folder.images[i]] = [folder.images[i], folder.images[i + 1]];
      markDirty();
      repaint();
    },
  }, "→");

  const remove = el("button", {
    type: "button",
    class: "btn btn-danger btn-sm",
    title: "Remove photo",
    "aria-label": "Remove photo",
    onclick: () => {
      folder.images.splice(i, 1);
      markDirty();
      repaint();
    },
  }, "🗑️");

  card.append(
    preview,
    el("div", { class: "ge-body" }, titleInput, captionInput),
    el("div", { class: "ge-actions" }, up, down, replace, remove)
  );
  return card;
}

function editGalleryItem(index) {
  const isNew = index === null;
  const source = isNew
    ? { slug: "", label: "", icon: "fa-om", description: "", images: [] }
    : store.gallery[index];
  const item = {
    ...source,
    images: (source.images || []).map((img) => ({ ...img })),
  };

  openOverlay(
    isNew ? "New gallery folder" : "Edit gallery folder",
    (overlay) => {
      const form = el("div", { class: "form-body" });

      const details = el("section", { class: "form-section" });
      details.append(el("h4", { class: "form-section-title" }, "Folder details"));
      const grid = el("div", { class: "field-grid" });

      const slugField = fieldShell("Slug (URL path)", "gallery-slug", { required: true });
      const slugInput = el("input", {
        type: "text",
        id: "gallery-slug",
        name: "slug",
        value: item.slug,
        placeholder: "e.g. balvikas",
      });
      slugField.append(slugInput, el("p", { class: "field-help" }, "Lowercase, no spaces. Used in /gallery/<slug>."));

      const labelField = fieldShell("Folder name", "gallery-label", { required: true });
      const labelInput = el("input", {
        type: "text",
        id: "gallery-label",
        name: "label",
        value: item.label,
        placeholder: "e.g. Balvikas",
      });
      labelField.append(labelInput);

      const iconField = fieldShell("Icon", "gallery-icon");
      const iconInput = el("select", { id: "gallery-icon", name: "icon" });
      for (const [value, label] of [
        ["fa-om", "🕉️ Om"],
        ["fa-children", "🧒 Children"],
        ["fa-broom", "🧹 Cleaning"],
        ["fa-drum", "🥁 Bhajans"],
        ["fa-utensils", "🍲 Food"],
        ["fa-hand-holding-heart", "🤲 Seva"],
        ["fa-camera", "📷 Photos"],
      ]) {
        iconInput.append(el("option", { value, selected: value === item.icon ? "selected" : null }, label));
      }
      if (item.icon && !iconInput.querySelector(`option[value="${item.icon}"]`)) {
        iconInput.append(el("option", { value: item.icon, selected: "selected" }, `${item.icon} (current)`));
      }
      iconField.append(iconInput);

      const descField = fieldShell("Description", "gallery-description", { wide: true });
      const descInput = el("textarea", {
        id: "gallery-description",
        name: "description",
        rows: 3,
        placeholder: "What does this folder show?",
      }, item.description || "");
      descField.append(descInput);

      grid.append(slugField, labelField, iconField, descField);
      details.append(grid);
      form.append(details);

      const photos = el("section", { class: "form-section" });
      const countPill = el("span", { class: "count-pill" }, String(item.images.length));
      photos.append(
        el(
          "div",
          { class: "form-section-head" },
          el("h4", { class: "form-section-title" }, "Photos"),
          countPill
        )
      );

      const photoGrid = el("div", { class: "gallery-edit-grid" });
      const empty = el("p", { class: "field-help" }, "No photos yet. Upload the first one below.");
      const repaint = () => {
        photoGrid.innerHTML = "";
        item.images.forEach((_, i) => photoGrid.append(galleryImageCard(item, i, repaint)));
        countPill.textContent = String(item.images.length);
        empty.style.display = item.images.length ? "none" : "block";
      };
      repaint();

      const upload = el(
        "label",
        { class: "image-drop" },
        el("span", { class: "image-drop-icon", "aria-hidden": "true" }, "📤"),
        el("span", null, "Upload photos"),
        el("span", { class: "image-drop-hint" }, "Select several at once — JPG, PNG or WebP"),
        el("input", {
          type: "file",
          accept: "image/*",
          multiple: "multiple",
          onchange: async (e) => {
            const files = [...e.target.files];
            if (!files.length) return;
            for (const file of files) {
              try {
                const url = await uploadImageFile(file);
                item.images.push({ src: url, title: "", description: "" });
                markDirty();
              } catch (err) {
                toast(err.message, "err");
              }
            }
            repaint();
            e.target.value = "";
            toast("✅ Photos uploaded — publish to go live");
          },
        })
      );

      photos.append(photoGrid, empty, upload);
      form.append(photos);

      const actions = el(
        "div",
        { class: "editor-actions" },
        el("span", { class: "editor-hint" }, `${item.images.length} photo(s)`),
        el("div", { class: "spacer" }),
        el("button", { type: "button", class: "btn btn-ghost", onclick: () => overlay.remove() }, "Cancel"),
        el(
          "button",
          {
            type: "button",
            class: "btn btn-primary",
            onclick: () => {
              const slug = slugInput.value.trim().toLowerCase().replace(/\s+/g, "-");
              if (!slug) {
                toast("Slug is required", "err");
                slugInput.focus();
                return;
              }
              const existing = store.gallery.findIndex((g) => g.slug === slug);
              if (existing !== -1 && existing !== index) {
                toast("That slug is already used by another folder", "err");
                return;
              }
              pushSnapshot();
              item.slug = slug;
              item.label = labelInput.value.trim() || slug;
              item.icon = iconInput.value;
              item.description = descInput.value;
              item.images = item.images.filter((img) => img.src);
              if (isNew) store.gallery.push(item);
              else store.gallery[index] = item;
              markDirty();
              overlay.remove();
              render();
              toast(isNew ? "✅ Gallery folder added — publish when ready" : "✅ Gallery folder updated — publish when ready");
            },
          },
          isNew ? "➕ Create folder" : "💾 Save folder"
        )
      );

      const aside = el(
        "div",
        { class: "editor-aside-inner" },
        el("div", { class: "aside-label" }, "Folder cover — live preview"),
        el(
          "div",
          { class: "preview-card" },
          el("div", { class: "preview-chrome", "aria-hidden": "true" },
            el("span", { class: "preview-dots" }, el("i"), el("i"), el("i")),
            el("span", { class: "preview-url" }, "Live site · Gallery pages")),
          el("div", { class: "preview-image" }, el("img", { src: item.images[0]?.src || "", alt: "", onerror: "this.style.display='none'" })),
          el("div", { class: "preview-title" }, item.label || item.slug || "Gallery folder"),
          el("div", { class: "preview-body" }, "The first photo is used as the folder cover.")
        ),
        el("div", { class: "aside-tip" }, "Use ← → on a photo to reorder. The first one becomes the cover. Ctrl+Enter saves the folder.")
      );

      return { body: form, aside, actions };
    },
    {
      icon: "🖼️",
      subtitle: "Folders group photos on the gallery pages. Upload, caption and reorder photos here.",
      wide: true,
    }
  );
}

/* ================================================================
   Form helpers + generated editor fields
   ================================================================ */

// Chennai time is the reference for this Samithi; new dates are written
// back with the same offset as the value they replace (or this default).
const DEFAULT_TZ_OFFSET = "+05:30";

function isoParts(value) {
  const m = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (!m) return null;
  return { date: `${m[1]}-${m[2]}-${m[3]}`, time: m[4] ? `${m[4]}:${m[5]}` : "00:00" };
}

function toDatetimeLocal(value) {
  const p = isoParts(value);
  return p ? `${p.date}T${p.time}` : "";
}

function isoOffset(value) {
  const m = String(value || "").match(/(Z|[+-]\d{2}:?\d{2})$/);
  return m ? m[1] : null;
}

function fromDatetimeLocal(value, offset) {
  if (!value) return "";
  const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return value;
  return `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:00${offset || DEFAULT_TZ_OFFSET}`;
}

/** Friendly label from either an ISO string or a datetime-local value. */
function formatFriendly(value) {
  const p = isoParts(value);
  if (!p) return String(value || "");
  const [y, mo, d] = p.date.split("-").map(Number);
  const [h, mi] = p.time.split(":").map(Number);
  const date = new Date(y, mo - 1, d, h, mi);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function fieldShell(labelText, id, opts = {}) {
  const field = el("div", { class: `field${opts.wide ? " field-wide" : ""}` });
  const label = el("label", { for: id }, labelText);
  if (opts.required) label.append(el("span", { class: "req", title: "Required" }, " *"));
  field.append(label);
  return field;
}

/** Page-level header used by collection and settings screens. */
function pageHead(icon, title, subtitle, where) {
  return el(
    "div",
    { class: "page-head" },
    el("span", { class: "page-head-icon", "aria-hidden": "true" }, icon),
    el(
      "div",
      { class: "page-head-body" },
      el("h2", { class: "page-head-title" }, title),
      subtitle ? el("p", { class: "page-head-sub" }, subtitle) : null,
      where
        ? el(
            "span",
            { class: `page-head-where${where === "Private" ? " is-private" : ""}` },
            where === "Private" ? "🔒 Private — not published" : `On the site: ${where}`
          )
        : null
    ),
    el(
      "div",
      { class: "page-workflow", "aria-hidden": "true" },
      el("span", { class: "page-step is-now" }, el("b", null, "1"), "Browse"),
      el("span", { class: "page-step-arrow" }, "→"),
      el("span", { class: "page-step" }, el("b", null, "2"), "Edit"),
      el("span", { class: "page-step-arrow" }, "→"),
      el("span", { class: "page-step" }, el("b", null, "3"), "Publish"),
      el("kbd", { class: "page-step-kbd" }, "Ctrl+S")
    )
  );
}

/* ---------- Generated form ---------- */

/** Read a dotted path ("schedule.weekday") from an item. */
function getPath(obj, path) {
  return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

/** Write a dotted path into a plain object, creating parents. */
function setPath(obj, path, value) {
  const parts = path.split(".");
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const k = parts[i];
    if (!cur[k] || typeof cur[k] !== "object" || Array.isArray(cur[k])) cur[k] = {};
    cur = cur[k];
  }
  cur[parts[parts.length - 1]] = value;
}

/** Merge a patch into base; arrays and scalars replace, plain objects merge. */
function deepMerge(base, patch) {
  const out = Array.isArray(base) ? [...base] : { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (
      v && typeof v === "object" && !Array.isArray(v) &&
      out[k] && typeof out[k] === "object" && !Array.isArray(out[k])
    ) {
      out[k] = deepMerge(out[k], v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function renderFormFor(name, item) {
  const schema = SCHEMA[name] || { groups: [], fields: {} };
  const defs = schema.fields || {};
  const wrap = el("div", { class: "form-body" });
  const rendered = new Set();

  // Preserve keys that are not described by the schema so no CMS data is
  // silently dropped when an item is edited. A key covered by dotted fields
  // (e.g. "schedule" via "schedule.weekday") counts as described.
  const unknown = Object.keys(item).filter(
    (k) =>
      !defs[k] &&
      k !== "images" &&
      !Object.keys(defs).some((d) => d.startsWith(`${k}.`))
  );

  const groups =
    schema.groups && schema.groups.length
      ? schema.groups
      : [{ title: "", fields: Object.keys(defs) }];

  for (const group of groups) {
    const section = el("section", { class: "form-section" });
    if (group.title) section.append(el("h4", { class: "form-section-title" }, group.title));
    const grid = el("div", { class: "field-grid" });
    for (const key of group.fields) {
      if (!defs[key]) continue;
      grid.append(renderField(name, key, getPath(item, key), defs[key]));
      rendered.add(key);
    }
    section.append(grid);
    if (group.note) section.append(el("p", { class: "form-note" }, group.note));
    wrap.append(section);
  }

  if (unknown.length) {
    const section = el("section", { class: "form-section" });
    section.append(el("h4", { class: "form-section-title" }, "Other fields"));
    const grid = el("div", { class: "field-grid" });
    for (const key of unknown) grid.append(renderField(name, key, item[key], {}));
    section.append(grid);
    wrap.append(section);
  }

  return wrap;
}

function renderField(name, key, value, def = {}) {
  const type = def.type || (typeof value === "number" ? "number" : "text");
  const id = `f-${name}-${key}`;
  const field = fieldShell(def.label || humanize(key), id, {
    required: def.required,
    wide: type === "textarea" || type === "items" || type === "image",
  });

  const common = { id, name: key };
  if (def.placeholder) common.placeholder = def.placeholder;
  if (def.coerce) common["data-coerce"] = def.coerce;

  let input;
  switch (type) {
    case "textarea":
      input = el("textarea", { ...common, rows: def.rows || 4 }, value ?? "");
      break;
    case "items":
      input = renderItemsField(common, value);
      break;
    case "image":
      input = renderImageField(common, value, def);
      break;
    case "select": {
      input = el("select", common);
      const options = def.options || [];
      for (const opt of options) {
        const v = typeof opt === "string" ? opt : opt.value;
        const l = typeof opt === "string" ? opt : opt.label;
        input.append(el("option", { value: v, selected: v === value ? "selected" : null }, l));
      }
      if (value && !options.some((o) => (typeof o === "string" ? o : o.value) === value)) {
        input.append(el("option", { value, selected: "selected" }, `${value} (current)`));
      }
      break;
    }
    case "datetime-local":
      input = el("input", { ...common, type: "datetime-local", value: toDatetimeLocal(value) });
      input.dataset.iso = "1";
      input.dataset.offset = isoOffset(value) || DEFAULT_TZ_OFFSET;
      break;
    case "number":
      input = el("input", {
        ...common,
        type: "number",
        value: value ?? "",
        min: def.min,
        max: def.max,
        step: def.step,
      });
      break;
    case "url":
      input = el("input", { ...common, type: "url", value: value ?? "" });
      break;
    case "email":
      input = el("input", { ...common, type: "email", value: value ?? "" });
      break;
    case "tel":
      input = el("input", { ...common, type: "tel", value: value ?? "" });
      break;
    default:
      input = el("input", { ...common, type: "text", value: value ?? "" });
      if (Array.isArray(def.datalist)) {
        const listId = `${id}-suggestions`;
        input.setAttribute("list", listId);
        field.append(
          el(
            "datalist",
            { id: listId },
            ...def.datalist.map((o) => {
              const v = typeof o === "string" ? o : o.value;
              const l = typeof o === "string" ? "" : o.label || "";
              return el("option", { value: v }, l || null);
            })
          )
        );
      }
  }

  field.append(input);
  if (def.help) field.append(el("p", { class: "field-help" }, def.help));
  return field;
}

/* ---------- About-style repeatable points ---------- */

function renderItemsField(common, value) {
  const box = el("div", { class: "items-editor" });
  const hidden = el("input", { type: "hidden", name: common.name, "data-json": "1" });
  const list = el("div", { class: "items-list" });
  const items = Array.isArray(value)
    ? value.map((it) => ({ strong: it.strong || "", text: it.text || "" }))
    : [];

  const sync = () => {
    hidden.value = JSON.stringify(items);
  };

  const addRow = (item) => {
    const row = el(
      "div",
      { class: "item-row" },
      el("input", {
        type: "text",
        class: "item-strong",
        placeholder: "Lead-in (bold)",
        value: item.strong || "",
        oninput: (e) => {
          item.strong = e.target.value;
          sync();
        },
      }),
      el("input", {
        type: "text",
        class: "item-text",
        placeholder: "Explanation",
        value: item.text || "",
        oninput: (e) => {
          item.text = e.target.value;
          sync();
        },
      }),
      el(
        "button",
        {
          type: "button",
          class: "btn btn-danger btn-sm",
          title: "Remove this point",
          onclick: () => {
            items.splice(items.indexOf(item), 1);
            row.remove();
            sync();
          },
        },
        "✕"
      )
    );
    list.append(row);
  };

  items.forEach(addRow);
  sync();
  box.append(
    hidden,
    list,
    el(
      "button",
      {
        type: "button",
        class: "btn btn-ghost btn-sm",
        onclick: () => {
          const item = { strong: "", text: "" };
          items.push(item);
          addRow(item);
          sync();
        },
      },
      "+ Add point"
    )
  );
  return box;
}

/* ---------- Image picker with upload ---------- */

function renderImageField(common, value, def = {}) {
  const state = { value: value || "" };
  const hidden = el("input", { type: "hidden", name: common.name, value: state.value });
  const preview = el("div", { class: "image-preview" });
  const urlInput = el("input", {
    type: "text",
    class: "image-url",
    value: state.value,
    placeholder: "Image path or URL",
  });

  const paint = () => {
    hidden.value = state.value;
    preview.innerHTML = "";
    if (state.value) {
      preview.append(el("img", { src: state.value, alt: "", onerror: "this.style.display='none'" }));
      const path = el("span", { class: "path" }, state.value);
      path.append(
        el(
          "button",
          {
            type: "button",
            class: "btn btn-ghost btn-sm",
            onclick: () => {
              state.value = "";
              urlInput.value = "";
              paint();
            },
          },
          "Clear"
        )
      );
      preview.append(path);
    } else {
      preview.append(el("span", { class: "image-empty" }, "No photo selected"));
    }
  };

  urlInput.addEventListener("input", () => {
    state.value = urlInput.value.trim();
    paint();
  });

  const fileInput = el("input", {
    type: "file",
    accept: "image/*",
    onchange: async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const url = await uploadImageFile(file);
        state.value = url;
        urlInput.value = url;
        paint();
        markDirty();
        toast("✅ Photo uploaded — publish to go live");
      } catch (err) {
        toast(err.message, "err");
      } finally {
        e.target.value = "";
      }
    },
  });

  const drop = el(
    "label",
    { class: "image-drop" },
    el("span", { class: "image-drop-icon", "aria-hidden": "true" }, "📤"),
    el("span", null, def.required ? "Upload a photo" : "Upload or replace photo"),
    el("span", { class: "image-drop-hint" }, "JPG, PNG or WebP"),
    fileInput
  );

  const box = el("div", { class: "image-field" }, hidden, preview, urlInput, drop);
  paint();
  return box;
}

/* ---------- Collect form values ---------- */

function collectForm(form, name) {
  const out = {};
  const isArrayCollection = Array.isArray(store[name]);
  const base = isArrayCollection ? {} : { ...(typeof store[name] === "object" ? store[name] : {}) };
  for (const input of form.querySelectorAll("input, textarea, select")) {
    if (!input.name) continue;
    if (input.name.startsWith("__") || input.dataset.tmp) continue;
    const v = input.value;

    if (input.dataset.iso) {
      if (!v.trim()) continue;
      out[input.name] = fromDatetimeLocal(v, input.dataset.offset);
      continue;
    }

    if (input.dataset.json) {
      const trimmed = v.trim();
      if (!trimmed) {
        out[input.name] = [];
        continue;
      }
      try {
        out[input.name] = JSON.parse(trimmed);
      } catch {
        toast(`Invalid JSON in "${humanize(input.name)}" — fix it and save again`, "err");
        return null;
      }
      continue;
    }

    const val = input.type === "number" ? (v === "" ? 0 : Number(v)) : v;
    if (input.name.includes(".")) {
      // Nested field (e.g. schedule.weekday): merge into the item instead of
      // replacing its parent object wholesale.
      if (v === "") {
        setPath(out, input.name, input.type === "number" || input.dataset.coerce === "number" ? null : "");
      } else {
        setPath(out, input.name, input.type === "number" || input.dataset.coerce === "number" ? Number(v) : v);
      }
      continue;
    }
    if (isArrayCollection && val === "") continue;
    out[input.name] = val;
  }
  return deepMerge(base, out);
}

/* ---------- Delete ---------- */

function deleteItem(name, index) {
  if (!confirm("Delete this item?")) return;
  pushSnapshot();
  store[name].splice(index, 1);
  markDirty();
  render();
  toast("🗑️ Deleted");
}

// The public site falls back to these built-in values when a key is missing
// from siteconfig.json, so the editor shows the same effective values the
// website is currently serving (and writes them explicitly once saved).
const SITE_DEFAULTS = {
  name: "Valasaravakkam Samithi",
  shortName: "SSSSO",
  orgName: "Sri Sathya Sai Seva Organisation",
  zone: "Chennai Metro West",
  tagline: "Love All, Serve All. Help Ever, Hurt Never.",
  email: "valasaravakkamsamithi1@gmail.com",
  phone: "+91 9087951742",
  address: "17, Chintamani Vinayagar Koil St, Alwartirunagar, Chennai, Tamil Nadu 600087",
  whatsapp: "/#contact",
  youtube: "https://www.youtube.com/@valasaravakkamsamithi9258",
  mapsEmbed:
    "https://www.google.com/maps/embed?pb=!1m2!2m1!1s17%2C%20Chintamani%20Vinayagar%20Koil%20St%2C%20Alwartirunagar%2C%20Chennai%2C%20Tamil%20Nadu%20600087",
};

function renderSiteConfig(view) {
  const data = store.siteconfig || {};
  const stored = data.siteConfig || {};
  const sc = sessionMode ? stored : { ...SITE_DEFAULTS, ...stored };
  const social = Array.isArray(data.socialLinks) ? data.socialLinks.map((l) => ({ ...l })) : [];
  const nav = Array.isArray(data.navLinks) ? data.navLinks.map((l) => ({ ...l })) : [];

  view.append(
    pageHead(
      "⚙️",
      "Site Settings",
      "Identity, contact details and links used across the whole site.",
      "Header, footer and contact"
    )
  );

  const card = el("div", { class: "card settings-card" });

  // Live identity preview
  const previewName = el("div", { class: "settings-preview-name" });
  const previewTag = el("div", { class: "settings-preview-tag" });
  const previewContact = el("div", { class: "settings-preview-contact" });
  card.append(
    el(
      "div",
      { class: "settings-preview" },
      el("span", { class: "settings-preview-label" }, "Live preview — header, footer & contact"),
      el("div", { class: "preview-chrome", "aria-hidden": "true" },
        el("span", { class: "preview-dots" }, el("i"), el("i"), el("i")),
        el("span", { class: "preview-url" }, "Live site · Header, footer and contact")),
      previewName,
      previewTag,
      previewContact
    )
  );

  const tabs = el("div", { class: "settings-tabs", role: "tablist" });
  const panels = el("div", { class: "settings-panels" });
  const panelDefs = [
    { id: "identity", label: "Identity", icon: "🏛️" },
    { id: "contact", label: "Contact", icon: "📞" },
    { id: "links", label: "Social links", icon: "🔗" },
    { id: "nav", label: "Navigation", icon: "🧭" },
  ];
  if (sessionMode) panelDefs.push({ id: "theme", label: "Theme", icon: "🎨" });

  const tabButtons = {};
  const panelEls = {};
  const show = (id) => {
    for (const [pid, btn] of Object.entries(tabButtons)) {
      btn.classList.toggle("active", pid === id);
      btn.setAttribute("aria-selected", pid === id ? "true" : "false");
    }
    for (const [pid, panel] of Object.entries(panelEls)) {
      panel.style.display = pid === id ? "block" : "none";
    }
  };

  for (const def of panelDefs) {
    const btn = el(
      "button",
      { type: "button", class: "settings-tab", role: "tab", onclick: () => show(def.id) },
      el("span", { "aria-hidden": "true" }, def.icon),
      def.label
    );
    tabButtons[def.id] = btn;
    tabs.append(btn);
    const panel = el("div", { class: "settings-panel", role: "tabpanel" });
    panelEls[def.id] = panel;
    panels.append(panel);
  }
  card.append(tabs, panels);

  const textField = (key, label, opts = {}) => {
    const field = fieldShell(label, `sc-${key}`, { wide: opts.wide });
    const input = opts.textarea
      ? el("textarea", {
          id: `sc-${key}`,
          name: key,
          rows: opts.rows || 2,
          placeholder: opts.placeholder || "",
        }, sc[key] ?? "")
      : el("input", {
          id: `sc-${key}`,
          name: key,
          type: opts.type || "text",
          value: sc[key] ?? "",
          placeholder: opts.placeholder || "",
        });
    field.append(input);
    if (opts.help) field.append(el("p", { class: "field-help" }, opts.help));
    return field;
  };

  // --- Identity ---
  const identityGrid = el("div", { class: "field-grid" });
  identityGrid.append(
    textField("name", "Site name", { placeholder: "Valasaravakkam Samithi" }),
    textField("shortName", "Short name", { placeholder: "SSSSO" }),
    textField("orgName", "Organisation name", { wide: true, placeholder: "Sri Sathya Sai Seva Organisation" }),
    textField("zone", "Zone", { placeholder: "Chennai Metro West" }),
    textField("tagline", "Tagline", { textarea: true, wide: true, rows: 2 })
  );
  panelEls.identity.append(identityGrid);

  // --- Contact ---
  const contactGrid = el("div", { class: "field-grid" });
  contactGrid.append(
    textField("email", "Email", { type: "email", placeholder: "samithi@example.org" }),
    textField("phone", "Phone", { type: "tel", placeholder: "+91 …" }),
    textField("address", "Address", { textarea: true, wide: true, rows: 2 }),
    textField("whatsapp", "WhatsApp group link", {
      type: "url",
      wide: true,
      help: "Used by the “Join us” button. Leave blank to hide it.",
    }),
    textField("youtube", "YouTube link", { type: "url", wide: true }),
    textField("mapsEmbed", "Google Maps embed URL", {
      textarea: true,
      wide: true,
      rows: 2,
      help: "The map shown in the contact section.",
    })
  );
  panelEls.contact.append(contactGrid);

  // --- Repeatable lists ---
  function listEditor(panel, kind, rows, template, fields) {
    const box = el("div", { class: "repeat-list" });
    const paint = () => {
      box.innerHTML = "";
      if (!rows.length) box.append(el("p", { class: "field-help" }, `No ${kind} yet.`));
      rows.forEach((row, i) => {
        const line = el("div", { class: "repeat-row" });
        line.append(el("span", { class: "repeat-index" }, String(i + 1)));
        for (const f of fields) {
          line.append(
            el("input", {
              type: "text",
              value: row[f.key] || "",
              placeholder: f.placeholder,
              class: f.wide ? "grow" : "",
              oninput: (e) => {
                row[f.key] = e.target.value;
                markDirty();
              },
            })
          );
        }
        line.append(
          el(
            "button",
            {
              type: "button",
              class: "btn btn-danger btn-sm",
              title: `Remove ${kind}`,
              onclick: () => {
                rows.splice(i, 1);
                markDirty();
                paint();
              },
            },
            "✕"
          )
        );
        box.append(line);
      });
      box.append(
        el(
          "button",
          {
            type: "button",
            class: "btn btn-ghost btn-sm",
            onclick: () => {
              rows.push(template());
              markDirty();
              paint();
            },
          },
          `+ Add ${kind}`
        )
      );
    };
    paint();
    panel.append(box);
  }

  panelEls.links.append(
    el("p", { class: "settings-help" }, "Icons use Bootstrap Icons names, e.g. bi-facebook, bi-youtube, bi-whatsapp.")
  );
  listEditor(
    panelEls.links,
    "social link",
    social,
    () => ({ label: "", icon: "bi-link-45deg", href: "" }),
    [
      { key: "label", placeholder: "Label" },
      { key: "icon", placeholder: "Icon key" },
      { key: "href", placeholder: "https://…", wide: true },
    ]
  );

  panelEls.nav.append(
    el("p", { class: "settings-help" }, "These are the links in the site header. Use #section for a homepage anchor.")
  );
  listEditor(
    panelEls.nav,
    "nav link",
    nav,
    () => ({ label: "", href: "#hero", icon: "bi-link-45deg" }),
    [
      { key: "label", placeholder: "Label" },
      { key: "href", placeholder: "#section", wide: true },
      { key: "icon", placeholder: "Icon key" },
    ]
  );

  // --- Theme (multi-tenant session mode only) ---
  if (sessionMode) {
    const THEMES = [
      { id: "theme-1", label: "Sai Blue", swatch: "linear-gradient(135deg,#1e64d8,#1a56bd)" },
      { id: "theme-2", label: "Temple Gold", swatch: "linear-gradient(135deg,#8a5a00,#6e4700)" },
      { id: "theme-3", label: "Emerald", swatch: "linear-gradient(135deg,#0e7a4f,#0b5f3e)" },
      { id: "theme-4", label: "Maroon", swatch: "linear-gradient(135deg,#a31621,#7f1019)" },
      { id: "theme-5", label: "Ocean Teal", swatch: "linear-gradient(135deg,#0b6e6e,#085858)" },
    ];
    let pickedTheme = (store.samithi && store.samithi.theme) || "theme-1";
    const themeBox = el("div", { class: "theme-grid" });
    const paintTheme = () => {
      themeBox.innerHTML = "";
      for (const t of THEMES) {
        themeBox.append(
          el(
            "button",
            {
              type: "button",
              class: `theme-card${pickedTheme === t.id ? " active" : ""}`,
              onclick: () => {
                pickedTheme = t.id;
                paintTheme();
              },
            },
            el("span", { class: "theme-swatch", style: { background: t.swatch } }),
            el("span", null, t.label)
          )
        );
      }
    };
    paintTheme();
    panelEls.theme.append(
      el("p", { class: "settings-help" }, "Choose the colour palette used on the public website."),
      themeBox,
      el(
        "button",
        {
          type: "button",
          class: "btn btn-primary btn-sm",
          style: { marginTop: "12px" },
          onclick: async () => {
            try {
              const res = isOwner()
                ? await api(`/samithis/${encodeURIComponent(activeSamithi)}`, {
                    method: "PUT",
                    body: JSON.stringify({ theme: pickedTheme }),
                  })
                : await api("/samithi", { method: "PUT", body: JSON.stringify({ theme: pickedTheme }) });
              if (store.samithi) store.samithi.theme = res.theme || pickedTheme;
              toast("✅ Theme applied — reload the website to see it");
            } catch (err) {
              toast(err.message, "err");
            }
          },
        },
        "Apply theme"
      )
    );
  }

  // --- Save ---
  card.append(
    el(
      "div",
      { class: "editor-actions" },
      el("span", { class: "editor-hint" }, "Saved as a draft until you publish"),
      el("div", { class: "spacer" }),
      el(
        "button",
        {
          type: "button",
          class: "btn btn-primary",
          onclick: () => {
            const sc2 = {};
            card.querySelectorAll("input[name], textarea[name]").forEach((input) => {
              if (input.name.startsWith("social-") || input.name.startsWith("nav-")) return;
              sc2[input.name] = input.value;
            });
            pushSnapshot();
            store.siteconfig = {
              siteConfig: sc2,
              socialLinks: social.filter((s) => s && (s.label || s.href)),
              navLinks: nav.filter((n) => n && (n.label || n.href)),
            };
            markDirty();
            render();
            toast("✅ Site settings updated — publish to go live");
          },
        },
        "💾 Save settings"
      )
    )
  );

  view.append(card);

  const paintPreview = () => {
    const val = (k) => card.querySelector(`[name="${k}"]`)?.value?.trim() || "";
    previewName.textContent = val("name") || "Site name";
    previewTag.textContent = val("tagline") || "Tagline";
    previewContact.textContent = [val("phone"), val("email")].filter(Boolean).join(" · ") || "Phone · Email";
  };
  card.addEventListener("input", paintPreview);
  paintPreview();
  show("identity");
}

/* ================================================================
   Field definitions & helpers
   ================================================================ */

/* ================================================================
   Content schema
   ----------------------------------------------------------------
   One description per collection drives the whole editor: labels,
   grouping, input types, placeholders and help text. Adding a field
   here is enough for it to appear in the right place.
   ================================================================ */

const ICON_OPTIONS = {
  services: [
    { value: "fa-om", label: "🕉️ Sacred chant" },
    { value: "fa-drum", label: "🥁 Bhajans" },
    { value: "fa-users", label: "👥 Group activity" },
    { value: "fa-utensils", label: "🍲 Food seva" },
    { value: "fa-bag-shopping", label: "🛍️ Grocery seva" },
    { value: "fa-book-open", label: "📖 Study circle" },
    { value: "fa-hand-holding-heart", label: "🤲 Service" },
  ],
  stats: [
    { value: "bi-emoji-smile", label: "🙂 Members" },
    { value: "bi-journal-richtext", label: "📖 Balvikas children" },
    { value: "bi-house", label: "🏠 Centres" },
    { value: "bi-people", label: "👥 Youth" },
  ],
};

const SCHEMA = {
  events: {
    singular: "event",
    intro: "Events appear on the homepage until they end, then hide themselves automatically.",
    groups: [
      { title: "Event details", fields: ["title", "description"] },
      { title: "When", fields: ["startsAt", "endsAt", "date"] },
      { title: "Where", fields: ["location", "address", "mapsUrl"] },
      { title: "Contact", fields: ["contact"] },
    ],
    fields: {
      title: { label: "Event title", placeholder: "e.g. Guru Purnima celebrations", required: true },
      description: { label: "Description", type: "textarea", rows: 4, placeholder: "What happens at this event?" },
      startsAt: { label: "Starts", type: "datetime-local", help: "When the event begins." },
      endsAt: { label: "Ends", type: "datetime-local", help: "The event hides after this time. For a multi-day programme set the last day here — the site shows the full start–end range. If left blank it hides at the start time." },
      date: { label: "Date label (optional)", placeholder: "Sat 5 Jul, 7:00 AM", help: "Overrides the date shown on the site. Leave blank to format it from “Starts”." },
      location: { label: "Venue", placeholder: "e.g. Valasaravakkam Samithi" },
      address: { label: "Address", type: "textarea", rows: 2, placeholder: "Street, area, city" },
      mapsUrl: { label: "Google Maps link", type: "url", placeholder: "https://maps.app.goo.gl/…" },
      contact: { label: "Contact", placeholder: "Phone or email for enquiries" },
    },
  },
  services: {
    singular: "service",
    intro: "Weekly services appear as cards on the homepage and feed the This Week list.",
    groups: [
      { title: "Service details", fields: ["icon", "title", "description"] },
      {
        title: "Recurring schedule (This Week)",
        fields: ["schedule.kind", "schedule.weekday", "schedule.nth", "schedule.day", "schedule.time", "schedule.venue"],
        note: "Only the fields your repeat pattern needs are used: weekday for weekly / nth / last, occurrence for nth, day-of-month for monthly.",
      },
    ],
    fields: {
      icon: { label: "Icon", type: "select", options: ICON_OPTIONS.services, help: "The symbol shown on the card." },
      title: { label: "Service name", placeholder: "e.g. Bhajans", required: true },
      description: { label: "Description", type: "textarea", rows: 5, placeholder: "What happens, when and where?" },
      "schedule.kind": {
        label: "Repeats",
        type: "select",
        options: [
          { value: "weekly", label: "Every week" },
          { value: "nth-weekday", label: "Nth weekday of the month" },
          { value: "last-weekday", label: "Last weekday of the month" },
          { value: "monthly-day", label: "Day of the month" },
        ],
      },
      "schedule.weekday": {
        label: "Weekday",
        type: "select",
        coerce: "number",
        options: [
          { value: "", label: "Not set" },
          { value: 0, label: "Sunday" },
          { value: 1, label: "Monday" },
          { value: 2, label: "Tuesday" },
          { value: 3, label: "Wednesday" },
          { value: 4, label: "Thursday" },
          { value: 5, label: "Friday" },
          { value: 6, label: "Saturday" },
        ],
        help: "Used by weekly, nth-weekday and last-weekday.",
      },
      "schedule.nth": { label: "Which occurrence", type: "number", min: 1, max: 5, help: "e.g. 3 = third Saturday. Used by nth-weekday." },
      "schedule.day": { label: "Day of month", type: "number", min: 1, max: 31, help: "Used by monthly-day." },
      "schedule.time": { label: "Time", placeholder: "e.g. 5:30 – 7:00 PM" },
      "schedule.venue": { label: "Venue", placeholder: "e.g. Samithi, Alwartirunagar" },
    },
  },
  coordinators: {
    singular: "coordinator",
    intro: "Coordinators are the seva council shown on the homepage.",
    groups: [
      { title: "Person", fields: ["name", "role", "image"] },
      { title: "About", fields: ["description"] },
    ],
    fields: {
      name: { label: "Full name", placeholder: "e.g. Anand N S", required: true },
      role: { label: "Role", placeholder: "e.g. Convenor" },
      image: { label: "Photo", type: "image", help: "Optional. A square photo works best." },
      description: { label: "Responsibilities", type: "textarea", rows: 5 },
    },
  },
  gallery: {
    singular: "gallery folder",
    intro: "Folders group photos on the gallery pages.",
    groups: [],
    fields: {},
  },
  homegallery: {
    singular: "memory",
    intro: "These photos appear in the Memories strip on the homepage.",
    groups: [
      { title: "Photo", fields: ["src"] },
      { title: "Caption", fields: ["title", "description"] },
    ],
    fields: {
      src: { label: "Photo", type: "image", required: true },
      title: { label: "Title", placeholder: "e.g. Summer Camp" },
      description: { label: "Caption", placeholder: "A short description", type: "text" },
    },
  },
  about: {
    singular: "about section",
    intro: "The About section explains the Samithi's core activities.",
    groups: [{ title: "Section", fields: ["heading", "items"] }],
    fields: {
      heading: { label: "Heading", placeholder: "e.g. Core Activities of the Samithi" },
      items: { label: "Activity points", type: "items", help: "Each point has a bold lead-in and a short explanation." },
    },
  },
  content: {
    singular: "text override",
    intro: "Override a heading, paragraph or button label shown on the public site. Leave the value blank to fall back to the built-in text.",
    groups: [{ title: "Text", fields: ["key", "value"] }],
    fields: {
      key: { label: "Content key", datalist: CONTENT_KEY_SUGGESTIONS, help: "Pick a suggestion or type your own key. Blank values fall back to the built-in text." },
      value: { label: "Text", type: "textarea", rows: 4, placeholder: "The text shown on the site" },
    },
  },
  stats: {
    singular: "counter",
    intro: "The four counters under the hero image.",
    groups: [{ title: "Counter", fields: ["icon", "value", "label", "suffix"] }],
    fields: {
      icon: { label: "Icon", type: "select", options: ICON_OPTIONS.stats },
      value: { label: "Number", type: "number", placeholder: "132" },
      label: { label: "Label", placeholder: "e.g. Total Members", required: true },
      suffix: { label: "Sub-label", placeholder: "e.g. in our Samithi" },
    },
  },
  activities: {
    singular: "activity level",
    intro: "Percentage bars. The whole section hides itself when this list is empty.",
    groups: [{ title: "Activity", fields: ["name", "value"] }],
    fields: {
      name: { label: "Activity", placeholder: "e.g. Bhajans" },
      value: { label: "Percentage", type: "number", min: 0, max: 100, help: "A number from 0 to 100." },
    },
  },
  members: {
    singular: "member",
    intro: "Private member records. Never shown on the public website.",
    groups: [
      { title: "Member", fields: ["name", "role", "phone", "email"] },
      { title: "Notes", fields: ["notes"] },
    ],
    fields: {
      name: { label: "Full name", required: true },
      role: { label: "Role" },
      phone: { label: "Phone", type: "tel" },
      email: { label: "Email", type: "email" },
      notes: { label: "Notes", type: "textarea", rows: 3 },
    },
  },
  balvikas: {
    singular: "child",
    intro: "Private Balvikas records. Never shown on the public website.",
    groups: [
      { title: "Child", fields: ["name", "group", "age", "parent"] },
      { title: "Notes", fields: ["notes"] },
    ],
    fields: {
      name: { label: "Child's name", required: true },
      group: { label: "Group", placeholder: "e.g. Group 2" },
      age: { label: "Age", type: "number", min: 0, max: 18 },
      parent: { label: "Parent / guardian" },
      notes: { label: "Notes", type: "textarea", rows: 3 },
    },
  },
};

function humanize(key) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

/* ---------- Image upload field ---------- */

function uploadTarget() {
  if (sessionMode) {
    if (isOwner()) {
      if (!activeSamithi) {
        toast("Pick a samithi in Owner Console first", "err");
        return null;
      }
      return activeSamithi;
    }
    return session.samithi_id || null;
  }
  return "valasaravakkam";
}

function uploadUrl() {
  const target = uploadTarget();
  if (!target) return null;
  // Owner uploads must carry the target explicitly; convenors are fixed.
  const q = sessionMode && isOwner() ? `?samithi=${encodeURIComponent(target)}` : "";
  return { url: API + "/upload" + q, samithi: target };
}

/* ---------- Upload helper ---------- */

/** Upload one image file to the admin API and return its public URL. */
async function uploadImageFile(file) {
  const target = uploadUrl();
  if (!target) throw new Error("Upload target is not available");
  const res = await fetch(target.url, {
    method: "POST",
    headers: authHeaders({
      "Content-Type": "application/octet-stream",
      "X-Filename": file.name,
      "X-Samithi-Id": target.samithi,
    }),
    body: await file.arrayBuffer(),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Upload failed");
  return json.url;
}
/* ---------- Overlay ---------- */

/**
 * Modal shell used by every editor.
 *
 * contentFn(overlay) may return:
 *   - [body, actions]                    (legacy two-column-free editor)
 *   - { body, aside, actions }           (wide editor with a preview aside)
 */
function openOverlay(title, contentFn, options = {}) {
  const overlay = el("div", {
    class: "overlay",
    role: "dialog",
    "aria-modal": "true",
    "aria-label": title,
  });

  const editor = el("div", { class: `editor${options.wide ? " editor-wide" : ""}` });

  const onKey = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      overlay.remove();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      const primary = editor.querySelector(".editor-actions .btn-primary");
      if (primary) {
        e.preventDefault();
        primary.click();
      }
    }
  };

  // Removing the overlay must always drop the global key listener too.
  const nativeRemove = overlay.remove.bind(overlay);
  overlay.remove = () => {
    document.removeEventListener("keydown", onKey);
    nativeRemove();
  };

  const heading = el(
    "div",
    { class: "editor-heading" },
    el("span", { class: "editor-eyebrow" }, "Editor"),
    el("h3", null, title),
    options.subtitle ? el("p", { class: "editor-subtitle" }, options.subtitle) : null
  );

  editor.append(
    el(
      "div",
      { class: "editor-head" },
      options.icon ? el("span", { class: "editor-icon", "aria-hidden": "true" }, options.icon) : null,
      heading,
      el("button", { class: "btn btn-ghost btn-icon", "aria-label": "Close", onclick: () => overlay.remove() }, "✕")
    ),
    el(
      "div",
      { class: "editor-steps", "aria-hidden": "true" },
      el("span", { class: "editor-step is-now" }, el("b", null, "1"), " Edit details"),
      el("span", { class: "editor-step-arrow" }, "→"),
      el("span", { class: "editor-step" }, el("b", null, "2"), " Check the preview"),
      el("span", { class: "editor-step-arrow" }, "→"),
      el("span", { class: "editor-step" }, el("b", null, "3"), " Save, then publish")
    )
  );

  const result = contentFn(overlay);
  const parts = Array.isArray(result)
    ? { body: result[0], aside: null, actions: result[1] }
    : result || {};

  const body = el("div", { class: `editor-body${parts.aside ? " editor-split" : ""}` });
  if (parts.aside) {
    body.append(el("div", { class: "editor-main" }, parts.body));
    body.append(el("aside", { class: "editor-aside" }, parts.aside));
  } else if (parts.body) {
    body.append(parts.body);
  }

  editor.append(body);
  if (parts.actions) editor.append(parts.actions);
  overlay.append(editor);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.remove();
  });

  document.addEventListener("keydown", onKey);
  document.body.append(overlay);

  const first = editor.querySelector("input:not([type=hidden]), textarea, select");
  if (first) setTimeout(() => first.focus(), 50);
  return overlay;
}

/* ================================================================
   Owner console + account (multi-tenant SaaS, session mode)
   ================================================================ */

async function apiGet(path) {
  return api(path);
}

// Owner: pick a samithi context, manage samithis + convenors, view audit.
function renderOwner(view) {
  const card = el("div", { class: "card" });
  card.append(
    el("div", { class: "card-head" },
      el("div", null,
        el("h3", null, "👑 Owner Console"),
        el("p", null, `Signed in as ${session.name}. Manage samithis, logins and activity.`)))
  );
  const body = el("div", null, el("p", { style: { color: "var(--muted)", fontSize: "13px" } }, "Loading…"));
  card.append(body);
  view.append(card);

  (async () => {
    try {
      const [dir, audit] = await Promise.all([
        apiGet("/samithis").catch(() => ({ samithis: [] })),
        apiGet("/audit?limit=20").catch(() => ({ entries: [] })),
      ]);
      body.innerHTML = "";

      // --- Samithi picker + onboarding ---
      body.append(el("h3", { style: { fontSize: "14px", margin: "6px 0 10px", fontWeight: "700" } }, "🏛️ Samithis"));
      const list = el("div", { class: "activity-list" });
      for (const s of dir.samithis || []) {
        const managing = activeSamithi === s.slug;
        list.append(
          el("div", { class: "activity-item" },
            el("div", { class: "activity-dot", style: { background: managing ? "var(--green)" : "var(--muted-light)" } }),
            el("div", { style: { flex: "1" } },
              el("div", { style: { fontWeight: "600", fontSize: "13px" } }, `${s.name} (${s.slug})${managing ? " — managing" : ""}`),
              el("div", { style: { fontSize: "12px", color: "var(--muted)", marginTop: "2px" } }, s.district || "")),
            managing ? null : el("button", {
              class: "btn btn-primary btn-sm",
              onclick: async () => {
                setActiveSamithi(s.slug);
                activeCollection = null;
                try {
                  await loadAll();
                  toast(`✅ Managing ${s.name}`);
                } catch (e) { toast(e.message, "err"); }
              },
            }, "Manage"))
        );
      }
      body.append(list);

      const slugIn = el("input", { type: "text", placeholder: "slug, e.g. porur", style: { maxWidth: "160px" } });
      const nameIn = el("input", { type: "text", placeholder: "Samithi name", style: { flex: "1", minWidth: "160px" } });
      const distIn = el("input", { type: "text", placeholder: "District", style: { maxWidth: "140px" } });
      const createBtn = el("button", {
        class: "btn btn-primary btn-sm",
        onclick: async () => {
          const slug = slugIn.value.toLowerCase().trim();
          const name = nameIn.value.trim();
          if (!slug || !name) {
            toast("Slug and name are required", "err");
            return;
          }
          try {
            const r = await api("/samithis", { method: "POST", body: JSON.stringify({ slug, name, district: distIn.value.trim() }) });
            toast(`✅ Created — live at /s/${r.slug}`);
            logActivity("create", `Created samithi <strong>${name}</strong>`);
            render();
          } catch (e) { toast(e.message, "err"); }
        },
      }, "➕ Create samithi");
      body.append(el("div", { class: "sub-item", style: { marginTop: "8px" } }, slugIn, nameIn, distIn, createBtn));

      // --- Convenors ---
      body.append(el("hr", { class: "separator" }));
      body.append(el("h3", { style: { fontSize: "14px", margin: "6px 0 10px", fontWeight: "700" } }, "👥 Convenor logins"));
      const ulist = el("div", { class: "activity-list" });
      const redrawUsers = async () => {
        ulist.innerHTML = "";
        let fresh = [];
        try {
          fresh = (await apiGet("/convenors")).convenors || [];
        } catch (e) { toast(e.message, "err"); return; }
        for (const u of fresh) {
          ulist.append(
            el("div", { class: "activity-item" },
              el("div", { class: "activity-dot", style: { background: u.active ? "var(--green)" : "var(--red)" } }),
              el("div", { style: { flex: "1" } },
                el("div", { style: { fontWeight: "600", fontSize: "13px" } }, `${u.name} (${u.login})`),
                el("div", { style: { fontSize: "12px", color: "var(--muted)", marginTop: "2px" } }, `${u.samithi_id} · ${u.role}${u.active ? "" : " · disabled"}`)),
              el("button", {
                class: "btn btn-ghost btn-sm",
                onclick: async () => {
                  if (!confirm(`Reset password for ${u.login}? A new temporary password will be shown once.`)) return;
                  try {
                    const r = await api(`/convenors/${u.id}`, { method: "PUT", body: JSON.stringify({ resetPassword: true }) });
                    toast(`✅ New temporary password (copy now): ${r.tempPassword}`, "ok");
                    logActivity("update", `Reset password for <strong>${u.login}</strong>`);
                  } catch (e) { toast(e.message, "err"); }
                },
              }, "Reset PW"),
              el("button", {
                class: `btn ${u.active ? "btn-danger" : "btn-ghost"} btn-sm`,
                onclick: async () => {
                  const to = !u.active;
                  if (!confirm(`${to ? "Enable" : "Disable"} login ${u.login}?`)) return;
                  try {
                    await api(`/convenors/${u.id}`, { method: "PUT", body: JSON.stringify({ active: to }) });
                    toast(to ? "✅ Enabled" : "✅ Disabled");
                    redrawUsers();
                  } catch (e) { toast(e.message, "err"); }
                },
              }, u.active ? "Disable" : "Enable"))
          );
        }
      };
      await redrawUsers();
      body.append(ulist);
      const iName = el("input", { type: "text", placeholder: "Name", style: { flex: "1", minWidth: "120px" } });
      const iLogin = el("input", { type: "text", placeholder: "Login id", style: { maxWidth: "130px" } });
      const iSamithi = el("input", { type: "text", placeholder: "samithi slug", style: { maxWidth: "130px" } });
      const iEmail = el("input", { type: "text", placeholder: "Email (optional)", style: { maxWidth: "170px" } });
      const inviteBtn = el("button", {
        class: "btn btn-primary btn-sm",
        onclick: async () => {
          if (!iName.value.trim() || !iLogin.value.trim() || !iSamithi.value.trim()) {
            toast("Name, login id and samithi slug are required", "err");
            return;
          }
          try {
            const r = await api("/convenors", {
              method: "POST",
              body: JSON.stringify({ name: iName.value.trim(), login: iLogin.value.trim(), samithi_id: iSamithi.value.trim(), email: iEmail.value.trim() }),
            });
            toast(`✅ Invited ${r.login} — temporary password (copy now): ${r.tempPassword}`, "ok");
            logActivity("create", `Invited convenor <strong>${r.login}</strong>`);
            iName.value = iLogin.value = iSamithi.value = iEmail.value = "";
            redrawUsers();
          } catch (e) { toast(e.message, "err"); }
        },
      }, "📨 Invite convenor");
      body.append(el("div", { class: "sub-item", style: { marginTop: "8px" } }, iName, iLogin, iSamithi, iEmail, inviteBtn));

      // --- Recent activity ---
      body.append(el("hr", { class: "separator" }));
      body.append(el("h3", { style: { fontSize: "14px", margin: "6px 0 10px", fontWeight: "700" } }, "🕐 Recent activity"));
      const alist = el("div", { class: "activity-list" });
      for (const a of (audit.entries || []).slice(0, 20)) {
        alist.append(
          el("div", { class: "activity-item" },
            el("div", { class: "activity-dot", style: { background: "var(--primary)" } }),
            el("div", { style: { flex: "1", fontSize: "12px" } },
              el("span", { style: { fontWeight: "600" } }, `${a.actor} · ${a.action}`),
              a.samithi_id ? el("span", { style: { color: "var(--muted)" } }, ` · ${a.samithi_id}`) : null,
              a.detail ? el("div", { style: { color: "var(--muted)" } }, String(a.detail).slice(0, 120)) : null))
        );
      }
      if (!alist.children.length) alist.append(el("div", { class: "activity-empty" }, "No activity yet"));
      body.append(alist);

      // --- Suspend / unsuspend ---
      body.append(el("hr", { class: "separator" }));
      const sSlug = el("input", { type: "text", placeholder: "samithi slug", style: { maxWidth: "160px" } });
      const suspBtn = async (to) => {
        if (!sSlug.value.trim()) {
          toast("Enter a samithi slug", "err");
          return;
        }
        if (!confirm(`${to === "suspended" ? "Suspend" : "Re-activate"} ${sSlug.value.trim()}?`)) return;
        try {
          await api(`/samithis/${encodeURIComponent(sSlug.value.trim())}`, { method: "PUT", body: JSON.stringify({ status: to }) });
          toast(to === "suspended" ? "✅ Suspended" : "✅ Re-activated");
          logActivity("update", `${to === "suspended" ? "Suspended" : "Re-activated"} <strong>${sSlug.value.trim()}</strong>`);
        } catch (e) { toast(e.message, "err"); }
      };
      body.append(el("div", { class: "sub-item" }, sSlug,
        el("button", { class: "btn btn-danger btn-sm", onclick: () => suspBtn("suspended") }, "Suspend"),
        el("button", { class: "btn btn-ghost btn-sm", onclick: () => suspBtn("active") }, "Re-activate")));
    } catch (e) {
      body.innerHTML = "";
      body.append(el("div", { class: "empty" }, "Failed to load owner data: " + e.message));
    }
  })();
}

// Account: identity, password rotation, logout.
function renderAccount(view) {
  const card = el("div", { class: "card" });
  card.append(
    el("div", { class: "card-head" },
      el("div", null, el("h3", null, "👤 Account"), el("p", null, "Your sign-in and session.")))
  );
  const wrap = el("div", {});
  if (!session) {
    wrap.append(el("div", { class: "empty" }, "Not signed in."));
  } else {
    wrap.append(
      el("div", { style: { fontSize: "13px", lineHeight: "1.9", marginBottom: "12px" } },
        el("div", null, el("strong", null, "Name: "), session.name || "—"),
        el("div", null, el("strong", null, "Role: "), session.role || "—"),
        el("div", null, el("strong", null, "Mode: "), sessionMode ? "convenor session" : (legacyMode ? "legacy token" : "—")),
        el("div", null, el("strong", null, "Samithi: "), session.role === "owner" ? (activeSamithi || "— (pick one in Owner Console)") : (session.samithi_id || "—")))
    );
    if (sessionMode) {
      const oldIn = el("input", { type: "password", placeholder: "Current password", autocomplete: "current-password", style: { width: "100%" } });
      const newIn = el("input", { type: "password", placeholder: `New password (min ${8} chars)`, autocomplete: "new-password", style: { width: "100%" } });
      wrap.append(
        el("hr", { class: "separator" }),
        el("h3", { style: { fontSize: "14px", marginBottom: "10px", fontWeight: "700" } }, "🔑 Change password"),
        el("div", { class: "field" }, el("label", null, "Current password"), oldIn),
        el("div", { class: "field" }, el("label", null, "New password"), newIn),
        el("button", {
          class: "btn btn-primary btn-sm",
          onclick: async () => {
            try {
              await api("/auth/change-password", {
                method: "POST",
                body: JSON.stringify({ oldPassword: oldIn.value, newPassword: newIn.value }),
              });
              toast("✅ Password changed — please sign in again");
              logActivity("update", "Changed own password");
              await doLogout();
            } catch (e) { toast(e.message, "err"); }
          },
        }, "Change password")
      );
    } else {
      wrap.append(el("p", { style: { fontSize: "12px", color: "var(--muted)" } }, "Legacy token mode: restart the server with a new ADMIN_TOKEN to rotate the secret."));
    }
    wrap.append(
      el("hr", { class: "separator" }),
      el("button", {
        class: "btn btn-danger btn-sm",
        onclick: async () => { await doLogout(); },
      }, "⎋ Sign out")
    );
  }
  card.append(wrap);
  view.append(card);
}

async function doLogout() {
  try {
    if (sessionMode) {
      await fetch(apiUrl("/auth/logout"), {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
      }).catch(() => {});
    }
  } finally {
    clearSession();
    toast("Signed out — Sai Ram");
  }
}

/* ================================================================
   Save all
   ================================================================ */

async function saveAll() {
  if (sessionMode && isOwner() && !activeSamithi) {
    toast("Pick a samithi in the Owner Console first", "err");
    return;
  }
  const btn = $("#save-all");
  const btnLabel = btn ? btn.querySelector(".save-label") : null;
  if (btn) {
    btn.disabled = true;
    if (btnLabel) btnLabel.textContent = "Saving…";
    else btn.textContent = "Saving…";
  }
  const failed = [];
  try {
    if (sessionMode) {
      // Multi-tenant SaaS path: tenant-scoped content endpoints. Members /
      // balvikas have no content endpoint in v1 — they stay read-only here.
      const jobs = [];
      // Owners write with an explicit tenant context (?samithi=).
      const samithiQuery =
        isOwner() && activeSamithi ? `?samithi=${encodeURIComponent(activeSamithi)}` : "";
      const put = (collection, body, label) => jobs.push(
        api(`/content/${collection}${samithiQuery}`, { method: "PUT", body: JSON.stringify(body) })
          .catch((err) => failed.push(`${label}: ${err.message}`))
      );
      for (const name of ["events", "services", "coordinators", "stats", "activities", "homegallery", "content"]) {
        if (Array.isArray(store[name])) put(name, { items: store[name] }, name);
      }
      if (Array.isArray(store.gallery)) put("gallery", { categories: store.gallery }, "gallery");
      if (Array.isArray(store.about)) put("about", { sections: store.about }, "about");
      if (store.siteconfig) {
        put("siteconfig", {
          siteConfig: store.siteconfig.siteConfig || {},
          socialLinks: store.siteconfig.socialLinks || [],
          navLinks: store.siteconfig.navLinks || [],
        }, "site settings");
      }
      await Promise.all(jobs);
    } else {
      for (const c of COLLECTIONS) {
        try {
          await api(`/${c.name}`, { method: "PUT", body: JSON.stringify(store[c.name]) });
        } catch (err) {
          // Report per-collection failures instead of abandoning the rest.
          failed.push(`${c.label}: ${err.message}`);
        }
      }
    }
    if (failed.length > 0) {
      for (const f of failed) toast(f, "err");
      const s = $("#save-state");
      if (s) {
        s.textContent = `Save failed (${failed.length} collection(s))`;
        s.className = "save-state error";
      }
    } else {
      clearDirty("All changes saved");
      toast("✅ All changes saved");
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      if (btnLabel) btnLabel.textContent = "Save changes";
      else btn.textContent = "💾 Save changes";
    }
  }
}

/* ================================================================
   Init
   ================================================================ */

window.addEventListener("beforeunload", (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = "";
  }
});

$("#menu-btn").addEventListener("click", () => {
  const sidebar = $("#sidebar");
  const backdrop = $("#sidebar-backdrop");
  sidebar.classList.toggle("open");
  backdrop.classList.toggle("visible");
});
$("#sidebar-backdrop").addEventListener("click", () => {
  $("#sidebar").classList.remove("open");
  $("#sidebar-backdrop").classList.remove("visible");
});
const sidebarClose = $("#sidebar-close");
if (sidebarClose) {
  sidebarClose.addEventListener("click", () => {
    $("#sidebar").classList.remove("open");
    $("#sidebar-backdrop").classList.remove("visible");
  });
}
$("#save-all").addEventListener("click", saveAll);

// The publish bar appears whenever there are unsaved edits, so the
// draft → publish step is always visible wherever you are in the admin.
const publishSave = $("#publish-save");
if (publishSave) publishSave.addEventListener("click", saveAll);
const publishDiscard = $("#publish-discard");
if (publishDiscard) {
  publishDiscard.addEventListener("click", async () => {
    if (!dirty) return;
    if (!confirm("Discard all unsaved changes and reload the live content?")) return;
    try {
      await loadAll();
      setPublishBar(false);
      clearDirty("");
      toast("↻ Changes discarded — live content reloaded");
    } catch (e) {
      toast("Reload failed: " + e.message, "err");
    }
  });
}

// Ctrl/Cmd+S saves everything (the browser's "Save page" is never useful here).
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "s") {
    if (!authed) return;
    e.preventDefault();
    saveAll();
  }
});

// Re-pull the live content (useful when another convenor edited it, or when
// the admin was opened against a different API origin).
$("#reload-live").addEventListener("click", async () => {
  if (dirty && !confirm("Reload live content and discard unsaved changes?")) return;
  const btn = $("#reload-live");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "…";
  }
  try {
    dirty = false;
    setPublishBar(false);
    const s = $("#save-state");
    if (s) {
      s.textContent = "";
      s.className = "save-state";
    }
    await loadAll();
    toast("✅ Live content reloaded");
  } catch (e) {
    toast("Reload failed: " + e.message, "err");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "↻";
    }
  }
});
// Open the live site. When the admin is served standalone on its own port
// (dev: :3001) "/" is the admin itself, so jump to the site on :3000.
// In production the admin sits behind the site's /admin proxy where "/"
// is already the site.
$("#open-site").addEventListener("click", () => {
  const standalone =
    window.location.port === "3001" && window.location.hostname === "localhost";
  const siteUrl = standalone
    ? `${window.location.protocol}//${window.location.hostname}:3000`
    : "/";
  window.open(siteUrl, "_blank");
});

// Quick Add dropdown
$("#quick-add-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  const dd = $("#quick-add-dropdown");
  dd.classList.toggle("open");
});
document.addEventListener("click", (e) => {
  const dd = $("#quick-add-dropdown");
  const btn = $("#quick-add-btn");
  if (dd && !dd.contains(e.target) && !btn.contains(e.target)) {
    dd.classList.remove("open");
  }
});

// Undo / Redo buttons
$("#undo-btn").addEventListener("click", undo);
$("#redo-btn").addEventListener("click", redo);

/* ================================================================
   Theme Toggle (Light / Dark)
   ================================================================ */

function getPreferredTheme() {
  // Light-first: only an explicit stored choice enables dark; the OS
  // preference never auto-switches the admin theme.
  const saved = localStorage.getItem("samithi-admin-theme");
  if (saved) return saved;
  return "light";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("samithi-admin-theme", theme);
  // Toggle icons are owned by CSS (.theme-icon-light/.theme-icon-dark);
  // never overwrite .theme-toggle-thumb content from JS.
}

// Apply theme immediately to avoid flash
applyTheme(getPreferredTheme());

$("#theme-toggle").addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(current === "dark" ? "light" : "dark");
});

// Topbar search trigger — same command palette as Ctrl+K.
const paletteBtn = $("#palette-btn");
if (paletteBtn) paletteBtn.addEventListener("click", () => openCommandPalette());

/* ================================================================
   Activity Log
   ================================================================ */

const activityLog = [];

function logActivity(type, text) {
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  activityLog.unshift({ type, text, time });
  if (activityLog.length > 50) activityLog.pop();
  renderActivityLog();
}

function renderActivityLog() {
  const body = $("#activity-body");
  if (!body) return;
  if (activityLog.length === 0) {
    body.innerHTML = "";
    body.append(el("div", { class: "activity-empty" }, "No changes yet"));
    return;
  }
  body.innerHTML = "";
  const colors = { create: "var(--green)", update: "var(--primary)", delete: "var(--red)", save: "var(--accent)", reorder: "var(--orange)" };
  for (const entry of activityLog) {
    body.append(
      el(
        "div",
        { class: "activity-entry" },
        el("div", { class: "activity-dot", style: { background: colors[entry.type] || "var(--muted)" } }),
        el("div", { class: "activity-text", html: entry.text }),
        el("span", { class: "activity-time" }, entry.time)
      )
    );
  }
}

$("#activity-toggle").addEventListener("click", () => {
  $("#activity-panel").classList.toggle("open");
});

// Close activity/version panels when clicking outside
document.addEventListener("click", (e) => {
  const actPanel = $("#activity-panel");
  const actToggle = $("#activity-toggle");
  if (actPanel && !actPanel.contains(e.target) && !actToggle.contains(e.target)) {
    actPanel.classList.remove("open");
  }
  const verPanel = $("#version-panel");
  const verToggle = $("#version-toggle");
  if (verPanel && !verPanel.contains(e.target) && !verToggle.contains(e.target)) {
    verPanel.classList.remove("open");
  }
});

/* ================================================================
   Command Palette (Ctrl+K)
   ================================================================ */

let cmdOpen = false;
let cmdActiveIndex = 0;

function openCommandPalette() {
  const overlay = $("#cmd-overlay");
  overlay.innerHTML = "";
  overlay.style.display = "flex";
  cmdOpen = true;
  cmdActiveIndex = 0;

  const palette = el("div", { class: "cmd-palette" });

  // Input
  const inputWrap = el("div", { class: "cmd-input-wrap" });
  const input = el("input", {
    class: "cmd-input",
    type: "text",
    placeholder: "Type a command or search...",
  });
  inputWrap.append(
    el("span", { class: "cmd-icon" }, "🔍"),
    input,
    el("span", { class: "cmd-kbd" }, "ESC")
  );
  palette.append(inputWrap);

  // Results
  const results = el("div", { class: "cmd-results" });
  palette.append(results);

  // Footer
  const footer = el("div", { class: "cmd-footer" });
  footer.append(
    el("span", {}, "Navigate with "),
    el("kbd", {}, "↑↓"),
    el("span", {}, " to select, "),
    el("kbd", {}, "Enter"),
    el("span", {}, " to open")
  );
  palette.append(footer);

  overlay.append(palette);

  // Build commands list
  const commands = buildCommands();

  function renderCmdResults(query) {
    results.innerHTML = "";
    const filtered = query
      ? commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()) || (c.keywords && c.keywords.some((k) => k.includes(query.toLowerCase()))))
      : commands;

    if (filtered.length === 0) {
      results.append(el("div", { class: "cmd-empty" }, `No results for "${query}"`));
      return;
    }

    cmdActiveIndex = 0;
    filtered.forEach((cmd, i) => {
      const item = el(
        "div",
        {
          class: `cmd-item${i === 0 ? " active" : ""}`,
          onclick: () => { closeCommandPalette(); cmd.action(); },
          "data-index": String(i),
        },
        el("span", { class: "cmd-item-icon" }, cmd.icon),
        el("span", { class: "cmd-item-label" }, cmd.label),
        cmd.hint ? el("span", { class: "cmd-item-hint" }, cmd.hint) : null,
        cmd.kbd ? el("span", { class: "cmd-item-kbd" }, cmd.kbd) : null
      );
      results.append(item);
    });
  }

  renderCmdResults("");

  // Input events
  input.addEventListener("input", () => renderCmdResults(input.value));

  input.addEventListener("keydown", (e) => {
    const items = results.querySelectorAll(".cmd-item");
    if (e.key === "ArrowDown") {
      e.preventDefault();
      cmdActiveIndex = Math.min(cmdActiveIndex + 1, items.length - 1);
      updateCmdActive(items);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      cmdActiveIndex = Math.max(cmdActiveIndex - 1, 0);
      updateCmdActive(items);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (items[cmdActiveIndex]) items[cmdActiveIndex].click();
    } else if (e.key === "Escape") {
      closeCommandPalette();
    }
  });

  // Focus input
  setTimeout(() => input.focus(), 50);

  // Click overlay to close
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeCommandPalette();
  });
}

function updateCmdActive(items) {
  items.forEach((item, i) => {
    item.classList.toggle("active", i === cmdActiveIndex);
  });
  // Scroll into view
  if (items[cmdActiveIndex]) items[cmdActiveIndex].scrollIntoView({ block: "nearest" });
}

function closeCommandPalette() {
  $("#cmd-overlay").style.display = "none";
  cmdOpen = false;
}

function buildCommands() {
  const cmds = [
    { icon: "📊", label: "Dashboard", hint: "Overview", action: () => selectCollection(null) },
    { icon: "💾", label: "Save All Changes", kbd: "Ctrl+S", action: () => saveAll() },
    { icon: "👤", label: "Account", keywords: ["account", "password", "logout", "sign out"], action: () => selectCollection("account") },
    { icon: "⎋", label: "Sign Out", keywords: ["logout", "sign out", "exit"], action: () => doLogout() },    { icon: "↩", label: "Undo", kbd: "Ctrl+Z", keywords: ["undo", "revert"], action: () => undo() },
    { icon: "↪", label: "Redo", kbd: "Ctrl+Shift+Z", keywords: ["redo"], action: () => redo() },
    { icon: "☀️", label: "Toggle Dark Mode", action: () => { const t = document.documentElement.getAttribute("data-theme") || "light"; applyTheme(t === "dark" ? "light" : "dark"); } },
    { icon: "↗️", label: "View Live Site", action: () => window.open("/", "_blank") },
    { icon: "📥", label: "Export All Data as JSON", action: () => exportAllData() },
    { icon: "📤", label: "Import Data from JSON", action: () => openImportModal() },
    { icon: "🕐", label: "Version History", kbd: "Ctrl+H", keywords: ["version", "history", "backup", "restore"], action: () => { closeCommandPalette(); openVersionPanel(); } },
    { icon: "💾", label: "Create Named Backup", kbd: "Ctrl+B", keywords: ["backup", "snapshot"], action: () => { closeCommandPalette(); $("#create-backup-btn").click(); } },
    { icon: "📊", label: "Storage Usage", keywords: ["storage", "quota", "size"], action: () => showStorageUsage() },
  ];

  for (const c of COLLECTIONS) {
    const count = Array.isArray(store[c.name]) ? store[c.name].length : null;
    cmds.push({
      icon: c.icon,
      label: `${c.label}${count !== null ? ` (${count})` : ""}`,
      hint: c.group,
      keywords: [c.name, c.group.toLowerCase()],
      action: () => selectCollection(c.name),
    });
  }

  return cmds;
}

// Global keyboard shortcuts
document.addEventListener("keydown", (e) => {
  // Ctrl+K or Cmd+K — Command Palette
  if ((e.ctrlKey || e.metaKey) && e.key === "k") {
    e.preventDefault();
    if (cmdOpen) closeCommandPalette();
    else openCommandPalette();
    return;
  }

  // Ctrl+S or Cmd+S — Save All
  if ((e.ctrlKey || e.metaKey) && e.key === "s") {
    e.preventDefault();
    if (dirty && !isSaving) saveAll();
    return;
  }

  // Ctrl+Z or Cmd+Z — Undo
  if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
    e.preventDefault();
    undo();
    return;
  }

  // Ctrl+Shift+Z or Cmd+Shift+Z — Redo
  if ((e.ctrlKey || e.metaKey) && e.key === "z" && e.shiftKey) {
    e.preventDefault();
    redo();
    return;
  }

  // Ctrl+Y or Cmd+Y — Redo (alternative)
  if ((e.ctrlKey || e.metaKey) && e.key === "y") {
    e.preventDefault();
    redo();
    return;
  }

  // Ctrl+B or Cmd+B — Quick Backup
  if ((e.ctrlKey || e.metaKey) && e.key === "b") {
    e.preventDefault();
    createNamedBackup("Quick backup " + new Date().toLocaleTimeString());
    return;
  }

  // Escape — Close modals/palette
  if (e.key === "Escape") {
    if (cmdOpen) {
      closeCommandPalette();
      return;
    }
    // Close any open overlay
    const overlay = $(".overlay");
    if (overlay) overlay.remove();
  }
});

/* ================================================================
   Loading Spinner
   ================================================================ */

function showSpinner(label = "Saving...") {
  const overlay = el("div", { class: "spinner-overlay" });
  overlay.append(
    el("div", { style: { textAlign: "center" } },
      el("div", { class: "spinner-wrap" },
        el("img", { class: "spinner-emblem", src: "_ui/img/sssso-emblem-192.png", alt: "" }),
        el("div", { class: "spinner-ring" })
      ),
      el("div", { class: "spinner-label" }, label)
    )
  );
  document.body.append(overlay);
  return overlay;
}

/* ================================================================
   Data Validation
   ================================================================ */

function validateForm(form, rules) {
  let valid = true;
  // Clear previous errors
  form.querySelectorAll(".field.error").forEach((f) => f.classList.remove("error"));
  form.querySelectorAll(".field-error").forEach((e) => e.remove());

  for (const [name, rule] of Object.entries(rules)) {
    const input = form.querySelector(`[name="${name}"]`);
    if (!input) continue;
    const value = input.value.trim();
    const field = input.closest(".field");

    if (rule.required && !value) {
      if (field) {
        field.classList.add("error");
        field.append(el("div", { class: "field-error" }, `⚠️ ${rule.message || "This field is required"}`));
      }
      valid = false;
    }

    if (rule.minLength && value.length < rule.minLength) {
      if (field) {
        field.classList.add("error");
        field.append(el("div", { class: "field-error" }, `⚠️ Minimum ${rule.minLength} characters`));
      }
      valid = false;
    }

    if (rule.pattern && !rule.pattern.test(value)) {
      if (field) {
        field.classList.add("error");
        field.append(el("div", { class: "field-error" }, `⚠️ ${rule.message || "Invalid format"}`));
      }
      valid = false;
    }
  }

  return valid;
}

// Validation rules per collection
const VALIDATION_RULES = {
  events: { title: { required: true, message: "Event title is required" } },
  services: { title: { required: true, message: "Service title is required" } },
  coordinators: { name: { required: true, message: "Name is required" } },
  gallery: { slug: { required: true, message: "Slug is required" }, label: { required: true, message: "Label is required" } },
  members: { name: { required: true, message: "Name is required" } },
  stats: { label: { required: true, message: "Label is required" } },
  homegallery: { src: { required: true, message: "Choose or upload a photo" } },
  content: { key: { required: true, message: "Content key is required" } },
};

/* ================================================================
   Export / Import All Data
   ================================================================ */

function exportAllData() {
  const json = JSON.stringify(store, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `samithi-all-data-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  logActivity("save", "Exported all data as JSON");
  toast("📥 All data exported");
}

function openImportModal() {
  openOverlay("Import Data from JSON", (overlay) => {
    const body = el("div", {});

    const zone = el("div", { class: "import-zone" });
    zone.append(
      el("div", { class: "import-icon" }, "📤"),
      el("div", { class: "import-text", html: "Drag a JSON file here or <strong>click to browse</strong>" })
    );

    const fileInput = el("input", {
      type: "file",
      accept: ".json,application/json",
      style: { display: "none" },
      onchange: (e) => handleImportFile(e.target.files[0], overlay),
    });

    zone.addEventListener("click", () => fileInput.click());
    zone.addEventListener("dragover", (e) => { e.preventDefault(); zone.classList.add("dragging"); });
    zone.addEventListener("dragleave", () => zone.classList.remove("dragging"));
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.classList.remove("dragging");
      if (e.dataTransfer.files[0]) handleImportFile(e.dataTransfer.files[0], overlay);
    });

    body.append(zone, fileInput);

    const actions = el(
      "div",
      { class: "editor-actions" },
      el("div", { class: "spacer" }),
      el("button", { class: "btn btn-ghost", onclick: () => overlay.remove() }, "Cancel")
    );
    return [body, actions];
  });
}

async function handleImportFile(file, overlay) {
  if (!file) return;
  try {
    const text = await file.text();
    const data = JSON.parse(text);

    // Validate structure
    if (typeof data !== "object" || data === null) {
      toast("Invalid JSON structure", "err");
      return;
    }

    // Schema validation before merging — a malformed import used to be
    // savable straight to the live site.
    const expected = new Set(COLLECTIONS.map((c) => c.name));
    const warnings = [];
    for (const key of Object.keys(data)) {
      if (!expected.has(key)) {
        warnings.push(`Unknown collection "${key}" skipped`);
        continue;
      }
      if (key === "siteconfig") {
        if (typeof data[key] !== "object" || data[key] === null || typeof data[key].siteConfig !== "object") {
          toast(`siteconfig must be an object with a siteConfig object — import aborted`, "err");
          return;
        }
        continue;
      }
      if (!Array.isArray(data[key])) {
        toast(`Collection "${key}" must be an array — import aborted`, "err");
        return;
      }
    }

    // Merge with existing store
    pushSnapshot();
    let imported = 0;
    for (const key of Object.keys(data)) {
      if (expected.has(key)) {
        store[key] = data[key];
        imported++;
      }
    }

    if (imported === 0) {
      toast("No matching collections found in file", "err");
      return;
    }
    for (const w of warnings) toast(w, "err");

    markDirty();
    overlay.remove();
    logActivity("update", `Imported data from <strong>${file.name}</strong> (${imported} collections)`);
    toast(`📤 Imported ${imported} collection(s) from ${file.name}`);
    render();
  } catch (err) {
    toast(`Import failed: ${err.message}`, "err");
  }
}

/* ================================================================
   Enhanced Save with Spinner + Activity Log
   ================================================================ */

const _originalSaveAll = saveAll;
saveAll = async function () {
  if (isSaving) return;
  isSaving = true;
  const spinner = showSpinner("Saving all changes...");
  try {
    await _originalSaveAll();
    logActivity("save", "All changes saved successfully");
    createAutoVersion("Auto-save on save");
  } finally {
    isSaving = false;
    spinner.remove();
  }
};

/* ================================================================
   Patch: Add activity logging to existing actions
   ================================================================ */

const _originalDeleteItem = deleteItem;
deleteItem = function (name, index) {
  const items = Array.isArray(store[name]) ? store[name] : [];
  const title = items[index] ? pickTitle(items[index]) : "item";
  _originalDeleteItem(name, index);
  logActivity("delete", `Deleted <strong>${title}</strong> from ${name}`);
};

const _originalEditItem = editItem;
editItem = function (name, index) {
  _originalEditItem(name, index);
  // Activity logging happens on save via overlay button
};

/* ================================================================
   Version History & Backup/Restore
   ================================================================ */

const VERSION_STORAGE_KEY = "samithi-version-history";
const BACKUP_STORAGE_KEY = "samithi-backups";
const MAX_AUTO_VERSIONS = 30;
let currentVersionTab = "auto";

function getAutoVersions() {
  try {
    return JSON.parse(localStorage.getItem(VERSION_STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveAutoVersions(versions) {
  try {
    localStorage.setItem(VERSION_STORAGE_KEY, JSON.stringify(versions));
  } catch {
    toast("Storage full — clearing old auto-saves", "err");
    const trimmed = versions.slice(-10);
    try {
      localStorage.setItem(VERSION_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Truly full store (private mode etc.): drop this version entirely.
    }
  }
}

function getBackups() {
  try {
    return JSON.parse(localStorage.getItem(BACKUP_STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveBackups(backups) {
  try {
    localStorage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(backups));
  } catch {
    toast("Storage full — try deleting some backups", "err");
  }
}

function createAutoVersion(label) {
  const versions = getAutoVersions();
  const snapshot = {
    id: "v" + Date.now(),
    label: label || "Auto-save",
    timestamp: new Date().toISOString(),
    data: cloneStore(),
    summary: getChangeSummary(),
  };
  versions.push(snapshot);
  if (versions.length > MAX_AUTO_VERSIONS) versions.shift();
  saveAutoVersions(versions);
  renderVersionPanel();
}

function createNamedBackup(name) {
  const backups = getBackups();
  const backup = {
    id: "b" + Date.now(),
    name: name || "Backup " + new Date().toLocaleString(),
    timestamp: new Date().toISOString(),
    data: cloneStore(),
    summary: "Full data snapshot",
  };
  backups.push(backup);
  saveBackups(backups);
  renderVersionPanel();
  toast(`💾 Backup "${backup.name}" created`);
  logActivity("save", `Created backup <strong>"${backup.name}"</strong>`);
}

function restoreVersion(id) {
  const allVersions = [...getAutoVersions(), ...getBackups()];
  const version = allVersions.find((v) => v.id === id);
  if (!version) return;

  if (!confirm(`Restore to "${version.label || version.name}"?\n\nCurrent unsaved changes will be lost.`)) return;

  // Save current state as auto-version before restoring
  createAutoVersion("Before restore");

  store = cloneStore(version.data);
  markDirty();
  render();
  toast(`↩ Restored to "${version.label || version.name}"`);
  logActivity("update", `Restored to version <strong>"${version.label || version.name}"</strong>`);
}

function deleteVersion(id) {
  if (!confirm("Delete this version?")) return;
  let versions = getAutoVersions();
  const before = versions.length;
  versions = versions.filter((v) => v.id !== id);
  if (versions.length < before) {
    saveAutoVersions(versions);
  } else {
    let backups = getBackups();
    backups = backups.filter((v) => v.id !== id);
    saveBackups(backups);
  }
  renderVersionPanel();
  toast("🗑️ Version deleted");
}

function getChangeSummary() {
  const parts = [];
  for (const c of COLLECTIONS) {
    const count = Array.isArray(store[c.name]) ? store[c.name].length : null;
    if (count !== null) parts.push(`${c.label}: ${count}`);
  }
  return parts.join(" · ");
}

function computeDiff(oldData, newData) {
  const diffs = [];
  for (const c of COLLECTIONS) {
    const oldArr = Array.isArray(oldData[c.name]) ? oldData[c.name] : [];
    const newArr = Array.isArray(newData[c.name]) ? newData[c.name] : [];
    const oldCount = oldArr.length;
    const newCount = newArr.length;
    if (oldCount !== newCount) {
      const diff = newCount - oldCount;
      diffs.push({
        collection: c.label,
        type: diff > 0 ? "add" : "remove",
        text: `${diff > 0 ? "+" : ""}${diff} item${Math.abs(diff) !== 1 ? "s" : ""}`,
      });
    }
    // Check for content changes (compare JSON of first few items)
    const maxCheck = Math.min(oldCount, newCount, 5);
    for (let i = 0; i < maxCheck; i++) {
      if (JSON.stringify(oldArr[i]) !== JSON.stringify(newArr[i])) {
        const title = pickTitle(newArr[i] || oldArr[i]);
        diffs.push({
          collection: c.label,
          type: "change",
          text: `Modified: ${title}`,
        });
        break; // One change per collection is enough
      }
    }
  }
  return diffs;
}

function showStorageUsage() {
  const autoVersions = getAutoVersions();
  const backups = getBackups();
  const autoSize = new Blob([JSON.stringify(autoVersions)]).size;
  const backupSize = new Blob([JSON.stringify(backups)]).size;
  const totalSize = autoSize + backupSize;

  openOverlay("Storage Usage", (overlay) => {
    const body = el("div", { style: { padding: "16px" } });

    const items = [
      { label: "Auto-save versions", count: autoVersions.length, size: autoSize, color: "var(--primary)" },
      { label: "Named backups", count: backups.length, size: backupSize, color: "var(--green)" },
    ];

    for (const item of items) {
      const row = el("div", { style: { display: "flex", alignItems: "center", gap: "12px", padding: "10px 0", borderBottom: "1px solid var(--border-light)" } });
      row.append(
        el("div", { style: { width: "8px", height: "8px", borderRadius: "50%", background: item.color, flexShrink: 0 } }),
        el("div", { style: { flex: 1 } },
          el("div", { style: { fontWeight: "600", fontSize: "13px" } }, item.label),
          el("div", { style: { fontSize: "11px", color: "var(--muted)" } }, `${item.count} item${item.count !== 1 ? "s" : ""}`)
        ),
        el("div", { style: { fontWeight: "600", fontSize: "13px", color: "var(--text-secondary)" } }, formatBytes(item.size))
      );
      body.append(row);
    }

    // Total
    body.append(el("div", { style: { display: "flex", justifyContent: "space-between", padding: "12px 0 0", fontWeight: "700", fontSize: "14px" } },
      el("span", null, "Total"),
      el("span", null, formatBytes(totalSize))
    ));

    body.append(el("div", { style: { fontSize: "11px", color: "var(--muted)", marginTop: "12px", padding: "8px", background: "var(--panel-2)", borderRadius: "var(--radius-sm)" } },
      "💡 localStorage typically has 5-10MB limit. Auto-saves are capped at 30. Delete old backups if storage is full."
    ));

    const actions = el("div", { class: "editor-actions" },
      el("div", { class: "spacer" }),
      el("button", { class: "btn btn-danger btn-sm", onclick: () => {
        if (confirm("Delete ALL auto-save versions?")) {
          saveAutoVersions([]);
          overlay.remove();
          showStorageUsage();
          toast("🗑️ Auto-saves cleared");
        }
      } }, "Clear Auto-saves"),
      el("button", { class: "btn btn-ghost", onclick: () => overlay.remove() }, "Close")
    );
    return [body, actions];
  });
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function showVersionDiff(versionId) {
  const allVersions = [...getAutoVersions(), ...getBackups()];
  const version = allVersions.find((v) => v.id === versionId);
  if (!version) return;

  const diffs = computeDiff(version.data, store);

  openOverlay(`Changes since "${version.label || version.name}"`, (overlay) => {
    const body = el("div", {});

    if (diffs.length === 0) {
      body.append(el("div", { class: "activity-empty" }, "No changes detected"));
    } else {
      body.append(el("div", { style: { fontSize: "12px", color: "var(--muted)", marginBottom: "8px" } }, `${diffs.length} change(s) since this version:`));
      const diffBox = el("div", { class: "version-diff" });
      for (const d of diffs) {
        const line = el("div", { style: { marginBottom: "4px" } });
        line.append(el("span", { class: "diff-section" }, `${d.collection}: `));
        line.append(el("span", {
          class: d.type === "add" ? "diff-add" : d.type === "remove" ? "diff-remove" : "",
          style: d.type === "change" ? { color: "var(--orange)" } : {},
        }, d.text));
        diffBox.append(line);
      }
      body.append(diffBox);
    }

    // Version summary
    if (version.summary) {
      body.append(el("div", { style: { fontSize: "11px", color: "var(--muted)", marginTop: "12px", padding: "8px", background: "var(--panel-2)", borderRadius: "var(--radius-sm)" } },
        el("strong", null, "Version snapshot: "), version.summary
      ));
    }

    const actions = el("div", { class: "editor-actions" },
      el("div", { class: "spacer" }),
      el("button", { class: "btn btn-ghost", onclick: () => overlay.remove() }, "Close"),
      el("button", { class: "btn btn-primary", onclick: () => { overlay.remove(); restoreVersion(versionId); } }, "↩ Restore This Version")
    );
    return [body, actions];
  });
}

/* ---------- Version History Panel UI ---------- */

let versionPanelOpen = false;

function renderVersionPanel() {
  const body = $("#version-body");
  if (!body) return;
  body.innerHTML = "";

  if (currentVersionTab === "auto") {
    const versions = getAutoVersions();
    if (versions.length === 0) {
      body.append(el("div", { class: "activity-empty" }, "No auto-saves yet\nVersions are created when you save changes."));
      return;
    }
    for (const v of versions.slice().reverse()) {
      body.append(renderVersionEntry(v, "auto"));
    }
  } else {
    const backups = getBackups();
    if (backups.length === 0) {
      body.append(el("div", { class: "activity-empty" }, "No named backups yet\nClick \"💾 Backup\" to create one."));
      return;
    }
    for (const b of backups.slice().reverse()) {
      body.append(renderVersionEntry(b, "backup"));
    }
  }
}

function renderVersionEntry(version, type) {
  const time = new Date(version.timestamp);
  const timeStr = time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const dateStr = time.toLocaleDateString([], { month: "short", day: "numeric" });
  const label = type === "backup" ? version.name : version.label;
  const summary = version.summary || "";

  const entry = el("div", { class: "version-entry" });

  const icon = el("div", { class: `version-icon ${type}` }, type === "backup" ? "💾" : "🕐");
  const info = el("div", { class: "version-info" });
  info.append(el("div", { class: "version-label" }, label || "Untitled"));
  const meta = el("div", { class: "version-meta" });
  meta.append(el("span", null, `${dateStr} ${timeStr}`));
  info.append(meta);
  if (summary) info.append(el("div", { class: "version-summary" }, summary));

  const actions = el("div", { class: "version-actions" });
  actions.append(
    el("button", { class: "btn btn-ghost", title: "View changes", onclick: () => showVersionDiff(version.id) }, "🔍"),
    el("button", { class: "btn btn-ghost", title: "Restore this version", onclick: () => restoreVersion(version.id) }, "↩"),
    el("button", { class: "btn btn-ghost", title: "Delete", onclick: () => deleteVersion(version.id) }, "🗑️")
  );

  entry.append(icon, info, actions);
  return entry;
}

function openVersionPanel() {
  const panel = $("#version-panel");
  panel.classList.add("open");
  versionPanelOpen = true;
  renderVersionPanel();
}

function closeVersionPanel() {
  $("#version-panel").classList.remove("open");
  versionPanelOpen = false;
}

function toggleVersionPanel() {
  if (versionPanelOpen) closeVersionPanel();
  else openVersionPanel();
}

// Tab switching
document.querySelectorAll(".version-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".version-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    currentVersionTab = tab.dataset.tab;
    renderVersionPanel();
  });
});

// Toggle button
$("#version-toggle").addEventListener("click", toggleVersionPanel);

// Create backup button
$("#create-backup-btn").addEventListener("click", () => {
  openOverlay("Create Named Backup", (overlay) => {
    const body = el("div", { style: { padding: "16px" } });
    const input = el("input", {
      type: "text",
      placeholder: "Backup name (e.g., Before event update)",
      style: { width: "100%", padding: "10px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", fontSize: "13px", fontFamily: "inherit", background: "var(--panel-2)", color: "var(--text)" },
    });
    body.append(el("div", { class: "field" }, el("label", null, "Backup Name"), input));
    body.append(el("div", { style: { fontSize: "11px", color: "var(--muted)", marginTop: "4px" } }, "This saves a full snapshot of all your data."));

    const actions = el("div", { class: "editor-actions" },
      el("div", { class: "spacer" }),
      el("button", { class: "btn btn-ghost", onclick: () => overlay.remove() }, "Cancel"),
      el("button", {
        class: "btn btn-primary",
        onclick: () => {
          const name = input.value.trim() || "Backup " + new Date().toLocaleString();
          createNamedBackup(name);
          overlay.remove();
        },
      }, "💾 Create Backup")
    );
    return [body, actions];
  });
});

// Close panel on outside click
document.addEventListener("click", (e) => {
  const panel = $("#version-panel");
  const toggle = $("#version-toggle");
  if (panel && !panel.contains(e.target) && !toggle.contains(e.target)) {
    panel.classList.remove("open");
    versionPanelOpen = false;
  }
});

// Auto-version on page unload if dirty
window.addEventListener("beforeunload", () => {
  if (dirty) {
    createAutoVersion("Auto-save on exit");
  }
});

/* ================================================================
   Mobile: Swipe-down to close bottom-sheet panels
   ================================================================ */

function addSwipeToClose(panelEl, closeFn) {
  if (!panelEl) return;
  let startY = 0;
  let currentY = 0;
  let isDragging = false;

  panelEl.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    // Only start if touching near the top of the panel
    const rect = panelEl.getBoundingClientRect();
    if (e.touches[0].clientY - rect.top > 60) return;
    startY = e.touches[0].clientY;
    isDragging = true;
    panelEl.style.transition = "none";
  }, { passive: true });

  panelEl.addEventListener("touchmove", (e) => {
    if (!isDragging) return;
    currentY = e.touches[0].clientY - startY;
    if (currentY > 0) {
      panelEl.style.transform = `translateY(${currentY}px)`;
      panelEl.style.opacity = String(1 - currentY / 300);
    }
  }, { passive: true });

  panelEl.addEventListener("touchend", () => {
    if (!isDragging) return;
    isDragging = false;
    panelEl.style.transition = "";
    panelEl.style.transform = "";
    panelEl.style.opacity = "";
    if (currentY > 100) {
      closeFn();
    }
    currentY = 0;
  }, { passive: true });
}

addSwipeToClose($("#activity-panel"), () => {
  $("#activity-panel").classList.remove("open");
});
addSwipeToClose($("#version-panel"), () => {
  $("#version-panel").classList.remove("open");
});

// Boot: a restored session resumes silently; a stored legacy token keeps
// working without forcing the login screen (old bookmarks, e2e harness);
// otherwise show sign-in first.
if (authed && sessionMode) {
  loadAll().catch((err) => {
    toast("Failed to load: " + err.message, "err");
    renderLogin($("#view"));
  });
} else if (sessionStorage.getItem("samithi_admin_token")) {
  legacyMode = true;
  authed = true;
  loadAll().catch((err) => {
    toast("Failed to load: " + err.message, "err");
    renderLogin($("#view"));
  });
} else {
  buildNav();
  render();
  updateUndoRedoButtons();
}
