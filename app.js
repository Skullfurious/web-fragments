(() => {
  "use strict";

  const state = {
    repo: null,
    projects: [],
    query: "",
    activeTag: "All",
    sort: "featured",
  };

  const els = {
    grid: document.getElementById("grid"),
    tagBar: document.getElementById("tag-bar"),
    search: document.getElementById("search-input"),
    sort: document.getElementById("sort-select"),
    count: document.getElementById("count-badge"),
    updated: document.getElementById("meta-updated"),
    empty: document.getElementById("empty-state"),
    resetBtn: document.getElementById("reset-btn"),
    repoLink: document.getElementById("repo-link"),
  };

  function isSafeHref(url) {
    if (typeof url !== "string" || !url.trim()) return false;
    const u = url.trim();
    if (u.startsWith("./") || u.startsWith("/")) return !u.includes("..");
    try {
      const parsed = new URL(u);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }

  function getMonogram(title) {
    const words = String(title || "WF").trim().split(/\s+/);
    return words
      .slice(0, 2)
      .map((w) => w[0] || "")
      .join("")
      .toUpperCase();
  }

  function renderTags() {
    const tagSet = new Set();
    for (const p of state.projects) {
      for (const t of p.tags || []) tagSet.add(t);
    }
    const tags = ["All", ...[...tagSet].sort((a, b) => a.localeCompare(b))];
    els.tagBar.textContent = "";

    for (const tag of tags) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tag-pill";
      btn.textContent = tag;
      btn.setAttribute("aria-pressed", String(state.activeTag === tag));
      btn.addEventListener("click", () => {
        state.activeTag = tag;
        renderTags();
        renderGrid();
      });
      els.tagBar.appendChild(btn);
    }
  }

  function getFiltered() {
    const q = state.query.trim().toLowerCase();
    const list = state.projects.filter((p) => {
      if (state.activeTag !== "All" && !(p.tags || []).includes(state.activeTag)) {
        return false;
      }
      if (!q) return true;
      const haystack = `${p.title} ${p.description} ${(p.tags || []).join(" ")} ${p.slug}`.toLowerCase();
      return haystack.includes(q);
    });

    list.sort((a, b) => {
      if (state.sort === "az") return a.title.localeCompare(b.title);
      if (state.sort === "newest") return new Date(b.updatedAt) - new Date(a.updatedAt);
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });

    return list;
  }

  function buildCard(project) {
    const card = document.createElement("article");
    card.className = "card";

    // Preview header
    const preview = document.createElement("div");
    preview.className = "card-preview";
    if (project.preview && isSafeHref(project.preview)) {
      const img = document.createElement("img");
      img.src = project.preview;
      img.alt = `${project.title} preview`;
      img.loading = "lazy";
      img.addEventListener("error", () => {
        preview.textContent = "";
        const mono = document.createElement("span");
        mono.className = "card-monogram";
        mono.textContent = getMonogram(project.title);
        preview.appendChild(mono);
      });
      preview.appendChild(img);
    } else {
      const mono = document.createElement("span");
      mono.className = "card-monogram";
      mono.textContent = getMonogram(project.title);
      preview.appendChild(mono);
    }
    card.appendChild(preview);

    // Body
    const body = document.createElement("div");
    body.className = "card-body";

    const head = document.createElement("div");
    head.className = "card-head";
    const h2 = document.createElement("h2");
    h2.className = "card-title";
    h2.textContent = project.title;
    head.appendChild(h2);

    if (project.featured) {
      const badge = document.createElement("span");
      badge.className = "featured-dot";
      badge.textContent = "Featured";
      head.appendChild(badge);
    }
    body.appendChild(head);

    const desc = document.createElement("p");
    desc.className = "card-desc";
    desc.textContent = project.description;
    body.appendChild(desc);

    if (Array.isArray(project.tags) && project.tags.length > 0) {
      const tagsWrap = document.createElement("div");
      tagsWrap.className = "card-tags";
      for (const t of project.tags) {
        const span = document.createElement("span");
        span.className = "mini-tag";
        span.textContent = t;
        tagsWrap.appendChild(span);
      }
      body.appendChild(tagsWrap);
    }

    const foot = document.createElement("div");
    foot.className = "card-foot";

    const date = document.createElement("span");
    date.className = "card-date";
    date.textContent = formatDate(project.updatedAt);
    foot.appendChild(date);

    const actions = document.createElement("div");
    actions.className = "card-actions";

    if (state.repo) {
      const srcLink = document.createElement("a");
      srcLink.className = "btn btn-secondary";
      srcLink.href = `https://github.com/${state.repo}/tree/main/${encodeURIComponent(project.slug)}`;
      srcLink.target = "_blank";
      srcLink.rel = "noopener noreferrer";
      srcLink.textContent = "Source";
      actions.appendChild(srcLink);
    }

    if (isSafeHref(project.href)) {
      const openLink = document.createElement("a");
      openLink.className = "btn btn-primary";
      openLink.href = project.href;
      if (project.href.startsWith("http")) {
        openLink.target = "_blank";
        openLink.rel = "noopener noreferrer";
      }
      openLink.textContent = "Open";
      actions.appendChild(openLink);
    }

    foot.appendChild(actions);
    body.appendChild(foot);
    card.appendChild(body);
    return card;
  }

  function renderGrid() {
    const items = getFiltered();
    els.grid.textContent = "";
    els.count.textContent = `${items.length} ${items.length === 1 ? "fragment" : "fragments"}`;

    if (items.length === 0) {
      els.empty.hidden = false;
      return;
    }

    els.empty.hidden = true;
    const frag = document.createDocumentFragment();
    for (const project of items) {
      frag.appendChild(buildCard(project));
    }
    els.grid.appendChild(frag);
  }

  async function init() {
    try {
      const res = await fetch("./projects.json", { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.projects = Array.isArray(data.projects) ? data.projects : [];
      state.repo = typeof data.repo === "string" ? data.repo : null;

      els.updated.textContent = data.generatedAt
        ? `Updated ${formatDate(data.generatedAt)}`
        : `${state.projects.length} fragments`;

      if (state.repo) {
        els.repoLink.href = `https://github.com/${state.repo}`;
        els.repoLink.hidden = false;
      }

      renderTags();
      renderGrid();
    } catch (err) {
      els.updated.textContent = "Manifest unavailable";
      els.empty.hidden = false;
      const sub = els.empty.querySelector(".empty-sub");
      if (sub) sub.textContent = "Run `node scripts/build-manifest.mjs` to generate projects.json.";
    }
  }

  els.search.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderGrid();
  });

  els.sort.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderGrid();
  });

  els.resetBtn.addEventListener("click", () => {
    state.query = "";
    state.activeTag = "All";
    els.search.value = "";
    renderTags();
    renderGrid();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== els.search) {
      e.preventDefault();
      els.search.focus();
    } else if (e.key === "Escape" && document.activeElement === els.search) {
      els.search.value = "";
      state.query = "";
      els.search.blur();
      renderGrid();
    }
  });

  init();
})();
