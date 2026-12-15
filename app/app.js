const DEFAULT_TMDB_KEY = "15d2ea6d0dc1d476efbca3eba2b9bbfb";
const IMG_BASE = "https://image.tmdb.org/t/p/w500";
const IMG_ORIG = "https://image.tmdb.org/t/p/original";

const SERVERS = [
  { id: "vidlink", name: "VidLink HD", movie: (id) => `https://vidlink.pro/movie/${id}`, tv: (id, s, e) => `https://vidlink.pro/tv/${id}/${s}/${e}` },
  { id: "vidsrc_to", name: "VidSrc.to", movie: (id) => `https://vidsrc.to/embed/movie/${id}`, tv: (id, s, e) => `https://vidsrc.to/embed/tv/${id}/${s}/${e}` },
  { id: "autoembed", name: "AutoEmbed", movie: (id) => `https://player.autoembed.cc/embed/movie/${id}`, tv: (id, s, e) => `https://player.autoembed.cc/embed/tv/${id}/${s}/${e}` },
  { id: "vidsrc_pm", name: "VidPrime", movie: (id) => `https://vidsrc.pm/embed/movie/${id}`, tv: (id, s, e) => `https://vidsrc.pm/embed/tv/${id}/${s}/${e}` },
  { id: "vidsrc_xyz", name: "VidSrc.xyz", movie: (id) => `https://vidsrc.xyz/embed/movie/${id}`, tv: (id, s, e) => `https://vidsrc.xyz/embed/tv/${id}/${s}/${e}` },
  { id: "embedwave", name: "EmbedWave", movie: (id) => `https://embedwave.cc/embed/movie/${id}`, tv: (id, s, e) => `https://embedwave.cc/embed/tv/${id}/${s}/${e}` },
  { id: "multiembed", name: "MultiEmbed", movie: (id) => `https://multiembed.mov/?video_id=${id}&tmdb=1`, tv: (id, s, e) => `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}` },
  { id: "twoembed", name: "2Embed", movie: (id) => `https://www.2embed.cc/embed/${id}`, tv: (id, s, e) => `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}` },
  { id: "moviesapi", name: "MoviesAPI", movie: (id) => `https://moviesapi.club/movie/${id}`, tv: (id, s, e) => `https://moviesapi.club/tv/${id}-${s}-${e}` }
];

const OTT_PLATFORMS = [
  { id: "netflix", name: "Netflix", providerId: 8 },
  { id: "prime", name: "Prime Video", providerId: 119 },
  { id: "hotstar", name: "JioHotstar", providerId: 2336 },
  { id: "apple", name: "Apple TV+", providerId: 350 },
  { id: "crunchyroll", name: "Crunchyroll", providerId: 283 },
  { id: "sonyliv", name: "SonyLIV", providerId: 237 },
  { id: "zee5", name: "Zee5", providerId: 232 },
  { id: "mxplayer", name: "MX Player", providerId: 515 }
];

const GENRES = [
  { id: 28, name: "Action" },
  { id: 35, name: "Comedy" },
  { id: 53, name: "Thriller" },
  { id: 878, name: "Sci-Fi" },
  { id: 27, name: "Horror" },
  { id: 16, name: "Animation" },
  { id: 10749, name: "Romance" },
  { id: 80, name: "Crime" }
];

const I18N = {
  en: {
    navHome: "Home", navSearch: "Search", navOtt: "OTT Hub", navLive: "Live TV", navLibrary: "Watchlist", navSettings: "Settings",
    getApk: "Get APK", ottStrip: "OTT Platforms", trendingNow: "Trending Now", hindiHits: "Hindi & Indian Hits",
    popularSeries: "Popular Web Series", animeHits: "Top Anime", searchBtn: "Search", ottHubTitle: "OTT Streaming Hub",
    ottHubDesc: "Select a platform to browse its top movies & web series.", liveTvTitle: "Live TV (M3U Player)",
    loadTv: "Load Channels", watchlistTitle: "Saved Watchlist", historyTitle: "Continue Watching",
    prefTitle: "Player & API Settings", defServer: "Default Stream Server"
  },
  hi: {
    navHome: "होम", navSearch: "खोजें", navOtt: "OTT हब", navLive: "लाइव TV", navLibrary: "वॉचलिस्ट", navSettings: "सेटिंग्स",
    getApk: "APK लें", ottStrip: "OTT प्लेटफ़ॉर्म", trendingNow: "अभी ट्रेंडिंग", hindiHits: "हिंदी और भारतीय हिट्स",
    popularSeries: "लोकप्रिय वेब सीरीज़", animeHits: "टॉप एनीमे", searchBtn: "खोजें", ottHubTitle: "OTT स्ट्रीमिंग हब",
    ottHubDesc: "टॉप फिल्में और शो देखने के लिए कोई भी प्लेटफ़ॉर्म चुनें।", liveTvTitle: "लाइव TV (M3U प्लेयर)",
    loadTv: "चैनल लोड करें", watchlistTitle: "सेव्ड वॉचलिस्ट", historyTitle: "देखना जारी रखें",
    prefTitle: "प्लेयर और API सेटिंग्स", defServer: "डिफ़ॉल्ट स्ट्रीम सर्वर"
  }
};

const state = {
  lang: localStorage.getItem("pdaf_lang") || "en",
  serverId: localStorage.getItem("pdaf_server") || "vidlink",
  customKey: localStorage.getItem("pdaf_tmdb_key") || "",
  watchlist: JSON.parse(localStorage.getItem("pdaf_watchlist") || "[]"),
  history: JSON.parse(localStorage.getItem("pdaf_history") || "[]"),
  channels: [],
  currentItem: null,
  currentSeason: 1,
  currentEpisode: 1,
  hlsInstance: null,
  ambientOn: localStorage.getItem("pdaf_ambient") !== "0",
  ambientTimer: null
};

const apiKey = () => state.customKey.trim() || DEFAULT_TMDB_KEY;
const tmdbLang = () => (state.lang === "hi" ? "hi-IN" : "en-US");

async function tmdbFetch(path, params = {}) {
  const qs = new URLSearchParams({ api_key: apiKey(), language: tmdbLang(), ...params });
  // Prefer Cloudflare Worker proxy if deployed as worker.js, else direct TMDB
  try {
    const proxyRes = await fetch(`/api/tmdb${path}?${qs.toString()}`);
    if (proxyRes.ok && proxyRes.headers.get("content-type")?.includes("json")) {
      return await proxyRes.json();
    }
  } catch (_) {}
  const direct = await fetch(`https://api.themoviedb.org/3${path}?${qs.toString()}`);
  if (!direct.ok) throw new Error(`TMDB HTTP ${direct.status}`);
  return await direct.json();
}

function imgUrl(path, orig = false) {
  if (!path) return "logo.jpg";
  return `${orig ? IMG_ORIG : IMG_BASE}${path}`;
}

function normalizeItem(raw, fallbackType = "movie") {
  const type = raw.media_type || (raw.first_air_date ? "tv" : fallbackType);
  return {
    id: raw.id,
    type,
    title: raw.title || raw.name || raw.original_title || raw.original_name || "Untitled",
    overview: raw.overview || "",
    poster_path: raw.poster_path || "",
    backdrop_path: raw.backdrop_path || "",
    vote_average: Number(raw.vote_average || 0),
    year: (raw.release_date || raw.first_air_date || "").slice(0, 4)
  };
}

function renderGrid(container, items) {
  container.innerHTML = "";
  if (!items.length) {
    container.innerHTML = `<p class="muted-text">Nothing here yet.</p>`;
    return;
  }
  const frag = document.createDocumentFragment();
  for (const item of items) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "poster-card";
    card.innerHTML = `
      <div class="poster-wrap">
        <img class="poster-img" src="${imgUrl(item.poster_path)}" alt="${escapeHtml(item.title)}" loading="lazy">
        ${item.vote_average > 0 ? `<span class="poster-rate">★ ${item.vote_average.toFixed(1)}</span>` : ""}
      </div>
      <div class="poster-body">
        <div class="poster-name">${escapeHtml(item.title)}</div>
        <div class="poster-sub">${item.year ? `${item.year} · ` : ""}${item.type.toUpperCase()}</div>
      </div>
    `;
    card.addEventListener("click", () => openMediaDialog(item));
    frag.appendChild(card);
  }
  container.appendChild(frag);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
}

function switchTab(tabId) {
  document.querySelectorAll(".view-panel").forEach((el) => {
    el.hidden = el.id !== `panel-${tabId}`;
  });
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.nav === tabId);
  });
  if (tabId === "library") renderLibrary();
  if (tabId === "livetv" && !state.channels.length) loadM3u(document.getElementById("m3uUrlInput").value);
}

function applyLanguage() {
  const dict = I18N[state.lang] || I18N.en;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });
}

async function loadHome() {
  try {
    const [tr, hi, tv, ani] = await Promise.all([
      tmdbFetch("/trending/all/day"),
      tmdbFetch("/discover/movie", { with_original_language: "hi", sort_by: "popularity.desc" }),
      tmdbFetch("/tv/popular"),
      tmdbFetch("/discover/tv", { with_genres: "16", with_original_language: "ja", sort_by: "popularity.desc" })
    ]);
    const trending = (tr.results || []).filter((i) => i.media_type !== "person").map((i) => normalizeItem(i));
    const hindi = (hi.results || []).map((i) => normalizeItem(i, "movie"));
    const series = (tv.results || []).map((i) => normalizeItem(i, "tv"));
    const anime = (ani.results || []).map((i) => normalizeItem(i, "tv"));

    const hero = trending.find((x) => x.backdrop_path) || trending[0];
    if (hero) setHero(hero);

    renderGrid(document.getElementById("trendingGrid"), trending.slice(0, 12));
    renderGrid(document.getElementById("hindiGrid"), hindi.slice(0, 12));
    renderGrid(document.getElementById("seriesGrid"), series.slice(0, 12));
    renderGrid(document.getElementById("animeGrid"), anime.slice(0, 12));
  } catch (err) {
    document.getElementById("heroTitle").textContent = "Check Internet or TMDB Key in Settings";
    document.getElementById("heroDesc").textContent = err.message;
  }
}

function setHero(item) {
  document.getElementById("heroBackdrop").style.backgroundImage = `url('${imgUrl(item.backdrop_path || item.poster_path, true)}')`;
  document.getElementById("heroTitle").textContent = item.title;
  document.getElementById("heroMeta").textContent = `${item.year || "2026"} · ★ ${item.vote_average.toFixed(1)} · ${item.type.toUpperCase()}`;
  document.getElementById("heroDesc").textContent = item.overview || "Stream instantly in HD.";
  document.getElementById("heroPlayBtn").onclick = () => openMediaDialog(item, true);
  document.getElementById("heroSaveBtn").onclick = () => toggleWatchlist(item);
}

function setupOttAndGenres() {
  const strip = document.getElementById("ottQuickStrip");
  const full = document.getElementById("ottFullGrid");
  OTT_PLATFORMS.forEach((plat, idx) => {
    const makeBtn = (className) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = className;
      b.textContent = plat.name;
      b.addEventListener("click", () => {
        switchTab("ott");
        loadOttCatalog(plat);
      });
      return b;
    };
    strip.appendChild(makeBtn("chip-btn"));
    full.appendChild(makeBtn(`ott-pill${idx === 0 ? " is-active" : ""}`));
  });
  loadOttCatalog(OTT_PLATFORMS[0]);

  const gWrap = document.getElementById("genreChips");
  GENRES.forEach((g) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip-btn";
    b.textContent = g.name;
    b.addEventListener("click", async () => {
      document.getElementById("searchHeading").textContent = `${g.name} Movies`;
      const data = await tmdbFetch("/discover/movie", { with_genres: g.id, sort_by: "popularity.desc" });
      renderGrid(document.getElementById("searchGrid"), (data.results || []).map((i) => normalizeItem(i, "movie")));
    });
    gWrap.appendChild(b);
  });
}

async function loadOttCatalog(plat) {
  document.querySelectorAll("#ottFullGrid .ott-pill").forEach((el) => {
    el.classList.toggle("is-active", el.textContent === plat.name);
  });
  document.getElementById("ottSelectedTitle").textContent = `${plat.name} Catalog`;
  const res = await tmdbFetch("/discover/movie", { with_watch_providers: plat.providerId, watch_region: "IN", sort_by: "popularity.desc" });
  const tvRes = await tmdbFetch("/discover/tv", { with_watch_providers: plat.providerId, watch_region: "IN", sort_by: "popularity.desc" });
  const combined = [
    ...(res.results || []).slice(0, 10).map((i) => normalizeItem(i, "movie")),
    ...(tvRes.results || []).slice(0, 10).map((i) => normalizeItem(i, "tv"))
  ];
  renderGrid(document.getElementById("ottResultsGrid"), combined);
}

async function runSearch(query) {
  if (!query.trim()) return;
  document.getElementById("searchHeading").textContent = `Results for "${query}"`;
  const data = await tmdbFetch("/search/multi", { query });
  const items = (data.results || []).filter((i) => i.media_type !== "person" && i.poster_path).map((i) => normalizeItem(i));
  renderGrid(document.getElementById("searchGrid"), items);
}

async function openMediaDialog(item, autoPlay = false) {
  const dlg = document.getElementById("mediaDialog");
  state.currentItem = item;
  state.currentSeason = 1;
  state.currentEpisode = 1;

  document.getElementById("dlgTypeBadge").textContent = item.type.toUpperCase();
  document.getElementById("dlgTitle").textContent = item.title;
  document.getElementById("dlgPoster").src = imgUrl(item.poster_path);
  document.getElementById("dlgMetaText").textContent = `${item.year || ""} · ★ ${item.vote_average.toFixed(1)}`;
  document.getElementById("dlgOverview").textContent = item.overview || "Stream instantly across 9 HD servers.";
  document.getElementById("playerStage").hidden = !autoPlay;
  document.getElementById("embedAmbientBg").style.backgroundImage =
    `url('${imgUrl(item.backdrop_path || item.poster_path, true)}')`;
  syncAmbientUI();
  updateSaveButton();

  const tvWrap = document.getElementById("tvControls");
  tvWrap.hidden = item.type !== "tv";
  if (item.type === "tv") loadTvSeasons(item.id);

  renderServerBar();
  if (autoPlay) playInEmbed();

  document.getElementById("dlgPlayBtn").onclick = () => playInEmbed();
  document.getElementById("dlgSaveBtn").onclick = () => {
    toggleWatchlist(item);
    updateSaveButton();
  };

  if (!dlg.open) dlg.showModal();
}

function updateSaveButton() {
  const item = state.currentItem;
  if (!item) return;
  const saved = state.watchlist.some((x) => x.id === item.id && x.type === item.type);
  document.getElementById("dlgSaveBtn").textContent = saved ? "✓ In Watchlist" : "+ Save Watchlist";
}

function renderServerBar() {
  const bar = document.getElementById("serverBar");
  bar.innerHTML = "";
  SERVERS.forEach((srv) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `chip-btn${srv.id === state.serverId ? " is-active" : ""}`;
    b.textContent = srv.name;
    b.addEventListener("click", () => {
      state.serverId = srv.id;
      renderServerBar();
      playInEmbed();
    });
    bar.appendChild(b);
  });
}

function playInEmbed() {
  const item = state.currentItem;
  if (!item) return;
  const srv = SERVERS.find((s) => s.id === state.serverId) || SERVERS[0];
  const url = item.type === "tv" ? srv.tv(item.id, state.currentSeason, state.currentEpisode) : srv.movie(item.id);
  document.getElementById("playerStage").hidden = false;
  document.getElementById("streamIframe").src = url;
  rememberHistory(item);
}

async function loadTvSeasons(tvId) {
  const pills = document.getElementById("seasonPills");
  const list = document.getElementById("episodeList");
  pills.innerHTML = "";
  list.innerHTML = "<p class='muted-text'>Loading seasons…</p>";
  try {
    const details = await tmdbFetch(`/tv/${tvId}`);
    const seasons = (details.seasons || []).filter((s) => s.season_number >= 1);
    seasons.forEach((s) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `chip-btn${s.season_number === state.currentSeason ? " is-active" : ""}`;
      b.textContent = `Season ${s.season_number}`;
      b.addEventListener("click", () => {
        state.currentSeason = s.season_number;
        pills.querySelectorAll(".chip-btn").forEach((el) => el.classList.remove("is-active"));
        b.classList.add("is-active");
        loadEpisodes(tvId, s.season_number);
      });
      pills.appendChild(b);
    });
    if (seasons.length) loadEpisodes(tvId, seasons[0].season_number);
  } catch (err) {
    list.innerHTML = `<p class="muted-text">${err.message}</p>`;
  }
}

async function loadEpisodes(tvId, seasonNum) {
  const list = document.getElementById("episodeList");
  list.innerHTML = "<p class='muted-text'>Loading episodes…</p>";
  const data = await tmdbFetch(`/tv/${tvId}/season/${seasonNum}`);
  list.innerHTML = "";
  (data.episodes || []).forEach((ep) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `chip-btn${ep.episode_number === state.currentEpisode ? " is-active" : ""}`;
    b.textContent = `E${ep.episode_number} · ${ep.name}`;
    b.addEventListener("click", () => {
      state.currentEpisode = ep.episode_number;
      list.querySelectorAll(".chip-btn").forEach((el) => el.classList.remove("is-active"));
      b.classList.add("is-active");
      playInEmbed();
    });
    list.appendChild(b);
  });
}

async function loadM3u(url) {
  const grid = document.getElementById("tvGrid");
  grid.innerHTML = `<p class="muted-text">Loading channels…</p>`;
  try {
    const res = await fetch(url);
    const text = await res.text();
    const channels = [];
    let name = "Channel";
    let group = "Live";
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line) continue;
      if (line.startsWith("#EXTINF:")) {
        name = line.split(",").pop()?.trim() || "Channel";
        const m = line.match(/group-title="([^"]*)"/);
        group = m && m[1] ? m[1] : "Live";
      } else if (!line.startsWith("#")) {
        channels.push({ name, group, url: line });
      }
    }
    state.channels = channels;
    renderTvChannels();
  } catch (err) {
    grid.innerHTML = `<p class="muted-text">Could not load playlist: ${err.message}</p>`;
  }
}

function renderTvChannels() {
  const filter = (document.getElementById("tvFilterInput").value || "").toLowerCase();
  const list = state.channels.filter((c) => !filter || c.name.toLowerCase().includes(filter) || c.group.toLowerCase().includes(filter)).slice(0, 120);
  const grid = document.getElementById("tvGrid");
  grid.innerHTML = "";
  const frag = document.createDocumentFragment();
  list.forEach((ch) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tv-channel-btn";
    b.innerHTML = `
      <span class="tv-badge">LIVE</span>
      <div class="tv-meta">
        <div class="tv-name">${escapeHtml(ch.name)}</div>
        <div class="tv-group">${escapeHtml(ch.group)}</div>
      </div>
    `;
    b.addEventListener("click", () => playLiveChannel(ch));
    frag.appendChild(b);
  });
  grid.appendChild(frag);
}

function syncAmbientUI() {
  const on = state.ambientOn;
  const stage = document.getElementById("playerStage");
  const liveStage = document.getElementById("liveAmbientStage");
  const dlgBtn = document.getElementById("dlgAmbientToggle");
  const liveBtn = document.getElementById("liveAmbientToggle");
  if (stage) stage.classList.toggle("is-ambient-on", on);
  if (liveStage) liveStage.classList.toggle("is-ambient-on", on);
  [dlgBtn, liveBtn].forEach((b) => {
    if (!b) return;
    b.classList.toggle("is-active", on);
    b.textContent = on ? "✨ Ambient: ON" : "✨ Ambient: OFF";
  });
}

function startLiveAmbientSampling(video) {
  stopLiveAmbientSampling();
  const canvas = document.getElementById("liveAmbientCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { willReadFrequently: false });
  if (!ctx) return;
  state.ambientTimer = window.setInterval(() => {
    if (!state.ambientOn || video.paused || video.ended || video.readyState < 2) return;
    try {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    } catch (_) {
      // Stream lacks CORS headers — CSS .ambient-fallback glow takes over automatically
      stopLiveAmbientSampling();
    }
  }, 90);
}

function stopLiveAmbientSampling() {
  if (state.ambientTimer) {
    clearInterval(state.ambientTimer);
    state.ambientTimer = null;
  }
}

function playLiveChannel(ch) {
  const box = document.getElementById("liveVideoBox");
  const video = document.getElementById("liveVideoEl");
  document.getElementById("liveNowTitle").textContent = `${ch.name} (${ch.group})`;
  box.hidden = false;
  syncAmbientUI();

  if (state.hlsInstance) {
    state.hlsInstance.destroy();
    state.hlsInstance = null;
  }
  if (window.Hls && window.Hls.isSupported() && ch.url.includes(".m3u8")) {
    const hls = new window.Hls();
    hls.loadSource(ch.url);
    hls.attachMedia(video);
    state.hlsInstance = hls;
  } else {
    video.src = ch.url;
  }
  video.play().catch(() => {});
  startLiveAmbientSampling(video);
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function toggleWatchlist(item) {
  const exists = state.watchlist.some((x) => x.id === item.id && x.type === item.type);
  state.watchlist = exists
    ? state.watchlist.filter((x) => !(x.id === item.id && x.type === item.type))
    : [item, ...state.watchlist].slice(0, 40);
  localStorage.setItem("pdaf_watchlist", JSON.stringify(state.watchlist));
}

function rememberHistory(item) {
  state.history = [item, ...state.history.filter((x) => !(x.id === item.id && x.type === item.type))].slice(0, 24);
  localStorage.setItem("pdaf_history", JSON.stringify(state.history));
}

function renderLibrary() {
  renderGrid(document.getElementById("watchlistGrid"), state.watchlist);
  renderGrid(document.getElementById("historyGrid"), state.history);
}

function initSettings() {
  const sel = document.getElementById("defaultServerSelect");
  SERVERS.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.name;
    sel.appendChild(opt);
  });
  sel.value = state.serverId;
  document.getElementById("customTmdbInput").value = state.customKey;

  document.getElementById("saveSettingsBtn").addEventListener("click", () => {
    state.serverId = sel.value;
    state.customKey = document.getElementById("customTmdbInput").value.trim();
    localStorage.setItem("pdaf_server", state.serverId);
    localStorage.setItem("pdaf_tmdb_key", state.customKey);
    document.getElementById("settingsToast").textContent = "Saved!";
    loadHome();
  });
}

function boot() {
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      switchTab(el.dataset.nav);
    });
  });

  document.getElementById("langToggleBtn").addEventListener("click", () => {
    state.lang = state.lang === "en" ? "hi" : "en";
    localStorage.setItem("pdaf_lang", state.lang);
    applyLanguage();
    loadHome();
  });

  document.getElementById("searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    runSearch(document.getElementById("searchInput").value);
  });

  document.getElementById("m3uForm").addEventListener("submit", (e) => {
    e.preventDefault();
    loadM3u(document.getElementById("m3uUrlInput").value);
  });

  document.querySelectorAll("[data-m3u]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("m3uUrlInput").value = btn.dataset.m3u;
      loadM3u(btn.dataset.m3u);
    });
  });

  document.getElementById("tvFilterInput").addEventListener("input", renderTvChannels);
  document.getElementById("closeLiveBtn").addEventListener("click", () => {
    stopLiveAmbientSampling();
    document.getElementById("liveVideoBox").hidden = true;
    document.getElementById("liveVideoEl").pause();
  });

  [document.getElementById("dlgAmbientToggle"), document.getElementById("liveAmbientToggle")].forEach((btn) => {
    btn?.addEventListener("click", () => {
      state.ambientOn = !state.ambientOn;
      localStorage.setItem("pdaf_ambient", state.ambientOn ? "1" : "0");
      syncAmbientUI();
    });
  });
  syncAmbientUI();

  document.getElementById("dlgCloseBtn").addEventListener("click", () => {
    document.getElementById("streamIframe").src = "about:blank";
    document.getElementById("mediaDialog").close();
  });

  document.getElementById("mediaDialog").addEventListener("close", () => {
    document.getElementById("streamIframe").src = "about:blank";
  });

  document.getElementById("clearWatchlistBtn").addEventListener("click", () => {
    state.watchlist = [];
    localStorage.removeItem("pdaf_watchlist");
    renderLibrary();
  });

  document.getElementById("clearHistoryBtn").addEventListener("click", () => {
    state.history = [];
    localStorage.removeItem("pdaf_history");
    renderLibrary();
  });

  applyLanguage();
  initSettings();
  setupOttAndGenres();
  loadHome();
}

boot();
