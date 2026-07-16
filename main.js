/****************************************************
 * Arab World Water Map — main.js  (v4)
 * Auto-tour + New point styles + Oman plants + Arabic voice
 ****************************************************/

// ─────────────────────────────────────────────────
// 0. WATER PARTICLES
// ─────────────────────────────────────────────────
(function initParticles() {
  var canvas = document.getElementById("particles");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var W, H, dots = [];
  function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener("resize", resize);
  for (var d = 0; d < 70; d++) {
    dots.push({
      x: Math.random() * (W || 1920), y: Math.random() * (H || 1080),
      r: Math.random() * 2.2 + 0.5,
      dx: (Math.random() - 0.5) * 0.25, dy: Math.random() * 0.35 + 0.08,
      o: Math.random() * 0.45 + 0.15
    });
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < dots.length; i++) {
      var p = dots[i];
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,229,255," + p.o + ")"; ctx.fill();
      p.x += p.dx; p.y += p.dy;
      if (p.y > H) { p.y = -5; p.x = Math.random() * W; }
      if (p.x < 0 || p.x > W) p.dx *= -1;
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

// ─────────────────────────────────────────────────
// 1. BASE MAP
// ─────────────────────────────────────────────────
var map = L.map("map", {
  zoomControl: false, zoomAnimation: true, fadeAnimation: true, markerZoomAnimation: true
}).setView([23, 45], 4);

L.control.zoom({ position: "bottomright" }).addTo(map);

map.createPane("desalBigPane");
map.getPane("desalBigPane").style.zIndex = 650;
map.getPane("desalBigPane").style.pointerEvents = "auto";
map.createPane("desalDetailPane");
map.getPane("desalDetailPane").style.zIndex = 660;
map.getPane("desalDetailPane").style.pointerEvents = "auto";
map.createPane("omanPane");
map.getPane("omanPane").style.zIndex = 670;
map.getPane("omanPane").style.pointerEvents = "auto";

L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
  maxZoom: 10, minZoom: 3, attribution: "© OpenStreetMap & CARTO"
}).addTo(map);

// ─────────────────────────────────────────────────
// 2. TOUR STOPS
// ─────────────────────────────────────────────────
var tourStops = [
  { name: "Saudi Arabia", coords: [24, 45],   zoom: 5, flag: "🇸🇦" },
  { name: "Oman",         coords: [21.5, 56], zoom: 6, flag: "🇴🇲" },
  { name: "UAE",          coords: [24.2, 54], zoom: 7, flag: "🇦🇪" },
  { name: "Kuwait",       coords: [29.3, 47.7], zoom: 8, flag: "🇰🇼" },
  { name: "Qatar",        coords: [25.3, 51.2], zoom: 8, flag: "🇶🇦" },
  { name: "Bahrain",      coords: [26.1, 50.6], zoom: 9, flag: "🇧🇭" },
  { name: "Yemen",        coords: [15.5, 48], zoom: 6, flag: "🇾🇪" },
  { name: "Iraq",         coords: [33, 44],   zoom: 6, flag: "🇮🇶" },
  { name: "Jordan",       coords: [30.5, 36.5], zoom: 7, flag: "🇯🇴" },
  { name: "Syria",        coords: [34.8, 38.5], zoom: 7, flag: "🇸🇾" },
  { name: "Lebanon",      coords: [33.9, 35.9], zoom: 8, flag: "🇱🇧" },
  { name: "Palestine",    coords: [31.9, 35.2], zoom: 8, flag: "🇵🇸" },
  { name: "Egypt",        coords: [26, 30],   zoom: 6, flag: "🇪🇬" },
  { name: "Libya",        coords: [27, 17],   zoom: 5, flag: "🇱🇾" },
  { name: "Tunisia",      coords: [33.8, 9.5], zoom: 7, flag: "🇹🇳" },
  { name: "Algeria",      coords: [28, 2.5],  zoom: 5, flag: "🇩🇿" },
  { name: "Morocco",      coords: [32, -6],   zoom: 6, flag: "🇲🇦" },
  { name: "Mauritania",   coords: [20, -11],  zoom: 6, flag: "🇲🇷" },
  { name: "Sudan",        coords: [15, 30],   zoom: 5, flag: "🇸🇩" },
  { name: "Somalia",      coords: [6, 46],    zoom: 6, flag: "🇸🇴" },
  { name: "Djibouti",     coords: [11.8, 42.6], zoom: 8, flag: "🇩🇯" },
  { name: "Comoros",      coords: [-11.6, 43.4], zoom: 9, flag: "🇰🇲" }
];

// ─────────────────────────────────────────────────
// 3. CHOROPLETH
// ─────────────────────────────────────────────────
var geojsonLayer = null;
var currentMode  = "scarcity";
var activeLayer  = null;

function getFillColor(p) {
  if (currentMode === "scarcity") {
    switch (p.scarcity_cat) {
      case "Extreme":     return "#ff1744";
      case "Very High":   return "#ff6e40";
      case "High":        return "#ffab40";
      case "Medium-High": return "#ffd740";
      case "Medium":      return "#69f0ae";
      default:            return "#37474f";
    }
  }
  if (currentMode === "groundwater") {
    switch (p.gw_cat) {
      case "Very High": return "#2979ff";
      case "High":      return "#448aff";
      case "Medium":    return "#82b1ff";
      case "Low":       return "#bbdefb";
      default:          return "#37474f";
    }
  }
  if (currentMode === "desal") {
    switch (p.desal_cat) {
      case "High": return "#00e676";
      case "Some": return "#69f0ae";
      case "None": return "#263238";
      default:     return "#37474f";
    }
  }
  return "#37474f";
}

function countryStyle(feature) {
  return {
    weight: 1.2, color: "rgba(100,180,255,0.18)", opacity: 1,
    fillColor: getFillColor(feature.properties || {}), fillOpacity: 0.72
  };
}

function highlightLayer(layer) {
  if (activeLayer) geojsonLayer.resetStyle(activeLayer);
  activeLayer = layer;
  layer.setStyle({ weight: 2.8, color: "#00e5ff", fillOpacity: 0.95 });
  if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) layer.bringToFront();
}

function onEachFeature(feature, layer) {
  layer.on({
    mouseover: function(e) {
      if (e.target !== activeLayer)
        e.target.setStyle({ weight: 2, color: "#4fc3f7", fillOpacity: 0.88 });
    },
    mouseout: function(e) {
      if (e.target !== activeLayer) geojsonLayer.resetStyle(e.target);
    },
    click: function(e) {
      stopAutoTimer();
      highlightLayer(e.target);
      updateInfo(e.target.feature.properties);
      map.fitBounds(e.target.getBounds(), { padding: [80, 80], duration: 1 });
      var pName = (feature.properties.NAME || "").toLowerCase();
      tourStops.forEach(function(s, idx) {
        if (s.name.toLowerCase() === pName) setTourIndex(idx, false);
      });
    }
  });
}

fetch("arab_countries.geojson")
  .then(function(r) { return r.json(); })
  .then(function(data) {
    geojsonLayer = L.geoJSON(data, { style: countryStyle, onEachFeature: onEachFeature }).addTo(map);
    map.fitBounds(geojsonLayer.getBounds());
    buildDots();
    setTimeout(startTour, 2200);
  });

// ─────────────────────────────────────────────────
// 4. INFO CARD
// ─────────────────────────────────────────────────
var lang = "ar";

function fmt(n) {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return Number(n).toLocaleString();
}
function truncate(str, max) {
  return str && str.length > max ? str.slice(0, max) + "…" : str;
}

function updateInfo(p, flag) {
  if (!p) return;
  var nameEl = document.getElementById("country-name");
  var subEl  = document.getElementById("country-sub");
  var flagEl = document.getElementById("card-flag");

  nameEl.style.opacity = "0";
  setTimeout(function() {
    var displayName = lang === "ar" && p.NAME_AR ? p.NAME_AR + " / " + p.NAME
                    : p.NAME_AR ? p.NAME + " / " + p.NAME_AR
                    : p.NAME || p.ADMIN || "";
    nameEl.textContent = displayName;
    subEl.textContent  = p.scarcity_cat ? p.scarcity_cat + (lang === "ar" ? " — شُح المياه" : " Water Scarcity") : "";
    flagEl.textContent = flag || "🌍";
    nameEl.style.opacity = "1";
  }, 180);

  // Translate scarcity categories to Arabic
  var scarcityAr = { "Extreme": "شديد جداً", "Very High": "عالٍ جداً", "High": "عالٍ", "Medium-High": "متوسط-عالٍ", "Medium": "متوسط" };
  var scarcityVal = p.scarcity_cat ? (lang === "ar" ? (scarcityAr[p.scarcity_cat] || p.scarcity_cat) : p.scarcity_cat) : "—";
  animateValue("scarcity-value", scarcityVal);
  animateValue("percap-value", p.water_percap ? fmt(p.water_percap) + (lang === "ar" ? " م³/سنة" : " m³/yr") : "—");
  animateValue("agri-value", p.agri_pct ? p.agri_pct + "%" : "—");
  animateValue("gw-value", p.gw_cat ? (lang === "ar" ? (p.gw_cat === "Very High" ? "اعتماد عالٍ جداً" : p.gw_cat === "High" ? "اعتماد عالٍ" : p.gw_cat === "Medium" ? "اعتماد متوسط" : "اعتماد منخفض") : p.gw_cat) : "—");
  animateValue("desal-value", p.desal_cat ? (lang === "ar" ? (p.desal_cat === "High" ? "اعتماد عالٍ" : p.desal_cat === "Some" ? "محدود" : "لا يوجد") : p.desal_cat) : "—");
  animateValue("withdrawal-value", p.withdrawal ? fmt(p.withdrawal) + (lang === "ar" ? " م م³/سنة" : " M m³/yr") : "—");

  var badge = document.getElementById("desal-badge");
  if (p.desal_cat === "High")
    badge.innerHTML = "🔴 <strong>اعتماد عالٍ على التحلية</strong> — حصة كبيرة من مياه الشرب مصدرها التحلية.";
  else if (p.desal_cat === "Some")
    badge.innerHTML = "🟡 <strong>تحلية محدودة</strong> — التحلية موجودة لكنها ليست المصدر الرئيسي.";
  else if (p.desal_cat === "None")
    badge.innerHTML = "🟢 <strong>لا تحلية تُذكر</strong> — يعتمد على الأنهار والأمطار والمياه الجوفية.";
  else
    badge.innerHTML = "";

  // Highlight active stat card
  document.querySelectorAll(".stat-card").forEach(function(c) { c.style.borderColor = ""; });
  var hId = currentMode === "scarcity" ? "sc-scarcity"
          : currentMode === "groundwater" ? "sc-gw" : "sc-desal";
  var hcard = document.getElementById(hId);
  if (hcard) hcard.style.borderColor = "rgba(0,229,255,0.5)";
}

function animateValue(id, val) {
  var el = document.getElementById(id);
  if (!el) return;
  el.style.opacity = "0"; el.style.transform = "translateY(6px)";
  setTimeout(function() {
    el.textContent = val;
    el.style.transition = "opacity 0.35s, transform 0.35s";
    el.style.opacity = "1"; el.style.transform = "translateY(0)";
  }, 160);
}

// ─────────────────────────────────────────────────
// 5. MODE BUTTONS
// ─────────────────────────────────────────────────
function updateLegend() {
  var legend = document.getElementById("legend");
  legend.innerHTML = "";
  var title = document.createElement("div");
  title.className = "legend-title";
  title.textContent = currentMode === "scarcity"
    ? (lang === "ar" ? "شُح المياه" : "Water Scarcity")
    : currentMode === "groundwater"
    ? (lang === "ar" ? "المياه الجوفية" : "Groundwater")
    : (lang === "ar" ? "التحلية" : "Desalination");
  legend.appendChild(title);

  var items = [];
  if (currentMode === "scarcity") {
    items = [
      { color: "#ff1744", text: lang === "ar" ? "شديد جداً" : "Extreme" },
      { color: "#ff6e40", text: lang === "ar" ? "عالٍ جداً" : "Very High" },
      { color: "#ffab40", text: lang === "ar" ? "عالٍ" : "High" },
      { color: "#ffd740", text: lang === "ar" ? "متوسط-عالٍ" : "Med-High" },
      { color: "#69f0ae", text: lang === "ar" ? "متوسط" : "Medium" }
    ];
  } else if (currentMode === "groundwater") {
    items = [
      { color: "#2979ff", text: lang === "ar" ? "اعتماد عالٍ جداً" : "Very High" },
      { color: "#448aff", text: lang === "ar" ? "عالٍ" : "High" },
      { color: "#82b1ff", text: lang === "ar" ? "متوسط" : "Medium" },
      { color: "#bbdefb", text: lang === "ar" ? "منخفض" : "Low" }
    ];
  } else {
    items = [
      { color: "#00e676", text: lang === "ar" ? "اعتماد عالٍ" : "High" },
      { color: "#69f0ae", text: lang === "ar" ? "محدود" : "Some" },
      { color: "#263238", text: lang === "ar" ? "لا يوجد" : "None" }
    ];
  }
  items.forEach(function(item) {
    var row = document.createElement("div"); row.className = "legend-item";
    var box = document.createElement("span"); box.className = "legend-color";
    box.style.backgroundColor = item.color;
    box.style.boxShadow = "0 0 6px " + item.color + "88";
    var lbl = document.createElement("span"); lbl.textContent = item.text;
    row.appendChild(box); row.appendChild(lbl); legend.appendChild(row);
  });

  // Oman marker legend
  var omRow = document.createElement("div"); omRow.className = "legend-item";
  omRow.style.marginTop = "8px";
  var omDot = document.createElement("span");
  omDot.style.cssText = "width:12px;height:12px;border-radius:50%;background:#ff6500;display:inline-block;box-shadow:0 0 8px rgba(255,100,0,0.8);flex-shrink:0;";
  var omLbl = document.createElement("span");
  omLbl.textContent = lang === "ar" ? "محطات عُمان" : "Oman Plants";
  omLbl.style.color = "#ffcc80";
  omRow.appendChild(omDot); omRow.appendChild(omLbl); legend.appendChild(omRow);
}

function setMode(mode) {
  currentMode = mode;
  if (geojsonLayer) geojsonLayer.setStyle(countryStyle);
  document.querySelectorAll(".mode-btn").forEach(function(b) { b.classList.remove("active"); });
  if (mode === "scarcity")    document.getElementById("btn-scarcity").classList.add("active");
  if (mode === "groundwater") document.getElementById("btn-gw").classList.add("active");
  if (mode === "desal")       document.getElementById("btn-desal").classList.add("active");
  updateLegend();
}

document.getElementById("btn-scarcity").addEventListener("click", function() { setMode("scarcity"); });
document.getElementById("btn-gw").addEventListener("click", function() { setMode("groundwater"); });
document.getElementById("btn-desal").addEventListener("click", function() { setMode("desal"); });
setMode("scarcity");

// ─────────────────────────────────────────────────
// 6. AUTO TOUR
// ─────────────────────────────────────────────────
var tourIndex    = 0;
var tourPaused   = false;
var autoTimer    = null;
var STOP_DURATION = 6000;

function buildDots() {
  var container = document.getElementById("tour-dots");
  container.innerHTML = "";
  tourStops.forEach(function(stop, i) {
    var dot = document.createElement("div"); dot.className = "tour-dot";
    var label = document.createElement("span"); label.className = "dot-label";
    label.textContent = stop.name; dot.appendChild(label);
    dot.addEventListener("click", function() {
      stopAutoTimer(); setTourIndex(i, true);
      if (!tourPaused) scheduleNext();
    });
    container.appendChild(dot);
  });
}

function updateDots(idx) {
  var dots = document.querySelectorAll(".tour-dot");
  dots.forEach(function(d, i) {
    d.classList.remove("active", "visited");
    if (i < idx) d.classList.add("visited");
    if (i === idx) d.classList.add("active");
  });
}

function animateProgressBar(duration) {
  var fill = document.getElementById("progress-fill");
  fill.style.transition = "none"; fill.style.width = "0%";
  void fill.offsetWidth;
  fill.style.transition = "width " + (duration / 1000) + "s linear";
  fill.style.width = "100%";
}

function setTourIndex(idx, fly) {
  tourIndex = idx; updateDots(idx);
  var stop = tourStops[idx]; if (!stop) return;
  if (fly !== false)
    map.flyTo(stop.coords, stop.zoom, { duration: 2.2, easeLinearity: 0.2 });
  if (geojsonLayer) {
    geojsonLayer.eachLayer(function(layer) {
      var cn = (layer.feature.properties.NAME || layer.feature.properties.ADMIN || "").toLowerCase();
      if (cn === stop.name.toLowerCase()) {
        highlightLayer(layer);
        updateInfo(layer.feature.properties, stop.flag);
      }
    });
  }
  animateProgressBar(STOP_DURATION);
}

function stopAutoTimer() { if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; } }

function scheduleNext() {
  stopAutoTimer();
  autoTimer = setTimeout(function() {
    if (!tourPaused) {
      tourIndex = (tourIndex + 1) % tourStops.length;
      setTourIndex(tourIndex, true);
      scheduleNext();
    }
  }, STOP_DURATION);
}

function startTour() {
  tourPaused = false; updatePlayBtn();
  setTourIndex(0, true); scheduleNext();
}

function pauseTour() {
  tourPaused = true; stopAutoTimer();
  var fill = document.getElementById("progress-fill");
  var cur = parseFloat(fill.style.width) || 0;
  fill.style.transition = "none"; fill.style.width = cur + "%";
  updatePlayBtn();
}

function resumeTour() {
  tourPaused = false; updatePlayBtn();
  var remaining = STOP_DURATION * (1 - (parseFloat(document.getElementById("progress-fill").style.width) || 0) / 100);
  animateProgressBar(remaining > 500 ? remaining : STOP_DURATION);
  autoTimer = setTimeout(function() {
    tourIndex = (tourIndex + 1) % tourStops.length;
    setTourIndex(tourIndex, true); scheduleNext();
  }, remaining > 500 ? remaining : STOP_DURATION);
}

function updatePlayBtn() {
  var btn = document.getElementById("play-pause-btn");
  if (tourPaused) { btn.textContent = "▶"; btn.classList.add("paused"); btn.title = lang === "ar" ? "استئناف" : "Resume"; }
  else            { btn.textContent = "⏸"; btn.classList.remove("paused"); btn.title = lang === "ar" ? "إيقاف مؤقت" : "Pause"; }
}

document.getElementById("play-pause-btn").addEventListener("click", function() { if (tourPaused) resumeTour(); else pauseTour(); });
document.getElementById("next-btn").addEventListener("click", function() {
  stopAutoTimer();
  tourIndex = (tourIndex + 1) % tourStops.length;
  setTourIndex(tourIndex, true);
  if (!tourPaused) scheduleNext();
});
document.getElementById("prev-btn").addEventListener("click", function() {
  stopAutoTimer();
  tourIndex = (tourIndex - 1 + tourStops.length) % tourStops.length;
  setTourIndex(tourIndex, true);
  if (!tourPaused) scheduleNext();
});

// ─────────────────────────────────────────────────
// 7. ARABIC VOICE NARRATION
// ─────────────────────────────────────────────────
var narrationAudio  = document.getElementById("narration-audio");
var voiceBtn        = document.getElementById("voice-btn");
var narrationPlaying = false;

function toggleNarration() {
  if (!narrationAudio) return;
  if (narrationPlaying) {
    narrationAudio.pause();
    narrationAudio.currentTime = 0;
    narrationPlaying = false;
    voiceBtn.textContent = "🔊";
    voiceBtn.classList.remove("playing");
    voiceBtn.title = lang === "ar" ? "تشغيل التعليق الصوتي" : "Play Arabic narration";
  } else {
    narrationAudio.play().then(function() {
      narrationPlaying = true;
      voiceBtn.textContent = "🔇";
      voiceBtn.classList.add("playing");
      voiceBtn.title = lang === "ar" ? "إيقاف الصوت" : "Stop narration";
    }).catch(function(e) { console.warn("Audio play error:", e); });
  }
}

narrationAudio.addEventListener("ended", function() {
  narrationPlaying = false;
  voiceBtn.textContent = "🔊";
  voiceBtn.classList.remove("playing");
});

voiceBtn.addEventListener("click", toggleNarration);

// ─────────────────────────────────────────────────
// 8. LANGUAGE TOGGLE
// ─────────────────────────────────────────────────
function applyLang() {
  var isAr = lang === "ar";
  document.documentElement.dir = isAr ? "rtl" : "ltr";
  document.getElementById("lang-btn").textContent = isAr ? "English" : "العربية";
  document.getElementById("title-main").textContent = isAr ? "خريطة المياه العربية" : "Arab Water Map";
  document.getElementById("title-sub").textContent  = isAr ? "اليوم العالمي للمياه 2026" : "World Water Day 2026";
  document.getElementById("country-name").textContent = isAr ? "جارٍ التحميل…" : "Loading…";

  document.querySelectorAll(".stat-label").forEach(function(el) {
    var key = el.getAttribute("data-" + lang);
    if (key) el.textContent = key;
  });
  document.querySelectorAll(".mode-btn").forEach(function(btn) {
    var key = btn.getAttribute("data-" + lang);
    if (key) btn.textContent = key;
  });

  var toggleDesalBtn = document.getElementById("toggle-desal");
  if (toggleDesalBtn) toggleDesalBtn.textContent = isAr
    ? (desalVisible ? "💧 إخفاء المحطات" : "💧 إظهار المحطات")
    : (desalVisible ? "💧 Hide Plants" : "💧 Show Plants");

  var toggleOmanBtn = document.getElementById("toggle-oman");
  if (toggleOmanBtn) toggleOmanBtn.textContent = isAr
    ? (omanVisible ? "🇴🇲 إخفاء محطات عُمان" : "🇴🇲 محطات عُمان")
    : (omanVisible ? "🇴🇲 Hide Oman" : "🇴🇲 Oman Plants");

  voiceBtn.title = isAr ? "تشغيل التعليق الصوتي بالعربية" : "Play Arabic narration";
  updatePlayBtn();
  updateLegend();
}

document.getElementById("lang-btn").addEventListener("click", function() {
  lang = lang === "ar" ? "en" : "ar";
  applyLang();
});
applyLang();

// ─────────────────────────────────────────────────
// 9. DESALINATION MARKERS — NEW STYLES
// ─────────────────────────────────────────────────
function getMarkerSize(cap) {
  if (!cap) return 6;
  if (cap >= 1000000) return 18; if (cap >= 500000) return 15;
  if (cap >= 200000)  return 12; if (cap >= 100000) return 9;
  return 7;
}

// Helper: create icon-based DivIcon for richer shapes
function makeDesalIcon(type, size) {
  var html, color, borderColor;
  if (type === "gold") {
    color = "#ffab00"; borderColor = "#ffd740";
    html = '<div style="width:' + size + 'px;height:' + size + 'px;background:' + color + ';border:2.5px solid ' + borderColor + ';border-radius:3px;transform:rotate(45deg);box-shadow:0 0 8px ' + color + ',0 0 18px ' + color + '88;"></div>';
  } else if (type === "cyan") {
    color = "#00bcd4"; borderColor = "#00e5ff";
    html = '<div style="width:' + size + 'px;height:' + size + 'px;background:' + color + ';border:2px solid ' + borderColor + ';border-radius:50%;box-shadow:0 0 6px ' + borderColor + ',0 0 14px ' + borderColor + '66;"></div>';
  } else if (type === "oman") {
    color = "#ff6500"; borderColor = "#ff9d00";
    // Five-pointed star using a layered approach
    html = '<div style="position:relative;width:' + (size + 4) + 'px;height:' + (size + 4) + 'px;">' +
      '<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:' + size + 'px;height:' + size + 'px;background:' + color + ';border:2.5px solid ' + borderColor + ';border-radius:50%;box-shadow:0 0 8px ' + color + ',0 0 20px ' + color + '99;"></div>' +
      '<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(0deg);width:3px;height:3px;background:#fff;border-radius:50%;"></div>' +
      '</div>';
  } else if (type === "oman-uc") {
    color = "#ffc400"; borderColor = "#ffe57f";
    html = '<div style="width:' + size + 'px;height:' + size + 'px;background:transparent;border:2.5px dashed ' + borderColor + ';border-radius:50%;box-shadow:0 0 8px ' + color + ',0 0 16px ' + color + '66;"></div>';
  }
  return L.divIcon({
    className: "",
    html: '<div class="glow-marker-' + type + '" style="display:flex;align-items:center;justify-content:center;">' + html + '</div>',
    iconSize:   [size + 8, size + 8],
    iconAnchor: [(size + 8) / 2, (size + 8) / 2],
    popupAnchor:[0, -(size + 8) / 2]
  });
}

function buildPopup(p, isArab) {
  var cap  = isArab ? (p.capacity_m3_day  ? Number(p.capacity_m3_day).toLocaleString() : "—")
                    : (p.capacity_m3d     ? Number(p.capacity_m3d).toLocaleString() : "—");
  var migd = p.capacity_migd ? p.capacity_migd : "";
  var tech = p.technology || p.tech || "—";
  var year = p.year_commissioned || p.year || "—";
  var cost = p.cost_usd_million ? "$" + p.cost_usd_million + "M" : "";
  var oper = p.operator || "";
  var en   = p.description_en || "";
  var ar   = p.description_ar || "";
  var img  = p.image_url || "";
  var name = p.plant_name || p.name || "—";

  return '<div class="desal-popup">' +
    '<h3>💧 ' + name + '</h3>' +
    '<div class="desal-meta">' +
      '<span class="chip">🌍 ' + (p.country || p.city || "") + '</span>' +
      '<span class="chip">⚡ ' + cap + ' م³/يوم</span>' +
      (migd ? '<span class="chip">' + migd + ' MIGD</span>' : '') +
    '</div>' +
    '<div class="desal-meta">' +
      '<span class="chip chip-tech">⚙️ ' + tech + '</span>' +
      '<span class="chip">📅 ' + year + '</span>' +
      (cost ? '<span class="chip chip-cost">💰 ' + cost + '</span>' : '') +
    '</div>' +
    (oper ? '<p style="margin-top:6px;font-size:0.76rem;color:#90a4ae;">🏭 <strong style="color:#b0bec5;">' + (lang === "ar" ? "المشغّل:" : "Operator:") + '</strong> ' + oper + '</p>' : '') +
    '<div class="desal-text">' +
      (ar ? '<p class="ar">' + ar + '</p>' : '') +
      (en ? '<p class="en">' + en + '</p>' : '') +
    '</div>' +
    (img ? '<div class="desal-img"><img src="' + img + '" alt="' + name + '" onerror="this.parentElement.style.display=\'none\'" /></div>' : '') +
    '</div>';
}

// --- Layer A: big regional plants (gold diamonds) ---
var bigDesalLayer = null;
fetch("desalination_plants.geojson")
  .then(function(r) { return r.json(); })
  .then(function(data) {
    bigDesalLayer = L.geoJSON(data, {
      pointToLayer: function(feature, latlng) {
        var cap  = feature.properties.capacity_m3d;
        var size = getMarkerSize(cap);
        return L.marker(latlng, { icon: makeDesalIcon("gold", size), pane: "desalBigPane" });
      },
      onEachFeature: function(feature, layer) {
        layer.bindPopup(buildPopup(feature.properties, false), { maxWidth: 300, className: "dark-popup" });
      }
    }).addTo(map);
  }).catch(function(e) { console.warn("desalination_plants.geojson:", e); });

// --- Layer B: Arab detailed plants (cyan circles) ---
var detailedDesalLayer = null;
var desalVisible = true;

fetch("arab_desalination_plants.geojson")
  .then(function(r) { return r.json(); })
  .then(function(data) {
    detailedDesalLayer = L.geoJSON(data, {
      pointToLayer: function(feature, latlng) {
        var cap  = feature.properties.capacity_m3_day;
        var size = getMarkerSize(cap);
        return L.marker(latlng, { icon: makeDesalIcon("cyan", size), pane: "desalDetailPane" });
      },
      onEachFeature: function(feature, layer) {
        layer.bindPopup(buildPopup(feature.properties, true), { maxWidth: 340, className: "dark-popup" });
      }
    }).addTo(map);
  }).catch(function(e) { console.warn("arab_desalination_plants.geojson:", e); });

// --- Layer C: Oman-exclusive plants (orange/red stars) ---
var omanLayer   = null;
var omanVisible = true;

fetch("oman_plants.geojson")
  .then(function(r) { return r.json(); })
  .then(function(data) {
    omanLayer = L.geoJSON(data, {
      pointToLayer: function(feature, latlng) {
        var cap    = feature.properties.capacity_m3_day;
        var size   = Math.max(10, getMarkerSize(cap));
        var isUC   = feature.properties.status === "under_construction";
        return L.marker(latlng, { icon: makeDesalIcon(isUC ? "oman-uc" : "oman", size), pane: "omanPane" });
      },
      onEachFeature: function(feature, layer) {
        var p = feature.properties;
        var cap = p.capacity_m3_day ? Number(p.capacity_m3_day).toLocaleString() : "—";
        var isUC = p.status === "under_construction";
        var html = '<div class="desal-popup">' +
          '<h3>' + (isUC ? "🔨 " : "🇴🇲 ") + p.plant_name + '</h3>' +
          (isUC ? '<div style="display:inline-block;padding:2px 8px;background:rgba(255,200,0,0.15);border:1px solid rgba(255,200,0,0.3);border-radius:12px;font-size:0.68rem;color:#ffe082;margin-bottom:6px;">قيد الإنشاء · Under Construction</div>' : '') +
          '<div class="desal-meta">' +
            '<span class="chip">🏙️ ' + (p.city || p.governorate || "") + '</span>' +
            '<span class="chip">⚡ ' + cap + ' م³/يوم</span>' +
          '</div>' +
          '<div class="desal-meta">' +
            '<span class="chip chip-tech">⚙️ ' + (p.technology || "—") + '</span>' +
            '<span class="chip">📅 ' + (p.year_commissioned || "—") + '</span>' +
          '</div>' +
          (p.operator ? '<p style="margin-top:6px;font-size:0.76rem;color:#90a4ae;">🏭 <strong style="color:#ffcc80;">المشغّل:</strong> ' + p.operator + '</p>' : '') +
          '<div class="desal-text">' +
            (p.description_ar ? '<p class="ar">' + p.description_ar + '</p>' : '') +
            (p.description_en ? '<p class="en">' + p.description_en + '</p>' : '') +
          '</div></div>';
        layer.bindPopup(html, { maxWidth: 340, className: "dark-popup" });
      }
    }).addTo(map);
  }).catch(function(e) { console.warn("oman_plants.geojson:", e); });

// ─────────────────────────────────────────────────
// 10. TOGGLE BUTTONS
// ─────────────────────────────────────────────────
function setDesalVisibility(on) {
  desalVisible = on;
  [bigDesalLayer, detailedDesalLayer].forEach(function(l) {
    if (!l) return;
    if (on) map.addLayer(l); else map.removeLayer(l);
  });
  var btn = document.getElementById("toggle-desal");
  if (btn) {
    btn.textContent = lang === "ar"
      ? (on ? "💧 إخفاء المحطات" : "💧 إظهار المحطات")
      : (on ? "💧 Hide Plants" : "💧 Show Plants");
    btn.classList.toggle("off", !on);
  }
}

function setOmanVisibility(on) {
  omanVisible = on;
  if (omanLayer) { if (on) map.addLayer(omanLayer); else map.removeLayer(omanLayer); }
  var btn = document.getElementById("toggle-oman");
  if (btn) {
    btn.textContent = lang === "ar"
      ? (on ? "🇴🇲 إخفاء محطات عُمان" : "🇴🇲 محطات عُمان")
      : (on ? "🇴🇲 Hide Oman" : "🇴🇲 Oman Plants");
    btn.classList.toggle("off", !on);
  }
}

document.getElementById("toggle-desal").addEventListener("click", function() { setDesalVisibility(!desalVisible); });
document.getElementById("toggle-oman").addEventListener("click",  function() { setOmanVisibility(!omanVisible); });

setTimeout(function() { setDesalVisibility(true); setOmanVisibility(true); }, 800);
