// Databases
const SHORTCUTS = [
  { desc: "Open Developer Tools Panel", win: ["Ctrl", "Shift", "I"], mac: ["Cmd", "Opt", "I"], cat: "General" },
  { desc: "Open Command Execution Menu", win: ["Ctrl", "Shift", "P"], mac: ["Cmd", "Shift", "P"], cat: "General" },
  { desc: "Toggle Quick Drawer Panel", win: ["Esc"], mac: ["Esc"], cat: "General" },
  { desc: "Search across all loaded files", win: ["Ctrl", "Shift", "F"], mac: ["Cmd", "Opt", "F"], cat: "General" },
  
  { desc: "Clear DevTools Console Output", win: ["Ctrl", "L"], mac: ["Cmd", "K"], cat: "Console" },
  { desc: "Autocomplete input commands", win: ["Tab"], mac: ["Tab"], cat: "Console" },
  { desc: "Force line break without execution", win: ["Shift", "Enter"], mac: ["Shift", "Enter"], cat: "Console" },
  { desc: "Recall previous execution history", win: ["▲", "▼"], mac: ["▲", "▼"], cat: "Console" },
  
  { desc: "Inspect specific element layout", win: ["Ctrl", "Shift", "C"], mac: ["Cmd", "Shift", "C"], cat: "Elements" },
  { desc: "Edit highlighted element node as HTML", win: ["F2"], mac: ["Enter"], cat: "Elements" },
  { desc: "Scroll selected element node into view", win: ["Right-Click", "Scroll"], mac: ["Right-Click", "Scroll"], cat: "Elements" },
  { desc: "Toggle element state (hover, active)", win: ["Right-Click", "State"], mac: ["Right-Click", "State"], cat: "Elements" },
  
  { desc: "Toggle Network request recording", win: ["Ctrl", "E"], mac: ["Cmd", "E"], cat: "Network" },
  { desc: "Clear requests log table", win: ["Ctrl", "L"], mac: ["Cmd", "K"], cat: "Network" },
  { desc: "Filter requests by query terms", win: ["Ctrl", "F"], mac: ["Cmd", "F"], cat: "Network" },
  { desc: "Open screenshot capture filmstrip", win: ["Ctrl", "Shift", "D"], mac: ["Cmd", "Shift", "D"], cat: "Network" },
  
  { desc: "Search for specific resource file", win: ["Ctrl", "P"], mac: ["Cmd", "P"], cat: "Sources" },
  { desc: "Pause script execution (Toggle Breakpoint)", win: ["F8"], mac: ["F8"], cat: "Sources" },
  { desc: "Step over next function declaration", win: ["F10"], mac: ["F10"], cat: "Sources" },
  { desc: "Step into next function declaration", win: ["F11"], mac: ["F11"], cat: "Sources" }
];

const FLAGS = [
  { title: "Parallel Downloading", desc: "Enable concurrent download threads to split files and speed up massive downloads.", url: "chrome://flags/#enable-parallel-downloading", cat: "Performance" },
  { title: "GPU Rasterization", desc: "Force Chrome to rasterize 2D web assets via graphics processing hardware rather than CPU.", url: "chrome://flags/#enable-gpu-rasterization", cat: "Rendering" },
  { title: "Smooth Scrolling", desc: "Force fluid scrolling animations on wheel input, page-up, and down keys.", url: "chrome://flags/#smooth-scrolling", cat: "UI" },
  { title: "Back-Forward Cache", desc: "Keep previously visited page sessions stored in memory to allow instant back/forward page loading.", url: "chrome://flags/#back-forward-cache", cat: "Caching" },
  { title: "Heavy Ad Intervention", desc: "Automatically blocks resource-expensive advertising frames that draw excessive CPU cycles.", url: "chrome://flags/#heavy-ad-intervention", cat: "Security" },
  { title: "Experimental Web Platform Features", desc: "Toggles CSS, JS, and HTML API designs currently undergoing W3C drafting.", url: "chrome://flags/#enable-experimental-web-platform-features", cat: "Development" }
];

const SNIPPETS = [
  {
    title: "Page Performance Audit",
    desc: "Calculate DNS lookup, connection timings, DOM ready durations, and total page load times.",
    icon: "zap",
    code: `(() => {
  const t = performance.timing;
  const metrics = {
    "DNS Lookup": (t.domainLookupEnd - t.domainLookupStart) + "ms",
    "TCP Connect Time": (t.connectEnd - t.connectStart) + "ms",
    "DOM Render Time": (t.domComplete - t.domLoading) + "ms",
    "Total Page Load": (t.loadEventEnd - t.navigationStart) + "ms"
  };
  console.table(metrics);
})();`
  },
  {
    title: "Find Broken Links",
    desc: "Scan all hyperlink anchors on the page and report any targets pointing to empty or invalid links.",
    icon: "link",
    code: `(() => {
  const anchors = Array.from(document.querySelectorAll('a'));
  const broken = anchors.filter(a => !a.href || a.href.includes('#') || a.href.startsWith('javascript:'));
  console.log(\`Found \${anchors.length} links. \${broken.length} are empty/placeholders:\`);
  console.table(broken.map(a => ({ Text: a.textContent.trim(), Link: a.href })));
})();`
  },
  {
    title: "Tally Image Assets",
    desc: "Scan all images on the page, displaying their dimensions and grouping them to locate huge layout files.",
    icon: "image",
    code: `(() => {
  const imgs = Array.from(document.querySelectorAll('img'));
  const details = imgs.map(i => ({
    Source: i.src.slice(0, 50) + "...",
    "Render Width": i.clientWidth,
    "Render Height": i.clientHeight,
    "Natural Width": i.naturalWidth,
    "Needs Optimization": i.naturalWidth > i.clientWidth * 2 ? "YES" : "NO"
  }));
  console.table(details);
})();`
  },
  {
    title: "Auto-Fill Form Data",
    desc: "Quickly fill all text fields and checkboxes on a form with mock data for rapid interface testing.",
    icon: "pencil",
    code: `(() => {
  document.querySelectorAll('input[type="text"]').forEach((inp, i) => inp.value = "PrashMock " + (i + 1));
  document.querySelectorAll('input[type="email"]').forEach(inp => inp.value = "test@prash.com");
  document.querySelectorAll('input[type="number"]').forEach(inp => inp.value = "42");
  document.querySelectorAll('input[type="checkbox"]').forEach(inp => inp.checked = true);
  console.log("Form fields populated with test data.");
})();`
  }
];

// App Configurations
let activeOS = "windows";
let currentSearch = "";

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  initOSSwitcher();
  initSearch();
  initManifestGen();
  
  // Render starting content
  renderShortcuts();
  renderFlags();
  renderSnippets();
  
  if (window.lucide) {
    window.lucide.createIcons();
  }
});

// --- Tab Routing ---
function initTabs() {
  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const tabId = link.dataset.tab;

      // Class toggles
      document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
      document.querySelectorAll(".tab-section").forEach(s => s.classList.remove("active"));

      link.classList.add("active");
      const activeSection = document.getElementById(tabId);
      if (activeSection) {
        activeSection.classList.add("active");
      }
    });
  });
}

// --- OS Switcher ---
function initOSSwitcher() {
  document.querySelectorAll("#shortcut-os-switcher button").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#shortcut-os-switcher button").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeOS = btn.dataset.os;
      
      // Re-render target shortcuts
      renderShortcuts();
    });
  });
}

// --- Search Handler ---
function initSearch() {
  const searchInput = document.getElementById("universal-search");
  searchInput.addEventListener("input", (e) => {
    currentSearch = e.target.value.toLowerCase().trim();
    
    // Filter all sections simultaneously
    renderShortcuts();
    renderFlags();
    renderSnippets();
  });
}

// --- Render DevTools Shortcuts ---
function renderShortcuts() {
  const container = document.getElementById("shortcuts-grid");
  if (!container) return;

  container.innerHTML = "";

  // Group shortcuts by category
  const categories = {};
  
  // Filter shortcuts
  const filtered = SHORTCUTS.filter(s => {
    const keys = activeOS === "windows" ? s.win.join(" ") : s.mac.join(" ");
    return s.desc.toLowerCase().includes(currentSearch) ||
           s.cat.toLowerCase().includes(currentSearch) ||
           keys.toLowerCase().includes(currentSearch);
  });

  filtered.forEach(s => {
    if (!categories[s.cat]) {
      categories[s.cat] = [];
    }
    categories[s.cat].push(s);
  });

  const categoriesKeys = Object.keys(categories);
  if (categoriesKeys.length === 0) {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); padding: 2rem;">No matching shortcuts found.</div>`;
    return;
  }

  // Create card sections
  categoriesKeys.forEach(catName => {
    const card = document.createElement("div");
    card.className = "ref-card";
    
    // Header indicator colors
    let indicatorClass = "blue-indicator";
    if (catName === "Console") indicatorClass = "yellow-indicator";
    if (catName === "Elements") indicatorClass = "green-indicator";
    if (catName === "Network") indicatorClass = "red-indicator";
    if (catName === "Sources") indicatorClass = "blue-indicator";

    card.innerHTML = `<div class="ref-card-header ${indicatorClass}">${catName} Panel</div>`;

    categories[catName].forEach(s => {
      const keys = activeOS === "windows" ? s.win : s.mac;
      const keysHtml = keys.map(k => `<kbd>${k}</kbd>`).join(" + ");
      
      const row = document.createElement("div");
      row.className = "shortcut-row";
      row.innerHTML = `
        <span class="shortcut-desc">${s.desc}</span>
        <span class="shortcut-combo">${keysHtml}</span>
      `;
      card.appendChild(row);
    });

    container.appendChild(card);
  });
}

// --- Render Experimental Flags ---
function renderFlags() {
  const container = document.getElementById("flags-list-container");
  if (!container) return;

  container.innerHTML = "";

  // Filter
  const filtered = FLAGS.filter(f => {
    return f.title.toLowerCase().includes(currentSearch) ||
           f.desc.toLowerCase().includes(currentSearch) ||
           f.url.toLowerCase().includes(currentSearch);
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div style="text-align: center; color: var(--text-secondary); padding: 2rem;">No matching flags found.</div>`;
    return;
  }

  filtered.forEach(f => {
    const row = document.createElement("div");
    row.className = "flag-row";
    row.innerHTML = `
      <div class="flag-info">
        <h3 class="flag-title">${f.title}</h3>
        <p class="flag-desc">${f.desc}</p>
        <span class="flag-url">${f.url}</span>
      </div>
      <button class="btn btn-secondary btn-copy-flag" data-url="${f.url}">
        <i data-lucide="copy" style="width:14px;height:14px;"></i> Copy Path
      </button>
    `;
    container.appendChild(row);
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Hook copy flag buttons
  document.querySelectorAll(".btn-copy-flag").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const path = e.currentTarget.dataset.url;
      navigator.clipboard.writeText(path).then(() => {
        showToast("Flag path copied! Paste into address bar.");
      });
    });
  });
}

// --- Render Developer Console Snippets ---
function renderSnippets() {
  const container = document.getElementById("snippets-container");
  if (!container) return;

  container.innerHTML = "";

  // Filter
  const filtered = SNIPPETS.filter(s => {
    return s.title.toLowerCase().includes(currentSearch) ||
           s.desc.toLowerCase().includes(currentSearch);
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); padding: 2rem;">No matching snippets found.</div>`;
    return;
  }

  filtered.forEach((s, idx) => {
    const card = document.createElement("div");
    card.className = "ref-card";
    
    // Choose indicator color
    const colors = ["blue-indicator", "yellow-indicator", "green-indicator", "red-indicator"];
    const indicator = colors[idx % colors.length];

    card.innerHTML = `
      <div class="ref-card-header ${indicator}" style="display:flex; justify-content:space-between; align-items:center;">
        <span>${s.title}</span>
        <i data-lucide="${s.icon}" style="width:16px;height:16px;stroke:var(--text-secondary);"></i>
      </div>
      <p style="font-size:0.8rem; color:var(--text-secondary); line-height:1.4; margin-bottom:1rem;">${s.desc}</p>
      <div style="display:flex; justify-content:flex-end;">
        <button class="btn btn-primary btn-sm btn-copy-snippet" data-index="${idx}">
          <i data-lucide="copy" style="width:14px;height:14px;"></i> Copy Snippet
        </button>
      </div>
    `;
    container.appendChild(card);
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Hook copies
  document.querySelectorAll(".btn-copy-snippet").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const idx = e.currentTarget.dataset.index;
      // Resolve mapped snippet from filtered list (but to be safe, resolve by title match or direct index)
      const code = SNIPPETS[idx].code;
      navigator.clipboard.writeText(code).then(() => {
        showToast("Snippet code copied! Paste into DevTools Console.");
      });
    });
  });
}

// --- Manifest v3 Generator Logic ---
function initManifestGen() {
  const inputs = ["ext-name", "ext-version", "ext-action", "ext-desc", "ext-worker"];
  
  inputs.forEach(id => {
    const elem = document.getElementById(id);
    if (elem) {
      elem.addEventListener("input", updateManifestOutput);
      elem.addEventListener("change", updateManifestOutput);
    }
  });

  // Watch permission checks
  document.querySelectorAll(".perm-check").forEach(box => {
    box.addEventListener("change", updateManifestOutput);
  });

  // Copy button hook
  document.getElementById("btn-copy-manifest").addEventListener("click", () => {
    const code = document.getElementById("manifest-output-box").textContent;
    navigator.clipboard.writeText(code).then(() => {
      showToast("manifest.json copied to clipboard!");
    });
  });

  // Trigger initial build
  updateManifestOutput();
}

function updateManifestOutput() {
  const name = document.getElementById("ext-name").value.trim() || "My Prash Extension";
  const version = document.getElementById("ext-version").value.trim() || "1.0.0";
  const actionType = document.getElementById("ext-action").value;
  const description = document.getElementById("ext-desc").value.trim() || "";
  const enableWorker = document.getElementById("ext-worker").checked;

  const permissions = [];
  document.querySelectorAll(".perm-check:checked").forEach(box => {
    permissions.push(box.value);
  });

  const manifest = {
    manifest_version: 3,
    name: name,
    version: version,
    description: description
  };

  if (actionType === "popup") {
    manifest.action = {
      default_popup: "popup.html",
      default_icon: "icon.png"
    };
  }

  if (enableWorker) {
    manifest.background = {
      service_worker: "background.js"
    };
  }

  if (permissions.length > 0) {
    manifest.permissions = permissions;
  }

  const manifestString = JSON.stringify(manifest, null, 2);
  document.getElementById("manifest-output-box").textContent = manifestString;
}

// --- Notification Toast Utility ---
function showToast(msg) {
  const toast = document.getElementById("copy-toast");
  const toastText = document.getElementById("toast-text");
  
  if (!toast || !toastText) return;

  toastText.textContent = msg;
  toast.classList.add("active");

  setTimeout(() => {
    toast.classList.remove("active");
  }, 2200);
}
