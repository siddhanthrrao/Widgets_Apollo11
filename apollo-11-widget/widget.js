// Apollo 11 in 8-bit pixels. 13 equal stages over the real mission length (195 h 18 min 35 s), then it starts again.
const N = 13, MISSION = 703115000, STAGE = MISSION / N, FRAME = STAGE / 3;
const NAMES = ["Liftoff", "Staging", "Earth orbit", "Moon burn", "Docking", "Coasting", "Lunar orbit", "Landing", "Moonwalk", "Moon liftoff", "Heading home", "Re-entry", "Splashdown"];
const SEEN = ["the Saturn V lifting off", "the first stage falling away", "the rocket orbiting Earth", "the engine firing toward the Moon", "the command module docking with Eagle",
  "the spacecraft coasting between Earth and Moon", "the spacecraft over the Moon as Earth rises", "Eagle landing on the Moon", "an astronaut walking and planting a flag",
  "Eagle's top half lifting off the Moon", "the command module heading home", "the capsule glowing in re-entry", "the capsule under parachutes over the ocean"];
const SEC = [0, 162, 699, 9856, 11820, 12600, 272990, 369185, 393855, 447720, 487422, 702186, 703115];
const NAVY = "#0B1030", DIM = "#26335F", YEL = "#FFD23F", GRAY = "#8FA0D6", INK = "#E8ECFF", MUTED = "#6B79A8";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };

// ---- pixel sprites ----
const PAL = { W: "#f2f2f2", K: "#222a44", R: "#e5483b", G: "#8e97b3", O: "#ff9f1c", Y: "#ffe14d", D: "#d4a017", B: "#2f6fdb" };
const TOP = ["...R...", "..WWW..", "..WKW..", ".WWWWW.", ".WWWWW.", ".GWWWG."];
const S4 = [".WWWWW.", ".WKWKW.", ".WWWWW.", ".WWWWW."], S2 = ["WWWWWWW", "WKWWWKW", "WWWWWWW", "WWWWWWW"], S1 = ["WWWWWWW", "WKWWWKW", "WWWWWWW", "GGGGGGG", "R.GGG.R"];
const FL = [[".OOOOO.", "..OYO..", "...O..."], [".OYOYO.", "..OOO..", "...Y..."]], FLU = FL.map(f => [...f].reverse()), SFL = [["..OYO..", "...O..."], ["..YOY..", "...Y..."]];
const CSU = ["...W...", "..WKW..", ".WWWWW.", ".WWWWW.", ".GWWWG.", "..GGG..", "...G..."], CSD = [...CSU].reverse();
const LM = ["..GGG..", ".GWKWG.", ".GGGGG.", "DDDDDDD", ".DDDDD.", "D.....D"], LMa = LM.slice(0, 3), LMd = LM.slice(3);
const CM = ["...W...", "..WWW..", ".WWKWW.", "WWWWWWW"], FIRE = [["ROROROR", ".OYOYO.", "..ORO.."], ["OROROROR".slice(0, 7), ".YOYOY.", "...O..."]];
const CH = [".RWRWR.", "R.RWR.R", ".R.W.R.", "...W...", "..WWW..", ".WWKWW."], AST = [[".W.", "WKW", "WWW", "W.W"], [".W.", "WKW", "WWW", ".W."]];
const L = (a, b, t) => a + (b - a) * t, cl = v => Math.max(0, Math.min(1, v));
function hs(x, y) { let h = (x * 374761393 + y * 668265263) ^ (x * y); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) % 1000 / 1000; }

// scene(W, p, t, fr): a W x 24 grid of colors (null is open sky) for mission progress p (0 to 13)
function scene(W, p, t, fr) {
  const H = 24, buf = new Array(W * H).fill(null), C = Math.floor(W / 2), X = C - 3, wide = W > 40, BR = wide ? 60 : 40, BY = wide ? 78 : 58;
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) buf[y * W + x] = c; };
  const rect = (x0, y0, w, h, c) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) px(x, y, c); };
  const spr = (rows, x, y) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== ".") px(x + i, y + j, PAL[ch]); }));
  const planet = (cx, cy, r, earth, rot = 0) => { cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let y = Math.max(-r, -cy); y <= Math.min(r, H - cy); y++) for (let x = Math.max(-r, -cx); x <= Math.min(r, W - cx); x++) { if (x * x + y * y > r * r) continue;
      const n = hs(Math.floor((x + rot) / 2) + 99, Math.floor(y / 2) + 99);
      let c = earth ? (n > 0.7 ? "#3fae5a" : n < 0.12 ? "#e9f2ff" : "#2f6fdb") : (n > 0.88 ? "#6d7388" : n < 0.3 ? "#a7adbf" : "#c9cedb");
      if (x * x + y * y > (r - 1) * (r - 1)) c = earth ? "#244fa8" : "#8e94a8"; px(cx + x, cy + y, c); } };
  const ground = () => { for (let y = 18; y < H; y++) for (let x = 0; x < W; x++) { const n = hs(x >> 1, y >> 1); px(x, y, y === 18 ? "#a7adbf" : n > 0.85 ? "#6d7388" : n < 0.3 ? "#a7adbf" : "#c9cedb"); } };
  const stars = (n, dy) => { for (let i = 0; i < n; i++) { const y = ((hs(i, 2) * H + dy) % H + H) % H, b = hs(i, 3) > 0.6 && Math.sin(t * 3 + i * 1.7) > 0.3; px(hs(i, 1) * W, y, b ? "#ffffff" : "#3d4c8a"); } };
  const s = Math.min(N - 1, Math.floor(p)), f = p - s, sp = [0, 0, 0, 3, 0, 1, 1, 0, 0, 0, 3, 0, 0][s];
  if (s !== 12) stars(Math.round(W * 0.42), t * sp);
  if (s === 0) { if (wide) planet(C, L(40, 58, f), 30, true); else planet(C, L(42, 56, f), 24, true);
    if (wide) for (const sx of [C - 14, C + 14]) { px(sx, 21 - Math.round(f * 14), "#5e6788"); px(sx, 22 - Math.round(f * 14), "#5e6788"); }
    if (f < 0.6) for (let i = 0; i < (wide ? 14 : 8); i++) px(C + Math.sin(i * 2.1 + t * 2) * (3 + f * (wide ? 24 : 10)), 22 - (i % 3), "#8e97b3");
    spr([...TOP, ...S4, ...S2, ...S1], X + (f < 0.5 ? fr : 0), 0); spr(FL[fr], X, 19); }
  else if (s === 1) { planet(C, 62, BR, true, t * 2); spr(S1, X + Math.round(f * (wide ? 10 : 3)), 15 + Math.round(f * 12)); spr([...TOP, ...S4, ...S2], X, 1); if (f > 0.3) spr(FL[fr], X, 15); }
  else if (s === 2) { planet(C, BY, BR, true, t * 6); spr([...TOP.slice(1), ...S4], X, 6); }
  else if (s === 3) { planet(L(C, 6, f), L(36, 20, f), L(12, 4, f), true, t * 3); spr([...TOP.slice(1), ...S4], X, 4); spr(FL[fr], X, 13); }
  else if (s === 4) { planet(4, 20, 3, true, t * 2); spr(S4, X, 18 + (f > 0.75 ? Math.round((f - 0.75) * 48) : 0)); spr(LM, X, 12);
    const cy = Math.round(L(-7, 5, cl(f / 0.6))); spr(CSD, X, cy); if (f < 0.6 && fr) { px(X - 1, cy + 3, "#e9f2ff"); px(X + 7, cy + 3, "#e9f2ff"); } }
  else if (s === 5) { planet(4, L(20, 21, f), L(3, 2, f), true, t * 2); planet(W - 4, 4, L(1, 3, f), false);
    if (wide) for (let x = 8; x < W - 8; x += 3) px(x, L(20, 4, (x - 8) / (W - 16)) - Math.sin((x - 8) / (W - 16) * Math.PI) * 4, x < L(8, W - 8, f) ? "#5ec8ff" : DIM.toLowerCase());
    spr([...CSD, ...LM], X, 6); }
  else if (s === 6) { const g = cl(f / 0.4), r = L(6, BR, g); if (f > 0.4) planet(wide ? C + 22 : C + 9, L(26, 6, (f - 0.4) / 0.6), wide ? 4 : 3, true, t * 2);
    planet(C, g < 1 ? 24 + r - 5 : BY, r, false, t * 4); spr([...CSD, ...LM], X, 3); if (f < 0.4) spr(FLU[fr], X, 0); }
  else if (s === 7) { planet(W - 6, 3, 2, true); ground(); const y = Math.round(L(-2, 12, cl(f / 0.9))); spr(LM, X, y); if (f < 0.92) spr(SFL[fr], X, y + 6);
    if (f > 0.55 && f < 0.95) for (let i = 0; i < (wide ? 10 : 6); i++) px(C + Math.cos(i * 1.3 + t * 4) * (4 + i), 17 - (i % 2), "#e9e2cf"); }
  else if (s === 8) { planet(W - 6, 4, wide ? 3 : 2, true); ground(); const lx = wide ? C - 24 : 1; spr(LM, lx, 12);
    const ax = Math.round(L(lx + 8, wide ? C + 16 : W - 11, f)); for (let x = lx + 8; x < ax; x += 2) px(x, 18, "#6d7388");
    const fx = wide ? C + 4 : W - 14; if (ax > fx + 1) { for (let y = 11; y < 18; y++) px(fx, y, "#c9cedb"); spr(["BRWR", "RWRW"], fx + 1, 11); }
    spr(AST[fr], ax, 14 - fr); }
  else if (s === 9) { planet(W - 6, 4, wide ? 3 : 2, true); ground(); spr(LMd, X, 15); const y = Math.round(L(12, -6, cl(f * 1.3))); spr(LMa, X, y); if (f < 0.8) spr(SFL[fr], X, y + 3);
    if (f < 0.15) for (let i = 0; i < 6; i++) px(C + Math.cos(i + t * 5) * (3 + f * 30), 17, "#e9e2cf");
    if (wide && f > 0.45) spr(["GWWWWW.", "GWWWWKW", "GWWWWW."], Math.round(L(W, C + 8, cl((f - 0.45) / 0.5))), 1); }
  else if (s === 10) { planet(L(C, W - 6, f), L(34, 20, f), L(12, 4, f), false, t * 3); if (wide) planet(6, 20, L(1, 3, f), true, t * 2); spr(CSU, X, 3); spr(FL[fr], X, 10); }
  else if (s === 11) { planet(C, L(66, 60, f) + (wide ? 20 : 0), BR, true, t * 8);
    for (let i = 0; i < (wide ? 9 : 5); i++) px(X + 1 + (i % 5) + (i > 4 ? -2 + (i % 3) * 5 : 0), 6 - ((t * 30 + i * 5) % 9), i % 2 ? "#ff9f1c" : "#ffe14d");
    spr(CM, X, 6); spr(FIRE[fr], X, 10); }
  else { rect(0, 0, W, 19, "#173c8a"); for (let i = 0; i < Math.round(W / 3.4); i++) px(hs(i, 5) * W, hs(i, 6) * 12, "#ffffff");
    rect(0, 19, W, 5, "#2f6fdb"); for (let x = 0; x < W; x++) if ((x + Math.floor(t * 4)) % 5 === 0) px(x, 19, "#9fd0ff");
    if (wide) spr(["..G...", "GGGGGG", ".GGGG."], Math.round(L(W + 4, C + 16, cl(f * 1.3))), 18);
    spr(CH, X + Math.round(Math.sin(t * 2.5)), Math.round(L(2, 11, cl(f * 1.15))));
    if (f > 0.87) for (let i = 0; i < 6; i++) px(X + 3 + Math.round(Math.cos(i) * (3 + (f - 0.87) * 20)), 18 - (i % 2), "#e9f2ff"); }
  return buf;
}

// ---- the mission clock ----
function mission(ctx) {
  const start = ctx.state.start ?? (ctx.isPreview ? ctx.now - 8.5 * STAGE : ctx.now);
  const el = ((ctx.now - start) % MISSION + MISSION) % MISSION, k = Math.floor(el / FRAME), s = Math.min(N - 1, Math.floor(el / STAGE)), f = el / STAGE - s;
  const fq = ((k % 3) + 0.5) / 3;   // the drawing shows the middle of its 5-hour frame
  const met = s < N - 1 ? L(SEC[s], SEC[s + 1], fq) : SEC[N - 1], elq = (k + 0.5) * FRAME;   // all words change with the frame, not between
  const h = Math.floor(met / 3600), m = Math.floor(met % 3600 / 60);
  return { start, el, s, f, p: s + fq, fr: k % 2, t: k * 0.9, met: "T+" + String(h).padStart(3, "0") + ":" + String(m).padStart(2, "0"), begin: ctx.now - el, elq };
}
const T = (s, font, weight, color, o = {}) => Text(String(s), { font, weight, color, lineLimit: 1, ...o });
const art = (m, cols, w, h) => Dots({ data: scene(cols, m.p, m.t, m.fr), columns: cols, gap: 0, shape: "square", empty: "clear", width: w, height: h, accentable: true, label: "Pixel art of " + SEEN[m.s] });
const colsFor = (w, h) => Math.min(83, Math.floor(w / (h / 24)));
const pips = m => Dots({ data: Array.from({ length: N }, (_, i) => (i <= m.s ? 1 : 0.25)), columns: N, gap: 0.25, shape: "square", color: YEL, empty: DIM, width: 117, height: 9, label: "Stage " + (m.s + 1) + " of " + N });
// a weekday within 6 days, else the date, so that a day of next week never reads as this one
const when = (ctx, m, ms, time = true) => formatOf(ctx.locale, { ...(ms - (m.begin + m.elq) < 6 * 86400000 ? { weekday: "short" } : { month: "short", day: "numeric" }), ...(time ? { hour: "numeric", minute: "2-digit" } : {}), timeZone: ctx.timeZone }).format(new Date(ms));

// the whole trip as 1 bar: the day, when it splashes down
const trip = (ctx, m, w, o) => VStack({ align: "leading", spacing: 6, maxWidth: "infinity", ...o },
  HStack({ spacing: 8 }, T("Day " + (Math.floor(m.elq / 86400000) + 1) + " of the mission", 13, "regular", GRAY, LEFT), T("Splashdown " + when(ctx, m, m.begin + 12 * STAGE, false), 13, "regular", GRAY, { fixedSize: true })),
  ZStack({ align: "leading", height: 8, maxWidth: "infinity", clip: "capsule" }, Capsule({ fill: DIM, height: 8 }), Capsule({ fill: YEL, height: 8, width: Math.max(8, w * m.elq / MISSION), accentable: true })));
function log(ctx, m, avail) {
  const n = Math.max(1, Math.min(6, Math.floor(avail / 32))), rowH = Math.floor(avail / n) - 1, order = [...Array(N).keys()].map(i => (i + m.s) % N);
  const row = i => { const now = i === m.s, done = i < m.s;
    return HStack({ spacing: 10, height: rowH, maxWidth: "infinity" },
      Icon(now ? "rocket-launch" : done ? "check-circle" : "circle", { font: 17, style: now || done ? "fill" : "regular", color: now ? YEL : done ? MUTED : GRAY, label: now ? "Now" : done ? "Done" : "Next" }),
      T(NAMES[i], 15, now ? "semibold" : "regular", now ? YEL : done ? MUTED : INK, LEFT),
      T(now ? "Now" : done ? "Done" : when(ctx, m, m.begin + i * STAGE), 15, "regular", done ? MUTED : GRAY, { fixedSize: true, monospacedDigit: true })); };
  return [Header({ height: 32 }, T("Apollo 11", 15, "semibold", INK, LEFT), T(m.met, 15, "regular", GRAY, { fixedSize: true, monospacedDigit: true })), order.map(row)];
}

widget = {
  layout: 2,
  initialState: { start: null },
  refreshMinutes: 360,
  async load(ctx) { if (ctx.state.start == null) ctx.state.start = ctx.now; },
  timeline(ctx) {
    const m = mission(ctx), k = Math.floor(m.el / FRAME);
    return Array.from({ length: 8 }, (_, i) => ({ at: m.begin + (k + i + 1) * FRAME + 1000, state: {} }));
  },
  render(ctx) {
    const m = mission(ctx), fam = ctx.family, W = ctx.width, H = ctx.height;
    const root = { containerBackground: { linear: [NAVY, NAVY] }, tint: YEL, color: INK, lineGap: 3, ...FULL, align: "leading", spacing: 0 };
    const bleed = { ...root, fullBleed: true, padding: 0 };
    if (fam === "small" || fam === "medium") {
      const sh = H - 66, cols = colsFor(W, sh);
      const foot = fam === "small"
        ? VStack({ align: "leading", spacing: 6, padding: { horizontal: 20, top: 6 }, maxWidth: "infinity" }, T(NAMES[m.s], 15, "semibold", YEL, LEFT),
            HStack({ spacing: 4 }, T("Apollo 11", 13, "regular", GRAY), Spacer({ minLength: 4 }), T((m.s + 1) + "/" + N, 13, "regular", GRAY, { monospacedDigit: true, fixedSize: true })))
        : HStack({ align: "bottom", spacing: 12, padding: { horizontal: 20, top: 6 }, maxWidth: "infinity" },
            VStack({ align: "leading", spacing: 6, ...LEFT }, T(NAMES[m.s], 15, "semibold", YEL, LEFT), T("Apollo 11 · " + m.met, 13, "regular", GRAY, { ...LEFT, monospacedDigit: true })), pips(m));
      return VStack(bleed, art(m, cols, W, sh), foot, Spacer({ minLength: 0 }));
    }
    if (fam === "extraWide") {
      const cw = (W - 40 - 32) / 2, sh = 220, cols = colsFor(cw, sh);
      return HStack({ ...root, align: "top", spacing: 32, padding: 4 },
        VStack({ align: "leading", spacing: 6, width: cw, maxHeight: "infinity" }, art(m, cols, cw, sh), Spacer({ minLength: 6, maxHeight: 10 }),
          T(NAMES[m.s], 20, "semibold", YEL, LEFT), T("Apollo 11 · " + m.met, 15, "regular", GRAY, { ...LEFT, monospacedDigit: true }), pips(m), Spacer({ minLength: 0 })),
        VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, trip(ctx, m, cw, { padding: 0 }), List({ id: "log", spacing: 0 }, ...log(ctx, m, H - 40 - 30 - 32))));
    }
    const xl = fam === "extraLarge", sh = xl ? 210 : 120, cols = colsFor(W, sh);
    const extra = xl ? trip(ctx, m, W - 40, { padding: { horizontal: 20, top: 12 } }) : null;
    const used = sh + (xl ? 12 + 16 + 6 + 8 : 0) + 8 + 20 + 32;
    return VStack(bleed, art(m, cols, W, sh), extra, List({ id: "log", spacing: 0, padding: { horizontal: 20, top: 8, bottom: 20 } }, ...log(ctx, m, H - used)));
  },
  lockScreen: {
    circular: ctx => { const m = mission(ctx); return Gauge({ value: m.s + 1, min: 0, max: N, valueLabel: String(m.s + 1), label: "Apollo", style: "circularCapacity" }); },
    rectangular: ctx => { const m = mission(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      HStack({ spacing: 4 }, Icon("rocket-launch", { font: 14, style: "fill" }), Text("Apollo 11", { font: 15, weight: "semibold", lineLimit: 1 })),
      Text(NAMES[m.s] + " · " + (m.s + 1) + " of " + N, { font: 15, lineLimit: 1, minScale: 0.6 }),
      Progress({ value: m.elq, total: MISSION })); },
    inline: ctx => Text("Apollo 11 · " + NAMES[mission(ctx).s]),
  },
  extraWide: ctx => widget.render(ctx),
};
