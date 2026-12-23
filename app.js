/* =====================================================================
   1. YILIMIZ & 2027 — Interactive 3D Keepsake Engine (app.js)
   Works both over HTTP and directly via file:// (classic script, no fetch)
   ===================================================================== */

(function () {
  "use strict";

  const DATA = window.SITE_DATA;
  if (!DATA) {
    console.error("SITE_DATA yüklenemedi. data.js dosyasını kontrol et.");
    return;
  }

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer =
    window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

  // ── Progressive Daily Time-Capsule Lock State ───────────────────────
  const LOCK_CFG = DATA.lockConfig || { enabled: false };
  const NOTES_UNLOCK_AT = LOCK_CFG.notesUnlockAt || "2026-12-31T00:00:00";
  const LETTER_UNLOCK_AT = LOCK_CFG.letterUnlockAt || "2027-01-01T00:00:00";

  let previewUnlocked = false;
  let lastUnlockSignature = null;

  function getEffectiveNowMs() {
    if (previewUnlocked) return Date.parse("2027-01-02T00:00:00");
    return Date.now();
  }

  function isUnlockedAt(isoStr) {
    if (!LOCK_CFG.enabled) return true;
    if (!isoStr) return true;
    const ms = Date.parse(isoStr);
    if (!Number.isFinite(ms)) return true;
    return getEffectiveNowMs() >= ms;
  }

  function isNotesLocked() {
    return !isUnlockedAt(NOTES_UNLOCK_AT);
  }

  function isLetterLocked() {
    return !isUnlockedAt(LETTER_UNLOCK_AT);
  }

  function isAnyItemLocked() {
    if (!LOCK_CFG.enabled) return false;
    if ((DATA.timeline || []).some((t) => !isUnlockedAt(t.unlockAt))) return true;
    if ((DATA.gallery || []).some((g) => !isUnlockedAt(g.unlockAt))) return true;
    if (isNotesLocked() || isLetterLocked()) return true;
    return false;
  }

  function getUnlockSignature() {
    const tl = (DATA.timeline || []).filter((t) => isUnlockedAt(t.unlockAt)).length;
    const gl = (DATA.gallery || []).filter((g) => isUnlockedAt(g.unlockAt)).length;
    return `${tl}|${gl}|${isNotesLocked() ? 0 : 1}|${isLetterLocked() ? 0 : 1}`;
  }

  function formatCompactCountdown(remainMs) {
    if (remainMs <= 0) return "Açıldı! ✨";
    const totalSec = Math.floor(remainMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    return `${days}g · ${pad2(hours)}s · ${pad2(minutes)}dk · ${pad2(seconds)}sn`;
  }

  function triggerLockShake(el, customToast) {
    if (el) {
      el.classList.remove("is-shaking");
      void el.offsetWidth;
      el.classList.add("is-shaking");
      window.setTimeout(() => el.classList.remove("is-shaking"), 560);
    }
    showToast(customToast || "Bu sürpriz henüz kilitli 🔒");
  }

  function createLockSvg(size) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const rect = document.createElementNS(ns, "rect");
    rect.setAttribute("x", "4");
    rect.setAttribute("y", "11");
    rect.setAttribute("width", "16");
    rect.setAttribute("height", "10");
    rect.setAttribute("rx", "2.5");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M8 11V7a4 4 0 0 1 8 0v4");
    const dot = document.createElementNS(ns, "circle");
    dot.setAttribute("cx", "12");
    dot.setAttribute("cy", "16");
    dot.setAttribute("r", "1.2");
    dot.setAttribute("fill", "currentColor");
    dot.setAttribute("stroke", "none");
    svg.appendChild(rect);
    svg.appendChild(path);
    svg.appendChild(dot);
    return svg;
  }

  // ── Safe DOM Helpers ────────────────────────────────────────────────
  const $ = (id) => document.getElementById(id);

  function setText(id, value) {
    const el = $(id);
    if (el && value !== undefined && value !== null) {
      el.textContent = String(value);
    }
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  let toastTimer = null;
  function showToast(msg) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2800);
  }

  // ── Reusable 3D Pointer Tilt Helper ─────────────────────────────────
  function attach3DTilt(el, opts) {
    if (!el || prefersReducedMotion || isCoarsePointer) return;
    const maxAngle = (opts && opts.maxAngle) || 9;
    const baseRx = (opts && opts.baseRx) || 0;
    const baseRy = (opts && opts.baseRy) || 0;
    const shouldSkip = (opts && opts.skipIf) || null;
    let rafId = null;

    el.classList.add("has-tilt");

    el.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      if (shouldSkip && shouldSkip()) return;
      if (rafId) window.cancelAnimationFrame(rafId);

      rafId = window.requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        const rx = baseRx + (0.5 - py) * 2 * maxAngle;
        const ry = baseRy + (px - 0.5) * 2 * maxAngle;
        el.style.setProperty("--tilt-x", `${rx.toFixed(2)}deg`);
        el.style.setProperty("--tilt-y", `${ry.toFixed(2)}deg`);
        el.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
      });
    });

    el.addEventListener("pointerleave", () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      el.style.removeProperty("--tilt-x");
      el.style.removeProperty("--tilt-y");
      el.style.removeProperty("--glare-x");
      el.style.removeProperty("--glare-y");
    });
  }

  // ── Custom Letter & Signature Local Persistence ─────────────────────
  const STORAGE_KEY_CUSTOM_LETTER = "yilbasi_2027_custom_letter_v1";

  function loadCustomLetter() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_CUSTOM_LETTER);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (_err) {
      return null;
    }
  }

  function saveCustomLetter(payload) {
    try {
      window.localStorage.setItem(STORAGE_KEY_CUSTOM_LETTER, JSON.stringify(payload));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function clearCustomLetter() {
    try {
      window.localStorage.removeItem(STORAGE_KEY_CUSTOM_LETTER);
    } catch (_err) {
      // Ignore storage access errors in restricted contexts
    }
  }

  function stripSignatureDash(str) {
    return String(str || "").trim().replace(/^[—–-]\s*/, "");
  }

  function formatSignature(name) {
    const trimmed = String(name || "").trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("—") || trimmed.startsWith("-")) return trimmed;
    return `— ${trimmed}`;
  }

  function parseLetterParagraphs(rawText) {
    const cleaned = String(rawText || "").replace(/\r\n/g, "\n").trim();
    if (!cleaned) return [];
    const blocks = cleaned
      .split(/\n\s*\n+/)
      .map((b) => b.trim())
      .filter(Boolean);
    if (blocks.length === 1 && cleaned.includes("\n")) {
      return cleaned
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean);
    }
    return blocks;
  }

  function getEffectiveLetterData() {
    const saved = loadCustomLetter() || {};
    const baseName =
      (DATA.meta && DATA.meta.yourName) ||
      stripSignatureDash(DATA.letter && DATA.letter.signature) ||
      "";
    const hasCustomName = typeof saved.yourName === "string";
    const yourName = hasCustomName ? saved.yourName : baseName;
    const salutation =
      typeof saved.salutation === "string"
        ? saved.salutation
        : (DATA.letter && DATA.letter.salutation) || "";
    const paragraphs = Array.isArray(saved.paragraphs)
      ? saved.paragraphs
      : (DATA.letter && DATA.letter.paragraphs) || [];
    const closing =
      typeof saved.closing === "string"
        ? saved.closing
        : (DATA.letter && DATA.letter.closing) || "";
    const signature = hasCustomName
      ? formatSignature(saved.yourName)
      : (DATA.letter && DATA.letter.signature) || formatSignature(yourName);
    return { yourName, salutation, paragraphs, closing, signature };
  }

  function renderLetterContent() {
    const letter = getEffectiveLetterData();
    setText("letterSalutation", letter.salutation);
    setText("letterClosing", letter.closing);
    setText("letterSignature", letter.signature);

    const letterBody = $("letterBody");
    if (letterBody) {
      letterBody.textContent = "";
      (letter.paragraphs || []).forEach((para) => {
        const p = document.createElement("p");
        p.textContent = para;
        letterBody.appendChild(p);
      });
    }
  }

  // ── 1. Populate Content from data.js ────────────────────────────────
  function populateStaticContent() {
    document.title = DATA.meta.pageTitle || document.title;
    setText("brandText", DATA.meta.newYearLabel || "2027");

    // Entrance
    setText("entranceSealText", DATA.entrance.sealMonogram);
    setText("entranceKicker", DATA.entrance.kicker);
    setText("entranceTitle", DATA.entrance.title);
    setText(
      "entranceSubtitle",
      isAnyItemLocked() && LOCK_CFG.entranceLockedSubtitle
        ? LOCK_CFG.entranceLockedSubtitle
        : DATA.entrance.subtitle
    );
    setText("openWithMusicLabel", DATA.entrance.openButton);
    setText("openSilentLabel", DATA.entrance.silentButton);

    // Lock text labels
    const lockSecs = LOCK_CFG.sections || {};
    setText("notesLockDateLabel", LOCK_CFG.notesUnlockLabel || "31 Aralık 2026 · 00:00");
    setText("letterLockDateLabel", LOCK_CFG.letterUnlockLabel || "1 Ocak 2027 · 00:00");
    const notesChip = document.querySelector('[data-countdown-target="notes"]');
    if (notesChip) notesChip.setAttribute("data-countdown-iso", NOTES_UNLOCK_AT);
    const letterChip = document.querySelector('[data-countdown-target="letter"]');
    if (letterChip) letterChip.setAttribute("data-countdown-iso", LETTER_UNLOCK_AT);
    if (lockSecs.notesTitle) setText("notesLockTitle", lockSecs.notesTitle);
    if (lockSecs.notesDesc) setText("notesLockDesc", lockSecs.notesDesc);
    if (lockSecs.letterHint) setText("letterLockHint", lockSecs.letterHint);

    // Hero
    setText("heroTitle", DATA.hero.title);
    setText("countdownLabel", DATA.hero.countdownLabel);
    setText("countdownDone", DATA.hero.countdownDoneText);
    setText("heroPhotoCaption", DATA.hero.photoCaption);
    setText("heroPhotoDate", DATA.hero.photoDate);

    const heroImg = $("heroImage");
    if (heroImg) {
      heroImg.src = DATA.hero.image;
      heroImg.alt = DATA.hero.photoCaption || "Birlikte yeni yıla";
      heroImg.style.objectPosition = DATA.hero.objectPosition || "50% 25%";
    }

    // Letter (merged with any live edits saved from the hidden editor modal)
    setText("envelopeLabel", DATA.letter.envelopeLabel);
    setText("envelopeHint", DATA.letter.envelopeHint);
    setText("waxSealText", DATA.letter.sealText);
    setText("letterDate", DATA.letter.dateLabel);
    renderLetterContent();
  }

  // ── 2. True 3D Perspective Background Canvas ────────────────────────
  const canvas = $("ambientCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const FOCAL_LENGTH = 520;
  let canvasW = window.innerWidth;
  let canvasH = window.innerHeight;
  let ptrNormX = 0;
  let ptrNormY = 0;
  let camX = 0;
  let camY = 0;

  let snow3D = [];
  let crystals3D = [];
  let rockets3D = [];
  let sparks3D = [];

  // Unit octahedron geometry (6 vertices, 8 triangular faces)
  const OCTA_VERTS = [
    [0, 1, 0],
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
    [0, 0, -1],
    [0, -1, 0],
  ];
  const OCTA_FACES = [
    [0, 1, 2],
    [0, 2, 3],
    [0, 3, 4],
    [0, 4, 1],
    [5, 2, 1],
    [5, 3, 2],
    [5, 4, 3],
    [5, 1, 4],
  ];

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasW = window.innerWidth;
    canvasH = window.innerHeight;
    canvas.width = Math.floor(canvasW * dpr);
    canvas.height = Math.floor(canvasH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function project3D(x, y, z) {
    const dz = Math.max(40, z + FOCAL_LENGTH);
    const scale = FOCAL_LENGTH / dz;
    return {
      x: canvasW * 0.5 + (x - camX) * scale,
      y: canvasH * 0.5 + (y - camY) * scale,
      scale,
      z: dz,
    };
  }

  function rotatePoint3D(v, rx, ry, rz) {
    let [x, y, z] = v;
    // Rotate X
    const cx = Math.cos(rx), sx = Math.sin(rx);
    let y1 = y * cx - z * sx;
    let z1 = y * sx + z * cx;
    y = y1;
    z = z1;
    // Rotate Y
    const cy = Math.cos(ry), sy = Math.sin(ry);
    let x1 = x * cy + z * sy;
    z1 = -x * sy + z * cy;
    x = x1;
    z = z1;
    // Rotate Z
    const cz = Math.cos(rz), sz = Math.sin(rz);
    x1 = x * cz - y * sz;
    y1 = x * sz + y * cz;
    return [x1, y1, z];
  }

  function initAmbient3D() {
    snow3D = [];
    const snowCount = prefersReducedMotion ? 22 : Math.min(92, Math.max(42, Math.floor(canvasW / 15)));
    for (let i = 0; i < snowCount; i++) {
      snow3D.push({
        x: (Math.random() - 0.5) * 1450,
        y: (Math.random() - 0.5) * 900,
        z: Math.random() * 880 + 70,
        vy: Math.random() * 0.9 + 0.35,
        vz: Math.random() * 0.7 + 0.25,
        phase: Math.random() * Math.PI * 2,
        r: Math.random() * 2.2 + 1.1,
        gold: Math.random() < 0.22,
      });
    }

    crystals3D = [];
    const crystalCount = canvasW < 640 ? 4 : 6;
    const spots = [
      [-430, -170, 320, 44],
      [440, -190, 460, 52],
      [-360, 210, 560, 38],
      [410, 170, 380, 48],
      [-120, -290, 680, 36],
      [190, 260, 610, 40],
    ];
    for (let i = 0; i < crystalCount; i++) {
      const [bx, by, bz, size] = spots[i];
      crystals3D.push({
        baseX: bx,
        baseY: by,
        baseZ: bz,
        size,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() * 0.004 + 0.002) * (i % 2 === 0 ? 1 : -1),
        vry: (Math.random() * 0.006 + 0.003) * (i % 2 === 0 ? -1 : 1),
        vrz: 0.0018,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function createSphereBurst3D(bx, by, bz) {
    const palettes = [
      ["#f9e3ae", "#e6c27a", "#d49b4b"],
      ["#f7d0d2", "#e2989b", "#f8e8c8"],
      ["#fff4dc", "#f0c874", "#d9898c"],
    ];
    const colors = palettes[Math.floor(Math.random() * palettes.length)];
    const count = 54;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const speedBase = 3.6 + Math.random() * 1.4;

    for (let i = 0; i < count; i++) {
      const yUnit = 1 - (i / (count - 1)) * 2;
      const radAtY = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
      const theta = goldenAngle * i;
      const jitter = 0.86 + Math.random() * 0.28;
      const vx = Math.cos(theta) * radAtY * speedBase * jitter;
      const vy = yUnit * speedBase * jitter;
      const vz = Math.sin(theta) * radAtY * speedBase * jitter;

      sparks3D.push({
        x: bx,
        y: by,
        z: bz,
        px: bx,
        py: by,
        pz: bz,
        vx,
        vy,
        vz,
        life: 1,
        decay: Math.random() * 0.011 + 0.01,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 2.1 + 1.1,
      });
    }
  }

  function launchFireworks(salvoCount) {
    const bursts = salvoCount || 5;
    if (prefersReducedMotion) {
      showToast("Mutlu ve ışıl ışıl bir 2027 olsun! ✨");
      return;
    }
    for (let i = 0; i < bursts; i++) {
      window.setTimeout(() => {
        const tx = (Math.random() - 0.5) * Math.min(canvasW * 0.72, 680);
        const ty = -Math.random() * Math.min(canvasH * 0.28, 190) - 20;
        const tz = Math.random() * 280 + 120;
        rockets3D.push({
          sx: tx + (Math.random() - 0.5) * 140,
          sy: canvasH * 0.58,
          sz: tz + 60,
          tx,
          ty,
          tz,
          progress: 0,
          speed: 0.028 + Math.random() * 0.012,
        });
      }, i * 320);
    }
  }
  window.launchFireworks = launchFireworks;

  function drawCrystals3D(timeSec) {
    for (let i = 0; i < crystals3D.length; i++) {
      const c = crystals3D[i];
      if (!prefersReducedMotion) {
        c.rx += c.vrx;
        c.ry += c.vry;
        c.rz += c.vrz;
      }
      const cyOff = Math.sin(timeSec * 0.55 + c.phase) * 20;
      const transformed = OCTA_VERTS.map((v) => {
        const r = rotatePoint3D(v, c.rx, c.ry, c.rz);
        const wx = c.baseX + r[0] * c.size;
        const wy = c.baseY + cyOff + r[1] * c.size * 1.28;
        const wz = c.baseZ + r[2] * c.size;
        return { wx, wy, wz, p: project3D(wx, wy, wz) };
      });

      const faces = OCTA_FACES.map((f) => {
        const a = transformed[f[0]];
        const b = transformed[f[1]];
        const d = transformed[f[2]];
        const avgZ = (a.wz + b.wz + d.wz) / 3;
        // Surface normal for subtle champagne sheen
        const ux = b.wx - a.wx, uy = b.wy - a.wy, uz = b.wz - a.wz;
        const vx = d.wx - a.wx, vy = d.wy - a.wy, vz = d.wz - a.wz;
        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const nz = ux * vy - uy * vx;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const light = Math.max(0, (nx * 0.35 - ny * 0.48 - nz * 0.8) / nLen);
        return { a: a.p, b: b.p, d: d.p, avgZ, light };
      }).sort((m, n) => n.avgZ - m.avgZ);

      for (let j = 0; j < faces.length; j++) {
        const face = faces[j];
        const fillAlpha = 0.03 + face.light * 0.1;
        ctx.beginPath();
        ctx.moveTo(face.a.x, face.a.y);
        ctx.lineTo(face.b.x, face.b.y);
        ctx.lineTo(face.d.x, face.d.y);
        ctx.closePath();
        ctx.fillStyle = `rgba(230, 194, 122, ${fillAlpha.toFixed(3)})`;
        ctx.fill();
        ctx.strokeStyle = "rgba(243, 219, 164, 0.22)";
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }
    }
  }

  function renderAmbientFrame(nowMs) {
    if (!ctx) return;
    const timeSec = (nowMs || 0) * 0.001;
    ctx.clearRect(0, 0, canvasW, canvasH);

    // Smooth camera parallax reacting to pointer and scroll depth
    const scrollShiftY = Math.min(180, (window.scrollY || 0) * 0.06);
    const targetCamX = ptrNormX * 52;
    const targetCamY = ptrNormY * 34 + scrollShiftY - 24;
    camX += (targetCamX - camX) * 0.06;
    camY += (targetCamY - camY) * 0.06;

    // 1. Rotating 3D Golden Crystal Polyhedra
    drawCrystals3D(timeSec);

    // 2. Volumetric 3D Snow & Champagne Stardust
    for (let i = 0; i < snow3D.length; i++) {
      const s = snow3D[i];
      if (!prefersReducedMotion) {
        s.phase += 0.015;
        s.y += s.vy;
        s.x += Math.sin(s.phase) * 0.35;
        s.z -= s.vz;
        if (s.z < 60) s.z = 950;
        if (s.y > 460) {
          s.y = -460;
          s.x = (Math.random() - 0.5) * 1450;
        }
      }
      const p = project3D(s.x, s.y, s.z);
      const radius = Math.max(0.55, s.r * p.scale * 1.45);
      const alpha = Math.min(0.85, Math.max(0.12, p.scale * 0.92));

      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.gold ? "#f3dba4" : "#fff9ef";
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3. Rising 3D Firework Shells
    for (let i = rockets3D.length - 1; i >= 0; i--) {
      const fw = rockets3D[i];
      fw.progress += fw.speed;
      const t = Math.min(1, fw.progress);
      const easeOut = 1 - (1 - t) * (1 - t);
      const wx = fw.sx + (fw.tx - fw.sx) * easeOut;
      const wy = fw.sy + (fw.ty - fw.sy) * easeOut;
      const wz = fw.sz + (fw.tz - fw.sz) * easeOut;
      const p = project3D(wx, wy, wz);

      ctx.fillStyle = "#f9e3ae";
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.5, 2.8 * p.scale * 1.4), 0, Math.PI * 2);
      ctx.fill();

      if (fw.progress >= 1) {
        createSphereBurst3D(fw.tx, fw.ty, fw.tz);
        rockets3D.splice(i, 1);
      }
    }

    // 4. 3D Spherical Burst Sparks with Perspective Trails
    for (let i = sparks3D.length - 1; i >= 0; i--) {
      const sp = sparks3D[i];
      sp.px = sp.x;
      sp.py = sp.y;
      sp.pz = sp.z;
      sp.vx *= 0.978;
      sp.vy = sp.vy * 0.978 + 0.055;
      sp.vz *= 0.978;
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.z += sp.vz;
      sp.life -= sp.decay;

      if (sp.life <= 0) {
        sparks3D.splice(i, 1);
        continue;
      }

      const prevP = project3D(sp.px, sp.py, sp.pz);
      const currP = project3D(sp.x, sp.y, sp.z);
      ctx.globalAlpha = Math.max(0, sp.life * 0.85);
      ctx.strokeStyle = sp.color;
      ctx.lineWidth = Math.max(0.8, sp.size * currP.scale * 1.2);
      ctx.beginPath();
      ctx.moveTo(prevP.x, prevP.y);
      ctx.lineTo(currP.x, currP.y);
      ctx.stroke();

      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(currP.x, currP.y, Math.max(0.9, sp.size * currP.scale * 1.1), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (!prefersReducedMotion) {
      window.requestAnimationFrame(renderAmbientFrame);
    }
  }

  // ── 3. Live Relationship Counter & 2027 Countdown ───────────────────
  let midnightCelebrated = false;

  function updateGalleryProgressPill(nowMs) {
    const pill = $("galleryUnlockProgress");
    if (!pill) return;
    const all = DATA.gallery || [];
    if (!all.length) {
      pill.classList.add("hidden");
      return;
    }
    const unlockedCount = all.filter((g) => isUnlockedAt(g.unlockAt)).length;
    const lockedItems = all
      .filter((g) => !isUnlockedAt(g.unlockAt) && g.unlockAt)
      .sort((a, b) => Date.parse(a.unlockAt) - Date.parse(b.unlockAt));

    pill.classList.remove("hidden");
    if (!lockedItems.length) {
      pill.textContent = `✨ Tüm ${all.length} fotoğraf açıldı!`;
    } else {
      const next = lockedItems[0];
      const rem = formatCompactCountdown(Date.parse(next.unlockAt) - nowMs);
      pill.textContent = `✨ ${unlockedCount} / ${all.length} fotoğraf açıldı · Sıradaki: ${next.unlockLabel} (${rem})`;
    }
  }

  function updateCounters() {
    const realNow = Date.now();
    const effectiveNow = getEffectiveNowMs();
    const startMs = new Date(DATA.meta.relationshipStartDate).getTime();
    const targetMs = new Date(DATA.meta.newYearTargetDate).getTime();

    const relEl = $("relationshipCounter");
    if (relEl && Number.isFinite(startMs)) {
      const diffSec = Math.max(0, Math.floor((realNow - startMs) / 1000));
      const years = Math.floor(diffSec / (365 * 86400));
      const remAfterYears = diffSec - years * 365 * 86400;
      const days = Math.floor(remAfterYears / 86400);
      const hours = Math.floor((remAfterYears % 86400) / 3600);
      const minutes = Math.floor((remAfterYears % 3600) / 60);
      const seconds = remAfterYears % 60;

      relEl.querySelector('[data-unit="years"]').textContent = String(years);
      relEl.querySelector('[data-unit="days"]').textContent = String(days);
      relEl.querySelector('[data-unit="hours"]').textContent = pad2(hours);
      relEl.querySelector('[data-unit="minutes"]').textContent = pad2(minutes);
      relEl.querySelector('[data-unit="seconds"]').textContent = pad2(seconds);
    }

    // 2027 Countdown
    const cdEl = $("newYearCountdown");
    const doneEl = $("countdownDone");
    if (cdEl && doneEl && Number.isFinite(targetMs)) {
      const remainMs = targetMs - realNow;
      if (remainMs <= 0) {
        cdEl.classList.add("hidden");
        doneEl.classList.remove("hidden");
        if (!midnightCelebrated) {
          midnightCelebrated = true;
          launchFireworks(8);
        }
      } else {
        cdEl.classList.remove("hidden");
        doneEl.classList.add("hidden");
        const totalSec = Math.floor(remainMs / 1000);
        const days = Math.floor(totalSec / 86400);
        const hours = Math.floor((totalSec % 86400) / 3600);
        const minutes = Math.floor((totalSec % 3600) / 60);
        const seconds = totalSec % 60;

        cdEl.querySelector('[data-cd="days"]').textContent = pad2(days);
        cdEl.querySelector('[data-cd="hours"]').textContent = pad2(hours);
        cdEl.querySelector('[data-cd="minutes"]').textContent = pad2(minutes);
        cdEl.querySelector('[data-cd="seconds"]').textContent = pad2(seconds);
      }
    }

    // Per-item individual live countdowns
    document.querySelectorAll("[data-countdown-iso]").forEach((el) => {
      const iso = el.getAttribute("data-countdown-iso");
      const ms = Date.parse(iso);
      if (Number.isFinite(ms)) {
        el.textContent = formatCompactCountdown(ms - effectiveNow);
      }
    });

    updateGalleryProgressPill(effectiveNow);

    // Live crossing check (e.g. midnight unlock)
    const sig = getUnlockSignature();
    if (lastUnlockSignature !== null && sig !== lastUnlockSignature) {
      applyLockState(true);
    }
  }

  // ── 4. Render Timeline with 3D Unfolding Polaroids ──────────────────
  function renderTimeline() {
    const container = $("timelineList");
    if (!container) return;
    container.textContent = "";

    (DATA.timeline || []).forEach((item, index) => {
      const row = document.createElement("article");
      row.className = `timeline-item reveal${index % 2 === 1 ? " is-reversed" : ""}`;

      const node = document.createElement("span");
      node.className = "timeline-node";
      node.setAttribute("aria-hidden", "true");

      const media = document.createElement("div");
      media.className = "timeline-media";
      const polaroid = document.createElement("figure");
      const aspectClass = item.aspect ? ` is-${item.aspect}` : " is-landscape";
      polaroid.className = `polaroid-card${aspectClass}`;

      const glare = document.createElement("div");
      glare.className = "tilt-glare";
      glare.setAttribute("aria-hidden", "true");
      polaroid.appendChild(glare);

      const imgWrap = document.createElement("div");
      imgWrap.className = "polaroid-img";
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.title;
      img.loading = "lazy";
      if (item.objectPosition) {
        img.style.objectPosition = item.objectPosition;
      }
      imgWrap.appendChild(img);
      const cap = document.createElement("figcaption");
      cap.className = "polaroid-caption";
      cap.textContent = item.caption || item.date;
      polaroid.appendChild(imgWrap);
      polaroid.appendChild(cap);
      media.appendChild(polaroid);

      attach3DTilt(polaroid, { maxAngle: 8 });

      const content = document.createElement("div");
      content.className = "timeline-content";
      const card = document.createElement("div");
      card.className = "timeline-card";

      const title = document.createElement("h3");
      title.className = "timeline-title";
      title.textContent = item.title;

      const note = document.createElement("p");
      note.className = "timeline-note";
      note.textContent = item.note;

      card.appendChild(title);
      card.appendChild(note);
      content.appendChild(card);

      row.appendChild(media);
      row.appendChild(node);
      row.appendChild(content);

      // Individual daily lock badge for timeline items
      const unlockLabel = item.unlockLabel || "Yakında";
      const lockBadge = document.createElement("button");
      lockBadge.type = "button";
      lockBadge.className = "timeline-lock-badge";
      lockBadge.setAttribute("aria-label", `Bu anı ${unlockLabel}'da açılacak`);

      const lockIconWrap = document.createElement("span");
      lockIconWrap.className = "timeline-lock-icon";
      lockIconWrap.appendChild(createLockSvg(22));

      const lockSeason = document.createElement("span");
      lockSeason.className = "timeline-lock-season";
      lockSeason.textContent = unlockLabel;

      const lockHint = document.createElement("span");
      lockHint.className = "timeline-lock-hint";
      lockHint.textContent = `${unlockLabel}'da açılacak`;

      const lockChip = document.createElement("span");
      lockChip.className = "lock-countdown-chip";
      if (item.unlockAt) {
        lockChip.setAttribute("data-countdown-iso", item.unlockAt);
      }
      lockChip.textContent = "--g · --s · --dk · --sn";

      lockBadge.appendChild(lockIconWrap);
      lockBadge.appendChild(lockSeason);
      lockBadge.appendChild(lockHint);
      lockBadge.appendChild(lockChip);
      lockBadge.addEventListener("click", () =>
        triggerLockShake(lockBadge, `Bu anı ${unlockLabel}'da açılacak 🔒`)
      );

      row.appendChild(lockBadge);
      row.dataset.timelineIndex = String(index);
      container.appendChild(row);
    });
  }

  // ── 5. Gallery: Adaptive 3D Carousel / Coverflow + Grid + Lightbox ──
  let activeCategory = "Tümü";
  let galleryMode = "3d";
  let filteredGallery = [];
  let currentLightboxIndex = 0;
  let lastFocusedTrigger = null;

  let carouselActiveIdx = 0;
  let ringRotationDeg = 0;
  let autoRotateEnabled = !prefersReducedMotion;
  let autoRotateTimer = null;
  let stageHovered = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragDeltaX = 0;
  let dragMoved = false;

  function isLightboxOpen() {
    const lb = $("lightbox");
    return lb && !lb.classList.contains("hidden");
  }

  function getCoverflowSpreads() {
    const vw = window.innerWidth;
    if (vw <= 580) return { s1: 152, s2: 260, showDepth2: false };
    if (vw <= 980) return { s1: 222, s2: 365, showDepth2: true };
    return { s1: 278, s2: 472, showDepth2: true };
  }

  function createPhotoLockOverlay(item) {
    const ov = document.createElement("span");
    ov.className = "photo-lock-overlay";
    ov.setAttribute("aria-hidden", "true");

    const circle = document.createElement("span");
    circle.className = "photo-lock-circle";
    circle.appendChild(createLockSvg(20));

    const dateTag = document.createElement("span");
    dateTag.className = "photo-lock-date";
    dateTag.textContent = item.unlockLabel || "Yakında";

    const timer = document.createElement("span");
    timer.className = "photo-lock-timer";
    if (item.unlockAt) {
      timer.setAttribute("data-countdown-iso", item.unlockAt);
    }
    timer.textContent = "--g · --s · --dk · --sn";

    ov.appendChild(circle);
    ov.appendChild(dateTag);
    ov.appendChild(timer);
    return ov;
  }

  function updateCarouselCaption() {
    const item = filteredGallery[carouselActiveIdx];
    if (!item) return;
    const locked = !isUnlockedAt(item.unlockAt);
    setText("carouselIndex", `${carouselActiveIdx + 1} / ${filteredGallery.length}`);
    setText("carouselActiveTitle", locked ? "Kilitli Anı 🔒" : item.title);
    setText(
      "carouselActiveHint",
      locked
        ? `${item.unlockLabel || "Yakında"}'da açılacak`
        : "Sürükleyerek döndür · Notu görmek için öndeki fotoğrafa tıkla"
    );
  }

  function applyCarouselTransforms() {
    const ring = $("carousel3dRing");
    if (!ring) return;
    const cards = ring.querySelectorAll(".carousel-card-3d");
    const count = filteredGallery.length;
    if (!count) return;

    const { s1, s2, showDepth2 } = getCoverflowSpreads();
    ring.style.transform = "";

    cards.forEach((card, i) => {
      let diff = i - carouselActiveIdx;
      if (count > 2) {
        if (diff > count / 2) diff -= count;
        if (diff < -count / 2) diff += count;
      }
      const absDiff = Math.abs(diff);
      const sign = diff > 0 ? 1 : -1;

      card.classList.toggle("is-front", diff === 0);
      card.classList.toggle("is-depth-2", absDiff === 2 && showDepth2 && count >= 5);

      if (diff === 0) {
        card.classList.remove("is-rear");
        card.style.transform = "translate(-50%, -50%) translate3d(0px, 0px, 65px) rotateY(0deg) scale(1)";
        card.style.zIndex = "20";
      } else if (absDiff === 1) {
        card.classList.remove("is-rear");
        card.style.transform = `translate(-50%, -50%) translate3d(${sign * s1}px, 0px, -55px) rotateY(${-sign * 30}deg) scale(0.86)`;
        card.style.zIndex = "12";
      } else if (absDiff === 2 && showDepth2 && count >= 5) {
        card.classList.remove("is-rear");
        card.style.transform = `translate(-50%, -50%) translate3d(${sign * s2}px, 0px, -155px) rotateY(${-sign * 46}deg) scale(0.72)`;
        card.style.zIndex = "6";
      } else {
        card.classList.add("is-rear");
        card.style.transform = `translate(-50%, -50%) translate3d(${sign * (s2 + 80)}px, 0px, -240px) rotateY(${-sign * 56}deg) scale(0.58)`;
        card.style.zIndex = "1";
      }
    });

    updateCarouselCaption();
  }

  function stepCarousel(delta) {
    const count = filteredGallery.length;
    if (count <= 1) return;
    carouselActiveIdx = (carouselActiveIdx + delta + count) % count;
    applyCarouselTransforms();
  }

  function goToCarouselIndex(targetIdx) {
    const count = filteredGallery.length;
    if (!count) return;
    carouselActiveIdx = (targetIdx + count) % count;
    applyCarouselTransforms();
  }

  function renderGallery3D() {
    const ring = $("carousel3dRing");
    if (!ring) return;
    ring.textContent = "";

    carouselActiveIdx = 0;

    filteredGallery.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const aspectClass = item.aspect ? ` aspect-${item.aspect}` : " aspect-landscape";
      const photoLocked = !isUnlockedAt(item.unlockAt);
      btn.className = `carousel-card-3d${aspectClass}${idx === 0 ? " is-front" : ""}${photoLocked ? " is-photo-locked" : ""}`;
      btn.dataset.unlockAt = item.unlockAt || "";
      btn.setAttribute(
        "aria-label",
        photoLocked
          ? `Kilitli fotoğraf — ${item.unlockLabel || "Yakında"}'da açılacak`
          : `${item.title} — büyütmek veya öne getirmek için tıkla`
      );

      const img = document.createElement("img");
      img.src = item.image;
      img.alt = photoLocked ? "Kilitli fotoğraf" : item.title;
      img.draggable = false;
      if (item.objectPosition) {
        img.style.objectPosition = item.objectPosition;
      }

      const badge = document.createElement("span");
      badge.className = "carousel-card-badge";
      badge.textContent = item.category;

      const label = document.createElement("span");
      label.className = "carousel-card-label";
      label.textContent = item.title;

      btn.appendChild(img);
      btn.appendChild(badge);
      btn.appendChild(label);
      btn.appendChild(createPhotoLockOverlay(item));

      btn.addEventListener("click", () => {
        if (dragMoved) return;
        if (idx === carouselActiveIdx) {
          if (!isUnlockedAt(item.unlockAt)) {
            triggerLockShake(
              btn,
              `Bu fotoğraf ${item.unlockLabel || "yakında"}'da açılacak 🔒`
            );
            return;
          }
          openLightbox(idx, btn);
        } else {
          goToCarouselIndex(idx);
        }
      });

      ring.appendChild(btn);
    });

    applyCarouselTransforms();
  }

  function syncAutoRotateTimer() {
    window.clearInterval(autoRotateTimer);
    const shouldRun =
      autoRotateEnabled &&
      !prefersReducedMotion &&
      galleryMode === "3d" &&
      !stageHovered &&
      !isDragging &&
      !isLightboxOpen() &&
      filteredGallery.length > 1;

    if (shouldRun) {
      autoRotateTimer = window.setInterval(() => stepCarousel(1), 4200);
    }
  }

  function updateAutoBtnUI() {
    const btn = $("carouselAutoBtn");
    if (!btn) return;
    btn.classList.toggle("is-active", autoRotateEnabled);
    btn.setAttribute("aria-pressed", String(autoRotateEnabled));
    setText("carouselAutoLabel", autoRotateEnabled ? "Otomatik Döndür: Açık" : "Otomatik Döndür: Kapalı");
  }

  function setGalleryMode(mode) {
    galleryMode = mode;
    const is3d = mode === "3d";
    $("gallery3dWrapper").classList.toggle("hidden", !is3d);
    $("galleryGrid").classList.toggle("hidden", is3d);
    $("galleryMode3dBtn").classList.toggle("is-active", is3d);
    $("galleryMode3dBtn").setAttribute("aria-pressed", String(is3d));
    $("galleryModeGridBtn").classList.toggle("is-active", !is3d);
    $("galleryModeGridBtn").setAttribute("aria-pressed", String(!is3d));
    if (is3d) {
      applyCarouselTransforms();
    }
    syncAutoRotateTimer();
  }

  function renderGalleryFilters() {
    const bar = $("galleryFilters");
    if (!bar) return;
    bar.textContent = "";

    const categories = DATA.galleryCategories || ["Tümü"];
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-pill${cat === activeCategory ? " is-active" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(cat === activeCategory));
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderGalleryFilters();
        renderGalleryAll();
      });
      bar.appendChild(btn);
    });
  }

  function renderGalleryGrid() {
    const grid = $("galleryGrid");
    if (!grid) return;
    grid.textContent = "";

    filteredGallery.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const photoLocked = !isUnlockedAt(item.unlockAt);
      btn.className = `gallery-item${photoLocked ? " is-photo-locked" : ""}`;
      btn.dataset.unlockAt = item.unlockAt || "";
      btn.setAttribute(
        "aria-label",
        photoLocked
          ? `Kilitli fotoğraf — ${item.unlockLabel || "Yakında"}'da açılacak`
          : `${item.title} fotoğrafını büyüt`
      );

      const img = document.createElement("img");
      img.src = item.image;
      img.alt = photoLocked ? "Kilitli fotoğraf" : item.title;
      img.loading = "lazy";

      const overlay = document.createElement("div");
      overlay.className = "gallery-overlay";

      const badge = document.createElement("span");
      badge.className = "gallery-cat";
      badge.textContent = item.category;

      const title = document.createElement("h3");
      title.className = "gallery-title";
      title.textContent = item.title;

      overlay.appendChild(badge);
      overlay.appendChild(title);

      btn.appendChild(img);
      btn.appendChild(overlay);
      btn.appendChild(createPhotoLockOverlay(item));
      btn.addEventListener("click", () => {
        if (!isUnlockedAt(item.unlockAt)) {
          triggerLockShake(
            btn,
            `Bu fotoğraf ${item.unlockLabel || "yakında"}'da açılacak 🔒`
          );
          return;
        }
        openLightbox(idx, btn);
      });
      grid.appendChild(btn);
    });
  }

  function renderGalleryAll() {
    filteredGallery = (DATA.gallery || []).filter(
      (item) => activeCategory === "Tümü" || item.category === activeCategory
    );
    renderGallery3D();
    renderGalleryGrid();
    syncAutoRotateTimer();
  }

  function initGalleryEvents() {
    $("galleryMode3dBtn").addEventListener("click", () => setGalleryMode("3d"));
    $("galleryModeGridBtn").addEventListener("click", () => setGalleryMode("grid"));
    $("carouselPrevBtn").addEventListener("click", () => stepCarousel(-1));
    $("carouselNextBtn").addEventListener("click", () => stepCarousel(1));
    $("carouselAutoBtn").addEventListener("click", () => {
      autoRotateEnabled = !autoRotateEnabled;
      updateAutoBtnUI();
      syncAutoRotateTimer();
    });

    const stage = $("gallery3dStage");
    const ring = $("carousel3dRing");

    stage.addEventListener("pointerenter", () => {
      stageHovered = true;
      syncAutoRotateTimer();
    });
    stage.addEventListener("pointerleave", () => {
      stageHovered = false;
      syncAutoRotateTimer();
    });

    stage.addEventListener("pointerdown", (e) => {
      if (filteredGallery.length <= 1) return;
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragDeltaX = 0;
      ring.classList.add("is-dragging");
      syncAutoRotateTimer();
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      dragDeltaX = e.clientX - dragStartX;
      if (Math.abs(dragDeltaX) > 10) dragMoved = true;
      const previewShift = Math.max(-110, Math.min(110, dragDeltaX * 0.45));
      ring.style.transform = `translate3d(${previewShift}px, 0, 0)`;
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      ring.classList.remove("is-dragging");
      ring.style.transform = "";
      if (Math.abs(dragDeltaX) > 42) {
        stepCarousel(dragDeltaX < 0 ? 1 : -1);
      } else {
        applyCarouselTransforms();
      }
      window.setTimeout(() => {
        dragMoved = false;
      }, 60);
      syncAutoRotateTimer();
    };
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepCarousel(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepCarousel(-1);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(carouselActiveIdx, stage);
      }
    });

    updateAutoBtnUI();
  }

  function updateLightboxView() {
    const item = filteredGallery[currentLightboxIndex];
    if (!item) return;
    const img = $("lightboxImg");
    img.src = item.image;
    img.alt = item.title;
    setText("lightboxTitle", item.title);
    setText("lightboxNote", `“${item.note}”`);
  }

  function openLightbox(index, triggerEl) {
    if (!filteredGallery.length) return;
    const item = filteredGallery[index];
    if (!item || !isUnlockedAt(item.unlockAt)) {
      showToast(
        `Bu fotoğraf ${item && item.unlockLabel ? item.unlockLabel : "yakında"}'da açılacak 🔒`
      );
      return;
    }
    currentLightboxIndex = index;
    lastFocusedTrigger = triggerEl || document.activeElement;
    updateLightboxView();
    const lb = $("lightbox");
    lb.classList.remove("hidden");
    document.body.classList.add("modal-open");
    syncAutoRotateTimer();
    $("lightboxCloseBtn").focus();
  }

  function closeLightbox() {
    const lb = $("lightbox");
    if (lb.classList.contains("hidden")) return;
    lb.classList.add("hidden");
    document.body.classList.remove("modal-open");
    syncAutoRotateTimer();
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  function stepLightbox(delta) {
    if (!filteredGallery.length) return;
    const unlockedIndices = [];
    for (let i = 0; i < filteredGallery.length; i++) {
      if (isUnlockedAt(filteredGallery[i].unlockAt)) unlockedIndices.push(i);
    }
    if (!unlockedIndices.length) return;
    const pos = unlockedIndices.indexOf(currentLightboxIndex);
    const nextPos =
      pos === -1 ? 0 : (pos + delta + unlockedIndices.length) % unlockedIndices.length;
    currentLightboxIndex = unlockedIndices[nextPos];
    updateLightboxView();
  }

  // ── 6. Sculpted 3D Vinyl Record Player & Mini-Player ────────────────
  const audio = $("audioPlayer");
  let currentTrackIndex = 0;
  let isSeeking = false;

  function renderTracklist() {
    const list = $("trackList");
    if (!list) return;
    list.textContent = "";

    (DATA.playlist || []).forEach((track, idx) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = `track-row${idx === currentTrackIndex ? " is-active" : ""}`;
      row.setAttribute("role", "listitem");

      const cover = document.createElement("img");
      cover.src = track.cover;
      cover.alt = track.title;

      const info = document.createElement("span");
      info.className = "track-row-info";
      const title = document.createElement("span");
      title.className = "track-row-title";
      title.textContent = track.title;
      const artist = document.createElement("span");
      artist.className = "track-row-artist";
      artist.textContent = track.artist;
      info.appendChild(title);
      info.appendChild(artist);

      const badge = document.createElement("span");
      badge.className = "track-row-badge";
      badge.textContent = idx === currentTrackIndex ? "Seçili ♪" : String(idx + 1).padStart(2, "0");

      row.appendChild(cover);
      row.appendChild(info);
      row.appendChild(badge);
      row.addEventListener("click", () => {
        loadTrack(idx, true);
      });
      list.appendChild(row);
    });
  }

  function syncPlayingUI() {
    const playing = audio && !audio.paused && !audio.ended;
    $("vinylDisc").classList.toggle("is-playing", playing);
    $("tonearm").classList.toggle("is-playing", playing);
    $("plinthLed").classList.toggle("is-playing", playing);
    $("turntablePlinth").classList.toggle("is-playing", playing);
    $("vinylNotes").classList.toggle("is-playing", playing);
    $("miniCoverWrap").classList.toggle("is-playing", playing);

    $("playIcon").classList.toggle("hidden", playing);
    $("pauseIcon").classList.toggle("hidden", !playing);
    $("miniPlayIcon").classList.toggle("hidden", playing);
    $("miniPauseIcon").classList.toggle("hidden", !playing);
  }

  function loadTrack(index, autoplay) {
    const tracks = DATA.playlist || [];
    if (!tracks.length || !audio) return;
    currentTrackIndex = (index + tracks.length) % tracks.length;
    const track = tracks[currentTrackIndex];

    setText("trackAlbum", track.album || "Bizim Şarkılarımız");
    setText("trackTitle", track.title);
    setText("trackArtist", track.artist);
    setText("trackMemory", `“${track.memoryNote || ""}”`);
    setText("miniTitle", track.title);
    setText("miniArtist", track.artist);

    const extLink = $("trackExternalLink");
    if (extLink) {
      if (track.externalUrl && track.externalUrl.trim()) {
        extLink.href = track.externalUrl.trim();
        extLink.classList.remove("hidden");
      } else {
        extLink.classList.add("hidden");
      }
    }

    $("vinylCoverImg").src = track.cover;
    $("vinylCoverImg").alt = track.title;
    $("miniCoverImg").src = track.cover;
    $("miniCoverImg").alt = track.title;

    if (audio.getAttribute("src") !== track.src) {
      audio.src = track.src;
      audio.load();
      $("seekBar").value = "0";
      setText("currentTime", "0:00");
      setText("totalDuration", "0:00");
    }

    renderTracklist();

    if (autoplay) {
      playAudio();
    } else {
      syncPlayingUI();
    }
  }

  function playAudio() {
    if (!audio) return;
    const promise = audio.play();
    if (promise && typeof promise.then === "function") {
      promise
        .then(() => {
          syncPlayingUI();
        })
        .catch(() => {
          syncPlayingUI();
          showToast("Müziği başlatmak için oynat düğmesine dokunabilirsin ♪");
        });
    } else {
      syncPlayingUI();
    }
  }

  function togglePlayPause() {
    if (!audio) return;
    if (audio.paused) {
      playAudio();
    } else {
      audio.pause();
      syncPlayingUI();
    }
  }

  function stepTrack(delta) {
    const tracks = DATA.playlist || [];
    if (!tracks.length) return;
    loadTrack(currentTrackIndex + delta, true);
  }

  function initPlayerEvents() {
    if (!audio) return;
    audio.volume = Number($("volumeBar").value) || 0.72;

    $("playPauseBtn").addEventListener("click", togglePlayPause);
    $("miniPlayBtn").addEventListener("click", togglePlayPause);
    $("prevTrackBtn").addEventListener("click", () => stepTrack(-1));
    $("nextTrackBtn").addEventListener("click", () => stepTrack(1));
    $("miniNextBtn").addEventListener("click", () => stepTrack(1));
    $("miniJumpBtn").addEventListener("click", () => {
      const target = $("sarkilarimiz");
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });

    const seekBar = $("seekBar");
    seekBar.addEventListener("input", () => {
      isSeeking = true;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        const t = (Number(seekBar.value) / 100) * audio.duration;
        setText("currentTime", formatTime(t));
      }
    });
    seekBar.addEventListener("change", () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = (Number(seekBar.value) / 100) * audio.duration;
      }
      isSeeking = false;
    });

    $("volumeBar").addEventListener("input", (e) => {
      audio.volume = Number(e.target.value);
    });

    audio.addEventListener("loadedmetadata", () => {
      setText("totalDuration", formatTime(audio.duration));
    });

    audio.addEventListener("timeupdate", () => {
      if (isSeeking) return;
      setText("currentTime", formatTime(audio.currentTime));
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        seekBar.value = String((audio.currentTime / audio.duration) * 100);
      }
    });

    audio.addEventListener("play", syncPlayingUI);
    audio.addEventListener("pause", syncPlayingUI);
    audio.addEventListener("ended", () => {
      stepTrack(1);
    });

    attach3DTilt($("turntablePlinth"), { maxAngle: 8, baseRx: 14, baseRy: -6 });
  }

  // ── 7. 3D Pop-Out Flip Cards (Decoupled Tilt + Flip) ────────────────
  function renderLoveCards() {
    const grid = $("loveCardsGrid");
    if (!grid) return;
    grid.textContent = "";

    (DATA.loveCards || []).forEach((card) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flip-card";
      btn.setAttribute("aria-pressed", "false");

      const tiltWrap = document.createElement("div");
      tiltWrap.className = "flip-tilt-wrap";

      const inner = document.createElement("div");
      inner.className = "flip-card-inner";

      const front = document.createElement("div");
      front.className = "flip-face flip-front";
      const num = document.createElement("span");
      num.className = "flip-number";
      num.textContent = card.number;
      const spark = document.createElement("span");
      spark.className = "flip-spark";
      spark.setAttribute("aria-hidden", "true");
      spark.textContent = "✦";
      const title = document.createElement("h3");
      title.className = "flip-front-title";
      title.textContent = card.frontTitle;
      const hint = document.createElement("span");
      hint.className = "flip-hint";
      hint.textContent = card.hint || "Notu görmek için dokun";
      front.appendChild(num);
      front.appendChild(spark);
      front.appendChild(title);
      front.appendChild(hint);

      const back = document.createElement("div");
      back.className = "flip-face flip-back";
      const text = document.createElement("p");
      text.className = "flip-back-text";
      text.textContent = card.backText;
      const heart = document.createElement("span");
      heart.className = "flip-back-heart";
      heart.setAttribute("aria-hidden", "true");
      heart.textContent = "♥";
      back.appendChild(text);
      back.appendChild(heart);

      inner.appendChild(front);
      inner.appendChild(back);
      tiltWrap.appendChild(inner);
      btn.appendChild(tiltWrap);

      attach3DTilt(tiltWrap, { maxAngle: 9 });

      btn.addEventListener("click", () => {
        if (isNotesLocked()) {
          triggerLockShake(
            $("notesLockOverlay"),
            `6 sürpriz not ${LOCK_CFG.notesUnlockLabel || "31 Aralık 2026 · 00:00"}'da açılacak 🔒`
          );
          return;
        }
        const flipped = btn.classList.toggle("is-flipped");
        btn.setAttribute("aria-pressed", String(flipped));
      });

      grid.appendChild(btn);
    });
  }

  // ── 8. 3D Wax-Sealed Envelope & Unfolding Letter ────────────────────
  function initLetterEnvelope() {
    const wrapper = $("envelopeWrapper");
    const sealBtn = $("waxSealBtn");
    const paper = $("letterPaper");
    const hint = $("envelopeHint");
    const closeBtn = $("closeLetterBtn");

    function setOpen(open) {
      wrapper.classList.toggle("is-open", open);
      paper.classList.toggle("is-open", open);
      hint.classList.toggle("is-hidden", open);
      sealBtn.setAttribute("aria-expanded", String(open));
      paper.setAttribute("aria-hidden", String(!open));
      if (open) {
        wrapper.style.removeProperty("--tilt-x");
        wrapper.style.removeProperty("--tilt-y");
        window.setTimeout(() => {
          paper.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }, 320);
      }
    }

    attach3DTilt(wrapper, {
      maxAngle: 7,
      baseRx: 4,
      skipIf: () => wrapper.classList.contains("is-open"),
    });

    sealBtn.addEventListener("click", () => {
      if (isLetterLocked()) {
        triggerLockShake(wrapper, "Biraz daha sabret 🔒");
        return;
      }
      setOpen(true);
    });
    closeBtn.addEventListener("click", () => setOpen(false));
  }

  // ── 9. 3D Split-Door Entrance, Navigation & Scroll Reveal ───────────
  function initEntrance() {
    const veil = $("entranceVeil");
    const miniPlayer = $("miniPlayer");
    document.body.classList.add("modal-open");

    attach3DTilt($("entranceCard"), { maxAngle: 8 });

    let dismissed = false;
    function dismiss(startMusic) {
      if (dismissed) return;
      dismissed = true;
      if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
      }
      document.body.classList.remove("modal-open");
      miniPlayer.classList.remove("hidden");

      if (prefersReducedMotion) {
        veil.classList.add("is-hidden");
      } else {
        veil.classList.add("is-opening");
        window.setTimeout(() => {
          veil.classList.add("is-hidden");
        }, 900);
      }

      if (startMusic) {
        playAudio();
        launchFireworks(4);
      }
    }

    $("openWithMusicBtn").addEventListener("click", () => dismiss(true));
    $("openSilentBtn").addEventListener("click", () => dismiss(false));
  }

  function initNavigationAndModals() {
    const menuBtn = $("mobileMenuBtn");
    const nav = $("mainNav");

    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });

    ["navFireworksBtn", "heroFireworksBtn"].forEach((id) => {
      const el = $(id);
      if (el) {
        el.addEventListener("click", () => {
          launchFireworks(5);
          showToast("2027 hep böyle ışıl ışıl olsun! 🎆");
        });
      }
    });

    $("lightboxCloseBtn").addEventListener("click", closeLightbox);
    $("lightboxBackdrop").addEventListener("click", closeLightbox);
    $("lightboxPrevBtn").addEventListener("click", () => stepLightbox(-1));
    $("lightboxNextBtn").addEventListener("click", () => stepLightbox(1));

    document.addEventListener("keydown", (e) => {
      if (!isLightboxOpen()) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }

  function initScrollReveal() {
    const targets = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -32px 0px" }
    );
    targets.forEach((el) => obs.observe(el));
  }

  // ── 10. Master Progressive Time-Lock State Sync & Secret Code Modal ─
  function applyLockState(celebrate) {
    const notesLocked = isNotesLocked();
    const letterLocked = isLetterLocked();
    const anyLocked = isAnyItemLocked();
    const prevSig = lastUnlockSignature;
    const newSig = getUnlockSignature();
    lastUnlockSignature = newSig;

    // Entrance subtitle sync
    setText(
      "entranceSubtitle",
      anyLocked && LOCK_CFG.entranceLockedSubtitle
        ? LOCK_CFG.entranceLockedSubtitle
        : DATA.entrance.subtitle
    );

    // Navbar mini lock indicators (music, timeline & gallery are always accessible)
    document.querySelectorAll("#mainNav a").forEach((a) => {
      const href = a.getAttribute("href");
      if (href === "#notlar") a.classList.toggle("is-locked-nav", notesLocked);
      else if (href === "#mektup") a.classList.toggle("is-locked-nav", letterLocked);
      else a.classList.remove("is-locked-nav");
    });

    // Timeline per-item daily locks
    const timelineData = DATA.timeline || [];
    document.querySelectorAll("#timelineList .timeline-item").forEach((itemEl) => {
      const idx = Number(itemEl.dataset.timelineIndex || 0);
      const dataItem = timelineData[idx];
      const locked = dataItem ? !isUnlockedAt(dataItem.unlockAt) : false;
      itemEl.classList.toggle("is-locked", locked);
    });

    // Gallery per-photo daily locks (3D Coverflow + Masonry Grid)
    document.querySelectorAll("#carousel3dRing .carousel-card-3d, #galleryGrid .gallery-item").forEach((card) => {
      const unlockAt = card.dataset.unlockAt || "";
      const locked = !isUnlockedAt(unlockAt);
      card.classList.toggle("is-photo-locked", locked);
      const img = card.querySelector("img");
      if (img && locked) img.alt = "Kilitli fotoğraf";
    });
    updateCarouselCaption();

    // If Lightbox is currently viewing a locked photo after stepping backward, close it
    if (isLightboxOpen()) {
      const current = filteredGallery[currentLightboxIndex];
      if (!current || !isUnlockedAt(current.unlockAt)) {
        closeLightbox();
      }
    }

    // 6 Flip-Note Cards (all unlock together on Dec 31)
    const notesHost = $("notesLockHost");
    const notesBody = $("notesLockBody");
    const notesOverlay = $("notesLockOverlay");
    if (notesHost) notesHost.classList.toggle("is-locked", notesLocked);
    if (notesBody) {
      notesBody.classList.toggle("is-locked-blur", notesLocked);
      notesBody.setAttribute("aria-hidden", String(notesLocked));
    }
    if (notesOverlay) notesOverlay.classList.toggle("hidden", !notesLocked);
    if (notesLocked) {
      document.querySelectorAll("#loveCardsGrid .flip-card.is-flipped").forEach((card) => {
        card.classList.remove("is-flipped");
        card.setAttribute("aria-pressed", "false");
      });
    }

    // Love letter wax-seal envelope (unlocks VERY LAST on Jan 1, 2027)
    const envWrap = $("envelopeWrapper");
    const sealLockIcon = $("waxSealLockIcon");
    const sealText = $("waxSealText");
    const envHint = $("envelopeHint");
    const letterBanner = $("letterLockBanner");
    const paper = $("letterPaper");
    const sealBtn = $("waxSealBtn");

    if (envWrap) envWrap.classList.toggle("is-locked", letterLocked);
    if (sealLockIcon) sealLockIcon.classList.toggle("hidden", !letterLocked);
    if (sealText) sealText.classList.toggle("hidden", letterLocked);
    if (envHint) envHint.classList.toggle("hidden", letterLocked);
    if (letterBanner) letterBanner.classList.toggle("hidden", !letterLocked);
    if (LOCK_CFG.sections) {
      setText(
        "letterSectionDesc",
        letterLocked
          ? LOCK_CFG.sections.letterSectionLockedDesc || "Bu zarf en son, 1 Ocak 2027 · 00:00'da açılacak."
          : LOCK_CFG.sections.letterSectionUnlockedDesc || "Kapağın üzerindeki altın mühre dokun ve zarfı aç."
      );
    }
    if (sealBtn) {
      sealBtn.setAttribute(
        "aria-label",
        letterLocked ? "Mühürlü mektup 1 Ocak 2027 · 00:00'a kadar kilitli" : "Zarfı aç"
      );
    }

    if (letterLocked && paper && paper.classList.contains("is-open")) {
      envWrap.classList.remove("is-open");
      paper.classList.remove("is-open");
      if (envHint) envHint.classList.remove("is-hidden");
      if (sealBtn) sealBtn.setAttribute("aria-expanded", "false");
      paper.setAttribute("aria-hidden", "true");
    }

    // All 5 songs stay unlocked always
    renderTracklist();
    syncAutoRotateTimer();
    updateGalleryProgressPill(getEffectiveNowMs());

    // Celebratory feedback on unlock transition
    if (celebrate && prevSig && prevSig !== newSig) {
      if (!anyLocked) {
        launchFireworks(7);
        showToast(
          LOCK_CFG.toastUnlockedAllMessage || "Tüm sürprizler açıldı! Hoş Geldin 2027 ✨"
        );
      } else {
        launchFireworks(3);
      }
    }
  }

  function initLockEvents() {
    const notesOverlay = $("notesLockOverlay");
    if (notesOverlay) {
      notesOverlay.addEventListener("click", () =>
        triggerLockShake(
          notesOverlay,
          `6 sürpriz not ${LOCK_CFG.notesUnlockLabel || "31 Aralık 2026 · 00:00"}'da açılacak 🔒`
        )
      );
    }

    // Hidden Secret Preview & Live Letter Editor Modal (3x Enter -> code)
    const modal = $("secretCodeModal");
    const backdrop = $("secretModalBackdrop");
    const closeBtn = $("secretModalCloseBtn");
    const card = $("secretModalCard");
    const authView = $("secretAuthView");
    const editorView = $("secretEditorView");
    const form = $("secretCodeForm");
    const input = $("secretCodeInput");
    const errorEl = $("secretCodeError");
    const toggleLockBtn = $("secretToggleLockBtn");
    const viewSiteBtn = $("secretViewSiteBtn");
    const editorForm = $("letterEditorForm");
    const nameInput = $("editNameInput");
    const salutationInput = $("editSalutationInput");
    const bodyInput = $("editLetterBodyInput");
    const closingInput = $("editClosingInput");
    const downloadBtn = $("downloadDataJsBtn");
    const resetBtn = $("resetLetterEditsBtn");

    let secretAuthorized = false;

    function syncSecretLockToggle() {
      if (!toggleLockBtn) return;
      toggleLockBtn.textContent = previewUnlocked
        ? "🔒 Gerçek Tarihe Dön"
        : "🔓 Kilitleri Aç";
    }

    function prefillLetterEditor() {
      const current = getEffectiveLetterData();
      if (nameInput) nameInput.value = current.yourName || "";
      if (salutationInput) salutationInput.value = current.salutation || "";
      if (bodyInput) bodyInput.value = (current.paragraphs || []).join("\n\n");
      if (closingInput) closingInput.value = current.closing || "";
    }

    function readEditorFormValues() {
      return {
        yourName: nameInput ? nameInput.value.trim() : "",
        salutation: salutationInput ? salutationInput.value.trim() : "",
        paragraphs: parseLetterParagraphs(bodyInput ? bodyInput.value : ""),
        closing: closingInput ? closingInput.value.trim() : "",
      };
    }

    function showSecretAuthView() {
      if (authView) authView.classList.remove("hidden");
      if (editorView) editorView.classList.add("hidden");
      if (card) {
        card.classList.remove("is-panel");
        card.scrollTop = 0;
      }
      if (input) input.value = "";
      if (errorEl) {
        errorEl.textContent = "";
        errorEl.classList.add("hidden");
      }
    }

    function showSecretEditorView() {
      if (authView) authView.classList.add("hidden");
      if (editorView) editorView.classList.remove("hidden");
      if (card) {
        card.classList.add("is-panel");
        card.scrollTop = 0;
      }
      syncSecretLockToggle();
      prefillLetterEditor();
    }

    function openSecretModal() {
      if (!modal) return;
      if (secretAuthorized) {
        showSecretEditorView();
      } else {
        showSecretAuthView();
      }
      modal.classList.remove("hidden");
      document.body.classList.add("modal-open");
      window.setTimeout(() => {
        if (secretAuthorized && nameInput) nameInput.focus();
        else if (input) input.focus();
      }, 40);
    }

    function closeSecretModal() {
      if (!modal || modal.classList.contains("hidden")) return;
      modal.classList.add("hidden");
      document.body.classList.remove("modal-open");
      if (errorEl) errorEl.classList.add("hidden");
    }

    if (backdrop) backdrop.addEventListener("click", closeSecretModal);
    if (closeBtn) closeBtn.addEventListener("click", closeSecretModal);
    if (viewSiteBtn) viewSiteBtn.addEventListener("click", closeSecretModal);

    let enterCount = 0;
    let lastEnterMs = 0;
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && !modal.classList.contains("hidden")) {
        closeSecretModal();
        return;
      }
      if (e.key !== "Enter" || e.repeat) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const veil = $("entranceVeil");
      if (veil && !veil.classList.contains("is-hidden")) return;
      if (isLightboxOpen()) return;
      if (modal && !modal.classList.contains("hidden")) return;

      const now = Date.now();
      if (now - lastEnterMs > 900) {
        enterCount = 0;
      }
      enterCount += 1;
      lastEnterMs = now;
      if (enterCount >= 3) {
        e.preventDefault();
        enterCount = 0;
        openSecretModal();
      }
    });

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const entered = input.value.trim().toLocaleLowerCase("tr-TR");
        const expected = String(LOCK_CFG.secretCode || "araba").trim().toLocaleLowerCase("tr-TR");
        if (entered === expected) {
          secretAuthorized = true;
          previewUnlocked = true;
          applyLockState(true);
          updateCounters();
          showSecretEditorView();
          window.setTimeout(() => {
            if (nameInput) nameInput.focus();
          }, 40);
          showToast("Önizleme açıldı — adını ve mektubu buradan düzenleyebilirsin 🔓");
        } else {
          errorEl.textContent = "Kod hatalı";
          errorEl.classList.remove("hidden");
          card.classList.remove("is-shaking");
          void card.offsetWidth;
          card.classList.add("is-shaking");
          input.select();
        }
      });
    }

    if (toggleLockBtn) {
      toggleLockBtn.addEventListener("click", () => {
        previewUnlocked = !previewUnlocked;
        syncSecretLockToggle();
        applyLockState(previewUnlocked);
        updateCounters();
        showToast(
          previewUnlocked
            ? "Tüm kilitler önizleme için açıldı 🔓"
            : "Gerçek tarih görünümüne dönüldü 🔒"
        );
      });
    }

    if (editorForm) {
      editorForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const values = readEditorFormValues();
        saveCustomLetter(values);
        renderLetterContent();
        closeSecretModal();
        showToast("Adın ve mektup notun güncellendi ✨");
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => {
        const values = readEditorFormValues();
        const clone = JSON.parse(JSON.stringify(DATA));
        if (!clone.meta) clone.meta = {};
        if (!clone.letter) clone.letter = {};
        clone.meta.yourName = values.yourName;
        clone.letter.salutation = values.salutation;
        clone.letter.paragraphs = values.paragraphs;
        clone.letter.closing = values.closing;
        clone.letter.signature = formatSignature(values.yourName);

        const content = `window.SITE_DATA = ${JSON.stringify(clone, null, 2)};\n`;
        const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "data.js";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast("Güncel data.js indirildi 💾");
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        clearCustomLetter();
        renderLetterContent();
        prefillLetterEditor();
        showToast("Varsayılan mektuba dönüldü.");
      });
    }
  }

  // ── Boot ────────────────────────────────────────────────────────────
  populateStaticContent();
  renderTimeline();
  renderGalleryFilters();
  renderGalleryAll();
  initGalleryEvents();
  renderLoveCards();

  attach3DTilt($("heroFrame"), { maxAngle: 9, baseRx: 2, baseRy: -4 });

  initPlayerEvents();
  loadTrack(0, false);
  initLetterEnvelope();
  initEntrance();
  initNavigationAndModals();
  initLockEvents();
  applyLockState(false);
  initScrollReveal();

  updateCounters();
  window.setInterval(updateCounters, 1000);

  resizeCanvas();
  initAmbient3D();
  renderAmbientFrame(0);

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    ptrNormX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    ptrNormY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  });

  window.addEventListener("resize", () => {
    resizeCanvas();
    initAmbient3D();
    applyCarouselTransforms();
    if (prefersReducedMotion) renderAmbientFrame(0);
  });
})();
