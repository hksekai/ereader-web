const apps = [
  { id: "reader", name: "Reader", description: "A quiet place for your books", category: "Reading", icon: "book", installed: true },
  { id: "notes", name: "Notes", description: "Thoughts, lists, and little ideas", category: "Productivity", icon: "note" },
  { id: "weather", name: "Weather", description: "A simple forecast, at a glance", category: "Utility", icon: "sun" },
  { id: "browser", name: "Browser", description: "The open web, in comfortable type", category: "Internet", icon: "globe" },
  { id: "calendar", name: "Calendar", description: "Keep the days in order", category: "Productivity", icon: "calendar" },
  { id: "podcasts", name: "Podcasts", description: "Listen while the page turns", category: "Audio", icon: "audio" },
  { id: "calculator", name: "Calculator", description: "A clear, distraction-free calculator", category: "Utility", icon: "grid" },
  { id: "dictionary", name: "Dictionary", description: "Find the right word", category: "Reference", icon: "text" },
];

const icons = {
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M4 5v17m4-16h8m-8 4h8"/>',
  note: '<path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M8 12h8m-8 4h8"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18m0-18a15 15 0 0 0 0 18"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/>',
  audio: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  text: '<path d="M4 6V4h16v2M12 4v16m-4 0h8M7 10h3m4 0h3"/>',
};

const screen = document.querySelector("#screen");
const navButtons = [...document.querySelectorAll(".nav-button")];
const installed = new Set(["reader", ...JSON.parse(localStorage.getItem("paper-installed") || "[]")]);
let currentScreen = "home";
let refreshTimer;
let toastTimer;

function iconMarkup(type) {
  return `<span class="app-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${icons[type] || icons.grid}</svg></span>`;
}

function refresh() {
  screen.classList.remove("refreshing");
  if (document.documentElement.dataset.fastRefresh === "false") {
    screen.setAttribute("aria-busy", "false");
    return;
  }
  void screen.offsetWidth;
  screen.classList.add("refreshing");
  screen.setAttribute("aria-busy", "true");
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    screen.classList.remove("refreshing");
    screen.setAttribute("aria-busy", "false");
  }, 440);
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.querySelector(".device").append(toast);
  }
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 1700);
}

function setNavigation(active) {
  navButtons.forEach((button) => {
    const isActive = button.dataset.screen === active;
    button.classList.toggle("active", isActive);
    if (isActive) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
}

function renderHome() {
  const installedApps = apps.filter((app) => installed.has(app.id));
  screen.innerHTML = `
    <p class="eyebrow">Monday, October 14</p>
    <h1>Good morning.</h1>
    <p class="subtitle">A little space for what matters.</p>
    <article class="reading-card" data-open="reader" tabindex="0" role="button" aria-label="Continue reading The Secret Garden">
      <span class="book-tag">Continue reading · 38%</span>
      <h2>The Secret Garden</h2>
      <div class="reading-meta"><span>Frances Hodgson Burnett</span><span>Chapter 4</span></div>
      <div class="progress-track" aria-label="38 percent complete"><span></span></div>
    </article>
    <div class="section-heading"><h2>Your apps</h2><button class="text-button" data-screen="store">Explore library&nbsp; ↗</button></div>
    <div class="app-grid">
      ${installedApps.length ? installedApps.map((app) => `<button class="app-launch" data-open="${app.id}" aria-label="Open ${app.name}">${iconMarkup(app.icon)}<span>${app.name}</span></button>`).join("") : '<p class="empty-apps">Your home is ready for an app.</p>'}
    </div>
  `;
}

function renderStore() {
  screen.innerHTML = `
    <p class="eyebrow">Paper library</p>
    <h1>Find your next<br>little thing.</h1>
    <p class="subtitle">Thoughtful apps, made for a slower screen.</p>
    <div class="store-list">
      ${apps.map((app) => `
        <article class="store-item">
          ${iconMarkup(app.icon)}
          <div class="store-copy"><h3>${app.name}</h3><p>${app.description}</p></div>
          <button class="install-button ${installed.has(app.id) ? "installed" : ""}" data-install="${app.id}" aria-label="${installed.has(app.id) ? "Open" : "Install"} ${app.name}">${installed.has(app.id) ? "Open" : "Install"}</button>
        </article>`).join("")}
    </div>
    <p class="store-note">All apps in this concept library are free and designed for the e-ink display.</p>
  `;
}

function renderSettings() {
  screen.innerHTML = `
    <p class="eyebrow">Your device</p>
    <h1>Settings</h1>
    <p class="subtitle">Make this little screen yours.</p>
    <div class="settings-list">
      <div class="setting-row"><div><strong>Fast refresh</strong><small>Refresh the screen on every change</small></div><button class="toggle" role="switch" aria-checked="true" aria-label="Fast refresh"><span></span></button></div>
      <div class="setting-row"><div><strong>Warm light</strong><small>Keep the page soft after sunset</small></div><button class="toggle" role="switch" aria-checked="false" aria-label="Warm light"><span></span></button></div>
      <div class="setting-row"><div><strong>Installed apps</strong><small>${installed.size} apps on your home screen</small></div><span class="setting-value">${installed.size}</span></div>
      <div class="setting-row"><div><strong>Display</strong><small>Paper 6.8″ · 300 ppi</small></div><span class="setting-value">›</span></div>
    </div>
    <p class="store-note">Paper OS concept · Version 0.1.0</p>
  `;
}

function renderReader() {
  screen.innerHTML = `
    <button class="back-link" data-screen="home">← &nbsp;HOME</button>
    <p class="eyebrow">The Secret Garden · Chapter IV</p>
    <article class="reader-page">
      <h2>“Martha</h2>
      <p>When Mary woke in the morning, it was because a young housemaid had come into her room to light the fire and was kneeling on the hearth-rug raking out the cinders noisily.</p>
      <p>“What’s your name?” Mary asked, and the girl looked up and answered, “Martha, miss.”</p>
      <p>“The room is very cold,” Mary said.</p>
    </article>
    <div class="reading-meta"><span>Page 42 of 188</span><span>38% read</span></div>
    <div class="progress-track"><span></span></div>
  `;
}

function renderApp(app) {
  const details = {
    notes: "Capture a thought and let it wait here until you need it.",
    weather: "A calm forecast for the day ahead. 18° · Mostly cloudy.",
    browser: "A quieter window to the wider web.",
    calendar: "Today is a good day to make a little room.",
    podcasts: "Your listening shelf is ready when you are.",
    calculator: "A simple space for sums, without the noise.",
    dictionary: "A new word is always a place to begin.",
  };
  screen.innerHTML = `
    <button class="back-link" data-screen="home">← &nbsp;HOME</button>
    <div class="launch-panel">
      ${iconMarkup(app.icon)}
      <h2>${app.name}</h2>
      <p>${details[app.id] || app.description}</p>
    </div>
  `;
}

function render(target = "home", options = {}) {
  currentScreen = target;
  if (target === "home") renderHome();
  else if (target === "store") renderStore();
  else if (target === "settings") renderSettings();
  else if (target === "reader") renderReader();
  else renderApp(apps.find((app) => app.id === target) || apps[0]);
  setNavigation(["home", "store", "settings"].includes(target) ? target : "home");
  if (!options.silent) refresh();
}

function saveInstalled() {
  localStorage.setItem("paper-installed", JSON.stringify([...installed].filter((id) => id !== "reader")));
}

document.addEventListener("click", (event) => {
  const screenButton = event.target.closest("[data-screen]");
  const openButton = event.target.closest("[data-open]");
  const installButton = event.target.closest("[data-install]");
  const toggleButton = event.target.closest(".toggle");

  if (installButton) {
    const id = installButton.dataset.install;
    const app = apps.find((item) => item.id === id);
    if (installed.has(id)) {
      render(id);
    } else {
      installed.add(id);
      saveInstalled();
      render(currentScreen);
      showToast(`${app.name} added to your home`);
    }
    return;
  }
  if (openButton) {
    render(openButton.dataset.open);
    return;
  }
  if (screenButton) {
    render(screenButton.dataset.screen);
    return;
  }
  if (toggleButton) {
    const enabled = toggleButton.getAttribute("aria-checked") === "true";
    toggleButton.setAttribute("aria-checked", String(!enabled));
    if (toggleButton.getAttribute("aria-label") === "Warm light") {
      document.documentElement.classList.toggle("warm-light", !enabled);
    } else if (toggleButton.getAttribute("aria-label") === "Fast refresh") {
      document.documentElement.dataset.fastRefresh = String(!enabled);
    }
    refresh();
  }
});

document.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches(".reading-card")) {
    event.preventDefault();
    render("reader");
  }
});

document.querySelector("#sleep-button").addEventListener("click", () => {
  refresh();
  showToast("Display refreshed");
});

function updateClock() {
  document.querySelector("#clock").textContent = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
}

updateClock();
setInterval(updateClock, 30_000);
render("home", { silent: true });
