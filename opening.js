/*
 * The opening. A firework's trail grows into a stem of lilies, we dive into the
 * largest one, and come out above the rooftop, where the two cats were watching.
 *
 *   const cancel = window.openingArt({ stage, done });
 *
 * Call it with .cover already in the stage. `done` runs once, when the cover is
 * ready to use. `cancel()` removes everything at once and does not call `done`.
 * A tap, "Lewati", Enter, Space or Esc starts the dive early; a second one ends it.
 *
 * Seconds, when nobody touches it:
 *   0.0 smoke   0.3 stem   2.6 points gather   3.2 dedication   3.4 lilies open
 *   6.8 dive    7.6 all pink   7.9 smoke clears   9.2 done
 *
 * Lilies come from window.paintLily(canvas, index) on a 320px canvas. Without it
 * the flowers stay round clusters of light.
 */
(function () {
  "use strict";

  const TAU = Math.PI * 2;
  const DIVE_AT = 6.8;
  const DIVE = 0.8;
  const PINK = 0.3;
  const CLEAR = 1.3;
  const SKIP_SPEED = 1.55;

  const NIGHT = "#0b090b";
  const LIGHT = [244, 239, 233];
  const INK = [38, 34, 43];
  const GOLD = [255, 233, 168];
  const EMBER = [246, 186, 104];
  const STEM = [104, 150, 108];
  const ROSE = [255, 122, 174];

  const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, from, to) => clamp((t - from) / (to - from));
  const smooth = (t) => t * t * (3 - 2 * t);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const blend = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const rgb = (c, alpha = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha})`;

  function randomFrom(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) >>> 0;
      let n = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }

  const bezier = (p, t) => {
    const s = 1 - t;
    const [a, b, c, d] = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
    return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]];
  };

  // Soft, cloudy numbers from 0 to 1 for every cell of a grid.
  function clouds(width, height, seed, size) {
    const random = randomFrom(seed);
    const field = new Float32Array(width * height);
    let weight = 0.55;
    for (let octave = 0; octave < 4; octave++) {
      const step = size / (1 << octave);
      const columns = Math.ceil(width / step) + 2;
      const knots = Float32Array.from({ length: columns * (Math.ceil(height / step) + 2) }, random);
      for (let y = 0; y < height; y++) {
        const row = Math.floor(y / step);
        const v = smooth(y / step - row);
        for (let x = 0; x < width; x++) {
          const column = Math.floor(x / step);
          const u = smooth(x / step - column);
          const k = row * columns + column;
          field[y * width + x] += weight * mix(mix(knots[k], knots[k + 1], u), mix(knots[k + columns], knots[k + columns + 1], u), v);
        }
      }
      weight *= 0.48;
    }
    let low = Infinity;
    let high = -Infinity;
    for (const n of field) { if (n < low) low = n; if (n > high) high = n; }
    return field.map((n) => (n - low) / (high - low));
  }

  const layer = (width, height) => Object.assign(document.createElement("canvas"), { width, height });

  const STYLE = `
.op-overlay{position:fixed;inset:0;z-index:40;overflow:hidden;background:${NIGHT};color:rgb(${LIGHT});touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
.op-overlay canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.op-word{position:absolute;margin:0;transform-origin:0 0;opacity:0;will-change:transform,opacity}
.op-sign{position:absolute;margin:0;font:400 16px/1.4 var(--serif,Georgia,serif);opacity:0;white-space:nowrap}
.op-skip{position:absolute;right:max(24px,env(safe-area-inset-right));bottom:calc(11px + env(safe-area-inset-bottom));min-width:44px;min-height:44px;padding:0;border:0;background:none;color:inherit;font:400 15px/1 var(--serif,Georgia,serif);cursor:pointer;opacity:0;text-align:right}
`;

  window.openingArt = function openingArt({ stage, done = () => {} }) {
    const cover = stage.querySelector(".cover") || stage;
    const letter = window.letter || {};
    const words = letter.words || {};
    const fill = (text) => String(text ?? "").replaceAll("{name}", () => letter.recipient ?? "").replaceAll("{from}", () => letter.sender ?? "");

    /* ------------------------------------------------------------ overlay */

    const style = document.createElement("style");
    style.textContent = STYLE;
    const overlay = document.createElement("div");
    overlay.className = "op-overlay";
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    const sign = document.createElement("p");
    sign.className = "op-sign";
    sign.setAttribute("aria-hidden", "true"); // the cover says the same words
    sign.textContent = `${fill(words.signoff)} ${fill(letter.sender)}`.trim();
    const skipButton = document.createElement("button");
    skipButton.type = "button";
    skipButton.className = "op-skip";
    skipButton.textContent = "Lewati";
    overlay.append(canvas, sign, skipButton);
    document.head.append(style);
    document.body.append(overlay);

    // Nothing underneath can be pressed or focused until the opening is over.
    const covered = [...document.body.children].filter((el) => el !== overlay && !el.inert && !/^(SCRIPT|STYLE)$/.test(el.tagName));
    covered.forEach((el) => { el.inert = true; });

    const title = cover.querySelector("h1");
    const nameTarget = title?.querySelector("strong");
    const heldBack = [document.querySelector(".navigation"), cover.querySelector(".actions")].filter(Boolean);
    const changed = [];
    function setStyle(el, name, value) {
      if (!changed.some(([e, n]) => e === el && n === name)) changed.push([el, name, el.style.getPropertyValue(name)]);
      el.style.setProperty(name, value);
    }
    if (title) setStyle(title, "opacity", "0");
    heldBack.forEach((el) => setStyle(el, "opacity", "0"));
    setStyle(cover, "--rp-light", "1");

    /* ------------------------------------------------------------- layout */

    let W, H, T; // screen size, and the size of the top lily
    let scale, stitch, grid, gridCtx, dust, dustCtx, dustImage, dustPixels, weave;
    let smoke, smokeCtx, smokeImage, smokePixels, cell, edgeNoise, foldNoise, puffNoise, grain;
    let stemLine, shoots, leaves, heads, far, clearing, flights = [];

    const lilyArt = [0, 1, 2].map((index) => {
      const art = layer(320, 320);
      try { window.paintLily?.(art, index); } catch (error) { console.warn("Lily not painted:", error); }
      return art;
    });

    // The stitches of one lily: where each belongs, and its colour.
    function stitchesOf(art, size, seed) {
      const random = randomFrom(seed);
      const n = Math.max(8, Math.round(size / stitch));
      const small = layer(n, n);
      const smallCtx = small.getContext("2d", { willReadFrequently: true });
      smallCtx.imageSmoothingQuality = "high";
      smallCtx.drawImage(art, 0, 0, n, n);
      const pixels = smallCtx.getImageData(0, 0, n, n).data;
      const list = [];
      for (let i = 0; i < n * n; i++) {
        if (pixels[i * 4 + 3] < 110) continue;
        list.push([(i % n + 0.5) / n - 0.5, (Math.floor(i / n) + 0.5) / n - 0.5, pixels[i * 4], pixels[i * 4 + 1], pixels[i * 4 + 2]]);
      }
      const painted = list.length > 40;
      if (!painted) {
        list.length = 0;
        for (let i = 0; i < 900; i++) {
          const angle = random() * TAU;
          const far = Math.sqrt(random()) * 0.42;
          const c = blend(ROSE, [255, 236, 240], clamp(far * 2.2 - 0.2 + random() * 0.3));
          list.push([Math.cos(angle) * far, Math.sin(angle) * far, ...c]);
        }
      }
      return {
        painted,
        dots: list.map(([x, y, r, g, b]) => {
          const angle = random() * TAU;
          const spread = 0.05 + 0.2 * Math.sqrt(-Math.log(1 - random() * 0.93));
          const pale = Math.min(r, g, b) / 255;
          return {
            x, y, r, g, b,
            early: random() < 0.2, // these gather first, as loose golden points
            cx: Math.cos(angle) * spread, cy: Math.sin(angle) * spread - 0.03,
            seed: random(), turn: random() * TAU,
            // Petals open from the throat outward. Pale edges arrive last.
            wait: clamp(Math.hypot(x, y) * 0.75 + pale * 0.22 + random() * 0.12, 0, 0.55)
          };
        })
      };
    }

    function layout() {
      W = overlay.clientWidth || innerWidth;
      H = overlay.clientHeight || innerHeight;
      const large = W * H > 700000;
      scale = devicePixelRatio >= 1.5 && !(W * H > 1400000) ? 2 : 1;
      stitch = large ? 3 : 2;
      canvas.width = Math.round(W * scale);
      canvas.height = Math.round(H * scale);

      const columns = Math.ceil(W / stitch);
      const rows = Math.ceil(H / stitch);
      grid = layer(columns, rows);
      gridCtx = grid.getContext("2d");
      dust = layer(columns, rows);
      dustCtx = dust.getContext("2d");
      dustImage = dustCtx.createImageData(columns, rows);
      dustPixels = new Uint32Array(dustImage.data.buffer);
      weave = null;
      if (scale === 2) { // the thin dark gap between stitches
        const size = stitch * scale;
        const tile = layer(size, size);
        const tileCtx = tile.getContext("2d");
        tileCtx.fillStyle = "rgba(0,0,0,.3)";
        tileCtx.fillRect(size - 1, 0, 1, size);
        tileCtx.fillRect(0, size - 1, size - 1, 1);
        weave = ctx.createPattern(tile, "repeat");
      }

      cell = Math.max(3, Math.ceil(Math.sqrt(W * H / 60000)));
      const across = Math.ceil(W / cell);
      const down = Math.ceil(H / cell);
      smoke = layer(across, down);
      smokeCtx = smoke.getContext("2d");
      smokeImage = smokeCtx.createImageData(across, down);
      smokePixels = new Uint32Array(smokeImage.data.buffer);
      const puff = Math.max(across, down) * 0.34;
      edgeNoise = clouds(across, down, 11, puff);
      foldNoise = clouds(across, down, 29, puff * 1.3);
      puffNoise = clouds(across, down, 47, Math.min(across, down) * 0.3);
      const random = randomFrom(5);
      grain = Float32Array.from({ length: across * down }, random);

      T = Math.min(W * 0.54, H * 0.255, 300);
      const top = [W * 0.585, H * 0.275];
      const base = Math.min(W * 0.75, top[0] + T * 0.72);
      heads = [
        { at: [top[0] - T * 0.61, top[1] + T * 0.84], size: T * 0.74, gather: 2.6, open: 3.4, hairs: 26 },
        { at: [top[0] + T * 0.4, top[1] + T * 0.74], size: T * 0.7, gather: 2.8, open: 3.95, hairs: 24 },
        { at: top, size: T, gather: 2.7, open: 4.5, hairs: 38 }
      ];
      const tall = H - top[1];
      stemLine = [[base, H + 6], [base + T * 0.12, H - tall * 0.42], [top[0] - T * 0.16, top[1] + tall * 0.42], [top[0], top[1] + T * 0.03]];
      shoots = [[0.5, heads[0], -1], [0.6, heads[1], 1]].map(([u, head, side]) => {
        const from = bezier(stemLine, u);
        return { u, line: [from, [mix(from[0], head.at[0], 0.12), mix(from[1], head.at[1], 0.5)], [head.at[0] - side * T * 0.06, mix(from[1], head.at[1], 0.52)], [head.at[0], head.at[1] + T * 0.03]] };
      });
      leaves = [[0.2, 1, 0.3], [0.33, -1, 0.34], [0.43, 1, 0.33], [0.72, -1, 0.19], [0.8, 1, 0.15]]
        .map(([u, side, length]) => ({ u, side, length: length * T }));
      heads.forEach((head, i) => {
        const random = randomFrom(71 + i);
        Object.assign(head, stitchesOf(lilyArt[i], head.size, 300 + i), { art: lilyArt[i] });
        head.spray = Array.from({ length: head.hairs }, (_, k) => {
          const angle = (k / head.hairs) * TAU + random() * 0.4;
          return { angle, bend: (random() - 0.5) * 0.7, length: head.size * mix(0.2, 0.56, random()), wait: random() * 0.55 };
        });
      });

      // The same flower seen from the roof: a small firework, already falling.
      const farSize = Math.min(T * 0.66, 150);
      const nameTop = nameTarget?.getBoundingClientRect().top || H * 0.35;
      far = { at: [W * 0.78, clamp(nameTop - farSize * 0.68, farSize * 0.5, H * 0.3)], size: farSize, dots: stitchesOf(lilyArt[2], farSize, 900).dots };
      const cats = cover.querySelector(".friends")?.getBoundingClientRect();
      clearing = cats?.width ? [cats.left + cats.width / 2, cats.top + cats.height * 0.4] : [W * 0.6, H * 0.66];
      dedication();
    }

    // Copies of the cover's words. They start small at lower left and end exactly on the title.
    function dedication() {
      flights.forEach(({ el }) => el.remove());
      flights = [];
      if (!title) return;
      const textRect = (node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect();
      };
      const salutation = [...title.childNodes].find((node) => node.nodeType === 3 && node.data.trim());
      const parts = [[salutation, title], [nameTarget, nameTarget]].filter(([node]) => node);
      const home = overlay.getBoundingClientRect();
      parts.forEach(([node, styled]) => {
        const target = textRect(node);
        const css = getComputedStyle(styled);
        const el = document.createElement("p");
        el.className = "op-word";
        el.setAttribute("aria-hidden", "true");
        el.textContent = node.textContent.trim();
        Object.assign(el.style, {
          font: css.font, letterSpacing: css.letterSpacing, overflowWrap: "anywhere", left: "0", top: "0",
          width: Math.ceil(node === nameTarget ? nameTarget.getBoundingClientRect().width : target.width + 2) + "px"
        });
        overlay.insertBefore(el, sign);
        const probe = document.createElement("i");
        probe.style.cssText = "display:inline-block;width:0;height:0";
        el.prepend(probe);
        const baseline = probe.getBoundingClientRect().bottom - home.top;
        probe.remove();
        const own = textRect(el);
        el.style.left = target.left - own.left + "px";
        el.style.top = target.top - own.top + "px";
        flights.push({ el, font: parseFloat(css.fontSize), width: own.width, inset: own.left - home.left, baseline, left: target.left - own.left, top: target.top - own.top, middle: [target.left + target.width / 2, target.top + target.height / 2] });
      });
      // One line, as large as fits, up to 40px.
      const gap = 0.26;
      const units = flights.reduce((sum, f) => sum + f.width / f.font, 0) + gap * (flights.length - 1);
      const size = Math.min(40, (W - 48) / units);
      const line = H * 0.78;
      let x = 24;
      for (const f of flights) {
        // The moment the clearing smoke uncovers the middle of this word.
        f.uncovered = 0;
        const away = Math.hypot(f.middle[0] - clearing[0], f.middle[1] - clearing[1]);
        while (f.uncovered < CLEAR && holeAt(f.uncovered) < away) f.uncovered += 0.02;
        f.small = size / f.font;
        f.fromX = x - f.inset * f.small - f.left;
        f.fromY = line - f.baseline * f.small - f.top;
        x += f.width * f.small + size * gap;
      }
      sign.style.left = "24px";
      sign.style.top = line + 16 + "px";
    }

    /* ------------------------------------------------------------ drawing */

    let time = 0; // seconds of growing
    let diving = -1; // seconds since the dive began, -1 before it
    let speed = 1;
    let eye = null; // where the dive is heading
    const view = { zoom: 1, x: 0, y: 0 };

    const tipAt = (t) => easeOut(span(t, 0.3, 2.6)) * 0.35 + smooth(span(t, 0.3, 2.6)) * 0.65;
    const holeAt = (t) => Math.hypot(W, H) * 1.05 * Math.pow(span(t, 0, CLEAR), 1.15);
    const passes = Array.from({ length: 101 }, (_, i) => { // when the tip reaches each point
      let t = 0.3;
      while (t < 2.6 && tipAt(t) < i / 100) t += 0.01;
      return t;
    });
    const passed = (u) => passes[Math.round(clamp(u) * 100)];
    const sway = (y) => Math.sin(time * 1.25) * T * 0.022 * Math.pow(clamp((H - y) / H), 2) * span(time, 2, 4.5);
    const place = ([x, y]) => [(x + sway(y) - view.x) * view.zoom + mix(view.x, W / 2, view.pan), (y - view.y) * view.zoom + mix(view.y, H * 0.46, view.pan)];

    function dot(x, y, r, g, b, alpha) {
      const column = (x / stitch) | 0;
      const row = (y / stitch) | 0;
      if (x < 0 || y < 0 || column >= dust.width || row >= dust.height) return;
      dustPixels[row * dust.width + column] = ((alpha * 255) << 24) | (b << 16) | (g << 8) | r;
    }

    // A thin line that is golden where it is new and green where it has cooled.
    function drawTrail(line, reach, bornAt, width) {
      const steps = 72;
      let previous = place(bezier(line, 0));
      for (let i = 1; i <= steps; i++) {
        const u = i / steps;
        if (u > reach) break;
        const next = place(bezier(line, u));
        const heat = 1 - span(time - bornAt(u), 0.05, 0.55);
        ctx.strokeStyle = rgb(heat > 0.6 ? blend(EMBER, GOLD, (heat - 0.6) / 0.4) : blend(STEM, EMBER, heat / 0.6), 0.62 + heat * 0.38);
        ctx.lineWidth = mix(width, width * 0.62, u) * Math.min(view.zoom, 3);
        ctx.beginPath();
        ctx.moveTo(previous[0], previous[1]);
        ctx.lineTo(next[0], next[1]);
        ctx.stroke();
        previous = next;
      }
    }

    function drawPlant() {
      ctx.lineCap = "round";
      const reach = tipAt(time);

      for (const leaf of leaves) {
        const grown = easeOut(span(time, passed(leaf.u) + 0.12, passed(leaf.u) + 1));
        if (!grown) continue;
        const from = bezier(stemLine, leaf.u);
        const length = leaf.length * grown;
        const end = place([from[0] + leaf.side * length * 0.72, from[1] - length * 0.7]);
        const root = place(from);
        const bend = (out, up) => place([from[0] + leaf.side * length * out, from[1] - length * up]);
        const upper = bend(0.2, 0.52);
        const lower = bend(0.5, 0.34);
        ctx.beginPath();
        ctx.moveTo(root[0], root[1]);
        ctx.quadraticCurveTo(upper[0], upper[1], end[0], end[1]);
        ctx.quadraticCurveTo(lower[0], lower[1], root[0], root[1]);
        ctx.fillStyle = rgb([52, 82, 58], 0.55);
        ctx.fill();
        ctx.strokeStyle = rgb(STEM, 0.5);
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      drawTrail(stemLine, reach, passed, 2.1);
      shoots.forEach(({ u, line }) => {
        const start = passed(u) + 0.1;
        drawTrail(line, easeOut(span(time, start, start + 0.85)), (v) => start + (1 - Math.cbrt(1 - v)) * 0.85, 1.6);
      });

      // Fine hairs with a point of light at each end.
      for (const head of heads) {
        const fade = 1 - 0.72 * span(time, head.open + 0.5, head.open + 1.5);
        const root = [head.at[0], head.at[1] + head.size * 0.05];
        for (const hair of head.spray) {
          const grown = easeOut(span(time, head.gather + hair.wait, head.gather + hair.wait + 0.9));
          if (!grown) continue;
          const length = hair.length * grown;
          const a = place(root);
          const b = place([root[0] + Math.cos(hair.angle + hair.bend) * length * 0.55, root[1] + Math.sin(hair.angle + hair.bend) * length * 0.55]);
          const c = place([root[0] + Math.cos(hair.angle) * length, root[1] + Math.sin(hair.angle) * length]);
          ctx.strokeStyle = rgb([214, 200, 150], 0.3 * fade);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]);
          ctx.stroke();
          ctx.fillStyle = rgb(GOLD, 0.9 * fade);
          ctx.fillRect(c[0] - 1, c[1] - 1, 2, 2);
        }
      }

      // The ember at the tip, shedding a few sparks.
      if (time > 0.3 && time < 3.1) {
        const glow = 1 - span(time, 2.6, 3.1);
        const [x, y] = place(bezier(stemLine, reach));
        const halo = ctx.createRadialGradient(x, y, 0, x, y, 26);
        halo.addColorStop(0, rgb(EMBER, 0.42 * glow));
        halo.addColorStop(1, rgb(EMBER, 0));
        ctx.fillStyle = halo;
        ctx.fillRect(x - 26, y - 26, 52, 52);
        ctx.fillStyle = rgb([255, 247, 222], glow);
        ctx.fillRect(x - 2, y - 2, 4, 4);
        for (let k = 0; k < 40; k++) {
          const born = 0.36 + k * 0.058;
          const age = (time - born) / 0.62;
          if (age <= 0 || age >= 1) continue;
          const at = bezier(stemLine, tipAt(born));
          const side = Math.sin(k * 12.9) * 15;
          const p = place([at[0] + side * age, at[1] + 6 + 30 * age * age]);
          ctx.fillStyle = rgb(k % 3 ? EMBER : GOLD, 1 - age);
          ctx.fillRect(p[0] - 1, p[1] - 1, 2, 2);
        }
      }
    }

    // A long name can still reach the stem, so the plant dims behind the words.
    function shadeWords() {
      const amount = smooth(span(time, 3, 3.7)) * (diving < 0 ? 1 : 1 - span(diving, 0, 0.3)) * 0.7;
      if (!amount || !flights.length) return;
      const end = flights[flights.length - 1];
      const right = end.fromX + end.left + end.inset * end.small + end.width * end.small + 14;
      const shade = ctx.createLinearGradient(right - 40, 0, right, 0);
      shade.addColorStop(0, `rgba(11,9,11,${amount})`);
      shade.addColorStop(1, "rgba(11,9,11,0)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, H * 0.78 - 44, right, 92);
    }

    function drawLilies() {
      gridCtx.clearRect(0, 0, grid.width, grid.height);
      dustPixels.fill(0);
      let dusty = false;
      for (const head of heads) {
        const opened = time - head.open;
        const settled = head.painted ? smooth(span(opened, 1.28, 1.6)) : 0;
        if (settled < 1 && time > head.gather) {
          dusty = true;
          const [mx, my] = [head.at[0] + sway(head.at[1]), head.at[1]];
          for (const d of head.dots) {
            const p = smooth(span(opened / 1.45, d.wait, d.wait + 0.42));
            let show = 1;
            let sx = 0;
            let sy = 0.02;
            if (d.early) {
              show = span(time, head.gather + d.seed * 0.95, head.gather + d.seed * 0.95 + 0.2);
              const wander = time * 1.6 + d.turn;
              sx = d.cx + Math.sin(wander) * 0.012;
              sy = d.cy + Math.cos(wander * 0.8) * 0.012;
            } else if (p <= 0) continue;
            if (!show) continue;
            const swirl = Math.sin(p * Math.PI) * 0.05;
            const x = mix(sx, d.x, p) + Math.cos(d.turn) * swirl;
            const y = mix(sy, d.y, p) + Math.sin(d.turn) * swirl;
            const warm = d.seed > 0.5 ? GOLD : EMBER;
            const [r, g, b] = p < 0.5 ? blend(warm, ROSE, p * 2) : [mix(ROSE[0], d.r, p * 2 - 1), mix(ROSE[1], d.g, p * 2 - 1), mix(ROSE[2], d.b, p * 2 - 1)];
            const at = place([mx - sway(my) + x * head.size, my + y * head.size]);
            dot(at[0], at[1], r | 0, g | 0, b | 0, show);
          }
        }
        if (settled > 0) {
          const [x, y] = place(head.at);
          const size = head.size * view.zoom;
          gridCtx.globalAlpha = settled;
          gridCtx.drawImage(head.art, (x - size / 2) / stitch, (y - size / 2) / stitch, size / stitch, size / stitch);
          gridCtx.globalAlpha = 1;
        }
      }
      // A little light keeps leaving the open flowers.
      if (time > 4.4) {
        dusty = true;
        for (let k = 0; k < 34; k++) {
          const head = heads[k % 3];
          const life = ((time * 0.33 + k * 0.137) % 1);
          if (time < head.open + 1.3 + life * 0.6) continue;
          const angle = k * 2.4;
          const away = head.size * (0.26 + life * 0.46);
          const at = place([head.at[0] + Math.cos(angle) * away, head.at[1] + Math.sin(angle) * away - life * life * 26]);
          const c = k % 3 ? ROSE : GOLD;
          dot(at[0], at[1], c[0], c[1], c[2], Math.sin(life * Math.PI) * 0.8);
        }
      }
      if (dusty) {
        dustCtx.putImageData(dustImage, 0, 0);
        gridCtx.drawImage(dust, 0, 0);
      }
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(grid, 0, 0, grid.width * stitch, grid.height * stitch);
      if (weave) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = weave;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
    }

    // The distant firework: the lily hangs for a moment, then falls apart.
    function drawFar(t) {
      dustPixels.fill(0);
      const falling = span(t, 0.25, CLEAR);
      for (const d of far.dots) {
        const life = clamp(falling * 1.5 - d.seed * 0.5);
        if (life >= 1) continue;
        const spread = 1 + life * 0.42;
        dot(far.at[0] + d.x * far.size * spread, far.at[1] + d.y * far.size * spread + life * life * (12 + d.seed * 34),
          mix(d.r, 255, life * 0.6) | 0, mix(d.g, 186, life * 0.5) | 0, mix(d.b, 104, life * 0.6) | 0, Math.pow(1 - life, 1.4));
      }
      dustCtx.putImageData(dustImage, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(dust, 0, 0, dust.width * stitch, dust.height * stitch);
    }

    const PUFF = [[-0.05, 0.05, 0.62], [-0.52, 0.22, 0.4], [0.44, 0.1, 0.5], [0.1, -0.36, 0.46], [-0.3, -0.14, 0.42], [0.8, 0.27, 0.24], [-0.85, 0.34, 0.2]];

    // Smooth folds inside, loose square grains at the edge.
    // `radius` grows the cloud from `center`; `hole` clears it again from `clearing`.
    function drawSmoke({ center, radius, hole = 0, density = 1, shade = 1, drift = 0, billow = 0.35, lobes = [[0, 0, 1]] }) {
      const across = smoke.width;
      const down = smoke.height;
      const [cx, cy] = [center[0] / cell, center[1] / cell];
      const [hx, hy] = [clearing[0] / cell, clearing[1] / cell];
      const outer = radius / cell;
      const inner = hole / cell;
      const fringe = Math.max(5, outer * 0.24);
      const innerFringe = Math.max(8, inner * 0.42);
      const lift = Math.round(drift / cell);
      const puffs = lobes.map(([dx, dy, size]) => [cx + dx * outer, cy + dy * outer, size]);
      for (let y = 0; y < down; y++) {
        const from = Math.min(down - 1, y + lift) * across;
        const low = y / down;
        for (let x = 0; x < across; x++) {
          const i = y * across + x;
          const wisp = edgeNoise[from + x];
          const shape = mix(wisp, puffNoise[from + x], billow);
          const speck = grain[i];
          const swell = outer * (0.72 - billow * 0.45 + (0.5 + billow * 0.9) * shape);
          let cover = -1;
          for (const [px, py, size] of puffs) cover = Math.max(cover, (swell * size - Math.sqrt((x - px) * (x - px) + (y - py) * (y - py))) / fringe);
          if (inner > 0) cover = Math.min(cover, (Math.sqrt((x - hx) * (x - hx) + (y - hy) * (y - hy)) - inner * (0.7 + 0.6 * shape)) / innerFringe + 0.5);
          if (Math.min(1, cover) * density <= speck) { smokePixels[i] = 0; continue; }
          const fold = mix(foldNoise[from + x], puffNoise[from + x], billow * 0.8);
          // light pink, deeper pink in the folds, plum in the deepest, a trace of yellow low down
          const deep = smooth(clamp((fold - 0.46) * 2.6));
          const plum = smooth(clamp((fold - 0.74) * 3.4));
          const warm = smooth(clamp((wisp - 0.58) * 2.6)) * clamp(low * 1.6 - 0.55) * 0.5;
          let r = mix(243, 255, deep);
          let g = mix(169, 111, deep);
          let b = mix(196, 174, deep);
          r = mix(mix(r, 142, plum * 0.8), 233, warm);
          g = mix(mix(g, 47, plum * 0.8), 217, warm);
          b = mix(mix(b, 92, plum * 0.8), 106, warm);
          smokePixels[i] = (255 << 24) | ((b * shade) << 16) | ((g * shade) << 8) | (r * shade);
        }
      }
      smokeCtx.putImageData(smokeImage, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(smoke, 0, 0, across * cell, down * cell);
    }

    /* ------------------------------------------------------------- timing */

    function draw() {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const dive = diving < 0 ? 0 : span(diving, 0, DIVE);
      const pinkAll = diving >= DIVE;
      const clearingTime = diving - DIVE - PINK;

      if (!pinkAll) {
        view.zoom = Math.pow(9, Math.pow(dive, 1.45));
        view.pan = smooth(dive);
        if (diving < 0 || !eye) { view.x = W * 0.58; view.y = heads[2].at[1]; view.pan = 0; }
        else { view.x = eye[0]; view.y = eye[1]; }
        drawPlant();
        shadeWords();
        drawLilies();
        if (time < 1.05) {
          const swell = easeOut(span(time, 0, 0.55));
          drawSmoke({ center: [W * 0.5, H * 0.36], radius: Math.min(W, H) * 0.36 * swell, density: 1 - span(time, 0.4, 1), shade: 0.86, billow: 0.75, lobes: PUFF });
        }
        if (dive > 0) {
          const center = [mix(eye[0], W / 2, view.pan), mix(eye[1], H * 0.46, view.pan)];
          drawSmoke({ center, radius: Math.hypot(W, H) * 1.15 * Math.pow(span(dive, 0.26, 1), 2), density: 0.35 + 0.65 * span(dive, 0.3, 0.62), billow: mix(0.9, 0.35, dive) });
        }
      } else {
        overlay.style.background = "transparent";
        const t = Math.max(0, clearingTime);
        const clear = span(t, 0, CLEAR);
        if (clearingTime > 0) drawFar(t);
        if (clear < 0.92) {
          drawSmoke({
            center: [W / 2, H / 2], radius: Math.hypot(W, H) * 3,
            hole: holeAt(t), density: 1 - span(clear, 0.45, 0.9), drift: t * 70
          });
        }
        cover.style.setProperty("--rp-light", (1 - smooth(span(t, 0.45, CLEAR))).toFixed(2));
        const bars = span(t, 0.7, 1.15);
        heldBack.forEach((el) => { el.style.opacity = bars.toFixed(2); });
      }

      // The words come into focus, then glide to the title while the screen is pink.
      const focus = Math.max(smooth(span(time, 3.2, 3.9)), diving < 0 ? 0 : span(diving, 0, 0.3));
      const blur = focus < 1 ? `blur(${(8 * (1 - focus)).toFixed(1)}px)` : "none";
      flights.forEach((f, i) => {
        const glide = diving < 0 ? 0 : smooth(i ? span(diving, 0.2, 1.5) : span(diving, 0.08, 1.25));
        const onPink = diving < 0 ? 0 : span(diving, 0.47, 0.56) * (1 - span(clearingTime, f.uncovered - 0.1, f.uncovered + 0.06));
        f.el.style.transform = `translate(${mix(f.fromX, 0, i ? glide * glide : glide)}px,${mix(f.fromY, 0, glide)}px) scale(${mix(f.small, 1, glide)})`;
        f.el.style.opacity = focus;
        f.el.style.filter = blur;
        f.el.style.color = rgb(blend(LIGHT, INK, onPink));
      });
      sign.style.opacity = smooth(span(time, 3.55, 4.2)) * 0.82 * (1 - span(diving, 0, 0.25));
      sign.style.filter = blur;
      skipButton.style.opacity = span(time, 0.8, 1.2) * 0.72 * (1 - span(diving, 0, 0.2));
    }

    let frame = 0;
    let last = 0;
    let over = false;
    let started = false;
    let guard = 0;

    function step(now) {
      frame = 0;
      if (over) return;
      // Time stands still in a hidden tab and never jumps after a slow frame.
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      time += dt;
      if (diving >= 0) diving += dt * speed;
      else if (time >= DIVE_AT) plunge(1);
      try { draw(); } catch (error) { console.warn("Opening stopped:", error); return finish(); }
      if (diving >= DIVE + PINK + CLEAR) return finish();
      frame = requestAnimationFrame(step);
    }

    function plunge(rate) {
      diving = 0;
      speed = rate;
      // Into the top lily, or into the growing tip if there is no lily yet.
      const ready = span(time, heads[2].gather, heads[2].gather + 0.6);
      const tip = bezier(stemLine, tipAt(time));
      eye = [mix(tip[0], heads[2].at[0], ready), mix(tip[1], heads[2].at[1], ready)];
    }

    function advance() {
      if (over || !started) return;
      if (diving < 0) plunge(SKIP_SPEED); else finish(true);
    }

    function restore() {
      over = true;
      cancelAnimationFrame(frame);
      clearTimeout(guard);
      removeEventListener("keydown", onKey, true);
      removeEventListener("resize", onResize);
      changed.splice(0).forEach(([el, name, value]) => {
        if (value) el.style.setProperty(name, value); else el.style.removeProperty(name);
      });
      overlay.remove();
      style.remove();
      covered.splice(0).forEach((el) => { el.inert = false; });
    }

    // After an early end, an empty layer catches extra taps so none reaches the cover.
    function finish(tapped = false) {
      if (over) return;
      if (!tapped) { restore(); done(); return; }
      over = true;
      cancelAnimationFrame(frame);
      overlay.replaceChildren();
      overlay.style.background = "transparent";
      if (title) title.style.opacity = "";
      heldBack.forEach((el) => { el.style.opacity = ""; });
      cover.style.setProperty("--rp-light", "0");
      guard = setTimeout(() => { restore(); done(); }, 380);
    }

    function onKey(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (!["Enter", " ", "Escape"].includes(event.key)) return;
      event.preventDefault(); // so a focused button does not count twice
      event.stopPropagation();
      advance();
    }
    const onResize = () => { if (!over && started) { const was = eye; layout(); if (was) eye = heads[2].at.slice(); } };

    overlay.addEventListener("click", advance);
    addEventListener("keydown", onKey, true);
    addEventListener("resize", onResize);

    // Black until the handwriting is ready, but never longer than half a second.
    const fonts = [title, nameTarget, sign].filter(Boolean).map((el) => document.fonts?.load(getComputedStyle(el).font));
    Promise.race([Promise.all(fonts).catch(() => {}), new Promise((ready) => setTimeout(ready, 500))]).then(() => {
      if (over) return;
      try { layout(); } catch (error) { console.warn("Opening skipped:", error); return finish(); }
      started = true;
      frame = requestAnimationFrame(step);
    });

    return function cancel() { if (overlay.isConnected) restore(); };
  };
})();
