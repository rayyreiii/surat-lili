/*
 * The ink kitten: one original character in three poses. Needs kitten.css.
 *
 *   button.innerHTML = window.inkKitten("choice"); // sits, twisting a ribbon
 *   button.innerHTML = window.inkKitten("yes");    // hugs lilies, tearful thanks
 *   button.innerHTML = window.inkKitten("time");   // lily laid down, calm company
 *
 * Always the same cat: a folded ear on our left, an apricot patch over the eye
 * and ear on our right, and a short kinked tail.
 *
 * How it works: shapes are lists of [x, y] points joined by a smooth curve. A
 * third value of 1 makes that point a sharp corner. Ink lines are thin filled
 * shapes that taper like a brush pen. Each is drawn three times with a slightly
 * different wobble, and the stylesheet alternates them, like drawings on paper.
 */
(function () {
  "use strict";

  const INK = "#32192c";
  const CREAM = "#fff4e4";
  const APRICOT = "#f0ab78";
  const ROSE = "#ee8fab";
  const ROSE_DARK = "#c9617f";
  const PETAL = "#f7b1c6";
  const PETAL_LIGHT = "#fdd3dd";
  const LEAF = "#7da287";
  const SHADE = "#8a3f63"; // used very transparent
  const TEAR = "#e6ecff";

  let drawings = 0; // keeps clip ids unique
  let strokes = 0; // gives every line its own wobble

  /* -------------------------------------------------------------- drawing */

  const round = (n) => Math.round(n * 10) / 10;
  const xy = (p) => round(p[0]) + " " + round(p[1]);
  const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const mirror = (points) => points.map(([x, y, corner]) => [-x, y, corner]);

  // The two Bezier handles between points i and i + 1.
  function handles(points, i, closed) {
    const count = points.length;
    const get = (n) => closed ? points[(n + count) % count] : points[Math.min(count - 1, Math.max(0, n))];
    const [before, a, b, after] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const pull = (p, from, to, sign) => p[2] ? p : [
      p[0] + sign * (to[0] - from[0]) / 6, p[1] + sign * (to[1] - from[1]) / 6
    ];
    return [a, pull(a, before, b, 1), pull(b, a, after, -1), b];
  }

  function outline(points, closed = true) {
    let d = "M" + xy(points[0]);
    for (let i = 0; i < points.length - (closed ? 0 : 1); i++) {
      const [, c1, c2, b] = handles(points, i, closed);
      d += "C" + xy(c1) + " " + xy(c2) + " " + xy(b);
    }
    return d + (closed ? "Z" : "");
  }

  // Evenly spread points along the curve.
  function trace(points, closed, perPart = 5) {
    const result = [];
    const parts = points.length - (closed ? 0 : 1);
    for (let i = 0; i < parts; i++) {
      const [a, c1, c2, b] = handles(points, i, closed);
      for (let k = 0; k < perPart; k++) {
        const t = k / perPart;
        const s = 1 - t;
        result.push([0, 1].map((n) =>
          s * s * s * a[n] + 3 * s * s * t * c1[n] + 3 * s * t * t * c2[n] + t * t * t * b[n]));
      }
    }
    // A closed line runs a little past its start, as a pen would.
    if (closed) result.push(...result.slice(0, 3)); else result.push(points[points.length - 1]);
    return result;
  }

  function normalAt(points, i) {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  }

  // One brush-pen stroke as a filled shape: tapered ends, uneven width.
  function brush(points, width, seed) {
    const left = [];
    const right = [];
    const last = points.length - 1;
    points.forEach((p, i) => {
      const [nx, ny] = normalAt(points, i);
      const fromEnd = Math.min(1, Math.min(i, last - i) / Math.max(1, last * 0.2));
      const half = width / 2 * (0.32 + 0.68 * Math.sqrt(fromEnd)) * (1 + 0.16 * Math.sin(i * 0.55 + seed));
      const drift = 0.38 * Math.sin(i * 0.37 + seed * 2.1) + 0.2 * Math.sin(i * 0.9 + seed * 5.3);
      left.push([p[0] + nx * (drift + half), p[1] + ny * (drift + half)]);
      right.unshift([p[0] + nx * (drift - half), p[1] + ny * (drift - half)]);
    });
    const edge = left.concat(right);
    return "M" + xy(middle(edge[edge.length - 1], edge[0])) + edge.map((p, i) =>
      "Q" + xy(p) + " " + xy(middle(p, edge[(i + 1) % edge.length]))).join("") + "Z";
  }

  function line(points, width = 3, { closed = false, color = INK } = {}) {
    const traced = trace(points, closed, width < 2.5 ? 3 : 4);
    strokes += 1;
    return [1, 2, 3].map((frame) =>
      `<path class="ik-ink ik-ink-${frame}" fill="${color}" d="${brush(traced, width, strokes * 1.7 + frame * 2.3)}"/>`).join("");
  }

  const flat = (points, color, extra = "") => `<path d="${outline(points)}" fill="${color}" ${extra}/>`;

  // Colour first, printed slightly off the line and a touch wider, then ink.
  const paint = (points, color, rim = 3.4) =>
    flat(points, color, `stroke="${color}" stroke-width="${rim}" stroke-linejoin="round" transform="translate(.9 .7)"`);
  const drawn = (points, color, width = 3) => paint(points, color) + line(points, width, { closed: true });

  // A soft limb along a spine, rounded at its far end and open where it joins the body.
  function limb(spine, width, color = CREAM, ink = 3) {
    const traced = trace(spine, false, 4);
    const last = traced.length - 1;
    const side = (sign) => {
      const kept = [];
      traced.forEach((p, i) => {
        const [nx, ny] = normalAt(traced, i);
        const next = [p[0] + nx * sign * width / 2, p[1] + ny * sign * width / 2];
        const before = kept[kept.length - 1];
        // On the inside of a bend, skip points that would fold the line back on itself.
        if (!before || (next[0] - before[0]) * ny - (next[1] - before[1]) * nx > width * 0.14) kept.push(next);
      });
      return kept;
    };
    const [nx, ny] = normalAt(traced, last);
    const end = traced[last];
    const cap = [0.7, 0, -0.7].map((n) => [
      end[0] + nx * n * width / 2 + ny * width / 2 * Math.sqrt(1 - n * n),
      end[1] + ny * n * width / 2 - nx * width / 2 * Math.sqrt(1 - n * n)
    ]);
    const edge = [...side(1).slice(0, -1), ...cap, ...side(-1).reverse().slice(1)];
    return paint(edge, color, 2.4) + line(edge, ink);
  }

  const group = (name, art, attributes = "") => `<g class="${name}" ${attributes}>${art}</g>`;
  const place = (x, y, turn, art, scale = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})">${art}</g>`;

  /* ----------------------------------------------------------------- head */
  // Heads are drawn around [0, 0]; about 124 wide and 95 tall without the ears.

  const FRONT = {
    head: [[0, -47], [25, -44], [45, -32], [58, -11], [63, 7], [67, 20, 1], [60, 24], [50, 36], [29, 45], [0, 48],
      [-29, 45], [-50, 36], [-60, 24], [-67, 20, 1], [-63, 7], [-58, -11], [-45, -32], [-25, -44]],
    patch: [[16, -62], [9, -36], [10, -8], [15, 15], [29, 25], [46, 20], [58, 4], [76, -14], [66, -60]],
    ear: [[20, -42], [32, -58], [50, -72], [58, -55], [57, -17]],
    earInside: [[33, -46], [41, -56], [49, -62], [52, -51], [51, -33]],
    folded: [[-20, -42], [-29, -56], [-41, -65], [-54, -55], [-57, -17]],
    foldedInside: [[-32, -46], [-38, -52], [-49, -50], [-51, -33]],
    flap: [[-28, -55, 1], [-40, -66], [-55, -57, 1], [-53, -47], [-45, -37, 1], [-38, -48]],
    earHinges: ["42px -36px", "-42px -36px"],
    whiskers: [[[71, 17], [79, 14], [87, 13]], [[67, 28], [76, 28], [84, 30]], [[-71, 17], [-79, 14], [-87, 13]], [[-67, 28], [-76, 28], [-84, 30]]]
  };
  // Turned towards our left. The cheek nearest us is wider and the far side is shorter.
  const TURNED = {
    head: [[4, -47], [30, -43], [50, -29], [60, -8], [63, 7], [67, 20, 1], [60, 25], [49, 37], [28, 45], [0, 48],
      [-26, 46], [-45, 39], [-56, 28], [-62, 21, 1], [-58, 8], [-56, -4], [-53, -16], [-43, -34], [-22, -45]],
    patch: [[4, -62], [-7, -36], [-10, -8], [-6, 15], [8, 25], [26, 20], [39, 2], [50, -20], [57, -62]],
    ear: [[14, -44], [25, -60], [41, -74], [51, -56], [53, -22]],
    earInside: [[24, -48], [31, -58], [39, -64], [44, -52], [44, -37]],
    folded: [[-16, -44], [-24, -57], [-35, -64], [-47, -54], [-51, -18]],
    foldedInside: [[-27, -47], [-33, -52], [-43, -50], [-46, -34]],
    flap: [[-23, -56, 1], [-34, -65], [-48, -56, 1], [-47, -46], [-41, -37, 1], [-33, -48]],
    earHinges: ["34px -38px", "-35px -38px"],
    whiskers: [[[71, 17], [79, 15], [86, 15]], [[66, 29], [75, 30], [82, 33]], [[-65, 10], [-72, 7], [-79, 6]], [[-62, 28], [-70, 28], [-77, 30]]]
  };

  // Three quick pencil strokes for a warm cheek.
  const cheek = (x, y) => [-6, 0, 6].map((dx) =>
    line([[x + dx + 1.6, y - 3], [x + dx - 1.6, y + 3]], 2, { color: "#e58a92" })).join("");
  const nose = (x, y) => flat([[x - 4.4, y - 1.6], [x, y - 2.6], [x + 4.4, y - 1.6], [x + 1.6, y + 2.6], [x - 1.6, y + 2.6]], "#c9647c");
  const eye = (x, y, width, height) => `<ellipse cx="${x}" cy="${y}" rx="${width}" ry="${height}" fill="${INK}"/>`;

  function head(view, face, id) {
    return `<clipPath id="${id}"><path d="${outline(view.head)}"/></clipPath>` +
      view.whiskers.map((points) => line(points, 1.7, { color: "#f6dfd6" })).join("") +
      group("ik-ear-folded", drawn(view.folded, CREAM) + flat(view.foldedInside, "#e8898c"), `style="transform-origin:${view.earHinges[1]}"`) +
      group("ik-ear", drawn(view.ear, APRICOT) + flat(view.earInside, "#e8898c"), `style="transform-origin:${view.earHinges[0]}"`) +
      paint(view.head, CREAM) +
      `<g clip-path="url(#${id})">` +
        flat(view.patch, APRICOT) +
        // one flat shadow on the side away from the moon
        flat([[70, -20], [54, 8], [34, 30], [0, 41], [-40, 40], [-30, 62], [40, 62], [80, 30]], SHADE, 'opacity=".13"') +
      "</g>" +
      line(view.head, 3.3, { closed: true }) +
      group("ik-ear-folded", drawn(view.flap, CREAM, 2.6), `style="transform-origin:${view.earHinges[1]}"`) +
      face;
  }

  /* ---------------------------------------------------------------- props */

  function lily(size, petalCount = 6) {
    const petal = (turn, length, width, color) => `<g transform="rotate(${turn})">` +
      drawn([[0, 0, 1], [length * 0.42, -width], [length * 0.76, -width * 0.6], [length, 2, 1], [length * 0.7, width * 0.85], [length * 0.36, width * 0.9]], color, 1.9) +
      line([[length * 0.2, 0], [length * 0.5, 0.6], [length * 0.82, 0.8]], 1.3, { color: ROSE_DARK }) +
      [[0.36, -0.42], [0.5, 0.4], [0.62, -0.3]].map(([u, v]) => `<circle cx="${round(length * u)}" cy="${round(width * v)}" r=".9" fill="${ROSE_DARK}"/>`).join("") + "</g>";
    const step = 360 / petalCount;
    const turns = Array.from({ length: petalCount }, (_, i) => i * step - 90);
    return turns.map((turn, i) => i % 2 ? petal(turn, size, size * 0.17, PETAL) : "").join("") +
      turns.map((turn, i) => i % 2 ? "" : petal(turn, size * 1.06, size * 0.25, PETAL_LIGHT)).join("") +
      turns.map((turn, i) => {
        const a = (turn + 24) * Math.PI / 180;
        const tip = [Math.cos(a) * size * 0.42, Math.sin(a) * size * 0.42];
        return i % 2 ? "" : line([[0, 0], [tip[0] * 0.55 + 1, tip[1] * 0.55], tip], 1.6) +
          `<circle cx="${round(tip[0])}" cy="${round(tip[1])}" r="${round(size * 0.075)}" fill="#cf7440" stroke="${INK}" stroke-width=".8"/>`;
      }).join("");
  }

  // Flat satin: a strip of colour with an ink line on both edges.
  function ribbon(points, width) {
    const traced = trace(points, false, 5);
    const edge = (sign) => traced.map((p, i) => {
      const [nx, ny] = normalAt(traced, i);
      return [p[0] + nx * sign * width / 2, p[1] + ny * sign * width / 2];
    }).filter((_, i) => i % 2 === 0);
    const [a, b] = [edge(1), edge(-1)];
    const end = middle(a[a.length - 1], b[b.length - 1]);
    const before = middle(a[a.length - 2], b[b.length - 2]);
    const notch = [end[0] + (before[0] - end[0]) * 0.7, end[1] + (before[1] - end[1]) * 0.7, 1];
    const corner = (p) => [p[0], p[1], 1];
    const strip = [...a.slice(0, -1), corner(a[a.length - 1]), notch, corner(b[b.length - 1]), ...b.slice(0, -1).reverse()];
    return paint(strip, ROSE, 1.6) + line(strip, 2.1, { closed: true });
  }

  const bow = () =>
    drawn([[0, 0, 1], [-9, -9], [-20, -9], [-21, 2], [-11, 6]], ROSE, 2.2) +
    drawn([[0, 0, 1], [9, -10], [20, -8], [20, 3], [10, 6]], ROSE, 2.2) +
    line([[-4, -1], [-10, -3], [-14, -2]], 1.5, { color: ROSE_DARK }) +
    line([[4, -1], [10, -4], [14, -3]], 1.5, { color: ROSE_DARK }) +
    drawn([[-4, -4], [4, -4], [5, 3], [0, 5], [-5, 3]], ROSE, 2);

  const stem = (points) => limb(points, 4.6, LEAF, 1.9);
  const leaf = (points) => drawn(points, LEAF, 2);
  const ground = (x, width) => `<ellipse cx="${x}" cy="214" rx="${width}" ry="7.5" fill="#050a20" opacity=".42"/>`;
  const toes = (x, y) => line([[x - 3.4, y - 3.5], [x - 3.8, y + 2.5]], 1.9) + line([[x + 3.4, y - 3.5], [x + 3.6, y + 2.5]], 1.9);
  const foot = (x, y) => drawn([[x - 15, y + 1], [x - 11, y - 8], [x, y - 11], [x + 11, y - 8], [x + 15, y + 1], [x + 9, y + 6], [x - 9, y + 6]], CREAM) + toes(x, y);

  /* ---------------------------------------------------------------- poses */

  // "Will you forgive me?" Eyes on its paws, fidgeting. No tears, no pleading.
  function choice(id) {
    const body = [[88, 134], [80, 156], [73, 184], [77, 205], [96, 213], [120, 214], [146, 213], [164, 204], [167, 183], [159, 156], [150, 134]];
    const lowered = (x) => group("ik-eye", eye(x, 16, 6.2, 7.6), `style="transform-origin:${x}px 17px"`);
    const face =
      group("ik-gaze", lowered(-27) + lowered(28)) +
      group("ik-brows", line([[-39, 1], [-32, -5], [-23, -8]], 2.8) + line([[40, 1], [33, -5], [24, -8]], 2.8)) +
      cheek(-45, 28) + cheek(46, 28) + nose(1, 23) +
      line([[-4.5, 33], [-1, 31], [3, 31.4], [6.5, 33]], 2.4);
    return ground(122, 62) +
      group("ik-breathe",
        group("ik-tail", limb([[156, 202], [180, 201], [192, 188], [186, 175, 1], [201, 163]], 15), 'style="transform-origin:160px 202px"') +
        drawn(body, CREAM) +
        flat([[150, 148], [150, 184], [128, 207], [92, 209], [120, 214], [146, 213], [164, 204], [167, 183], [159, 156]], SHADE, 'opacity=".13"') +
        foot(91, 208) + foot(150, 208) +
        group("ik-ribbon-end", ribbon([[136, 172], [146, 182], [139, 193], [150, 203], [166, 216]], 9), 'style="transform-origin:126px 170px"') +
        group("ik-ribbon-other", ribbon([[104, 172], [94, 182], [101, 194], [90, 205], [76, 218]], 9), 'style="transform-origin:114px 170px"') +
        ribbon([[98, 168], [112, 172], [126, 166], [142, 168]], 9) +
        group("ik-paw-left", limb([[92, 146], [91, 162], [106, 169]], 18), 'style="transform-origin:91px 148px"') +
        group("ik-paw-right", limb([[147, 146], [149, 162], [134, 169]], 18), 'style="transform-origin:148px 148px"') +
        place(119, 94, 2, group("ik-head", head(FRONT, face, id)))
      );
  }

  // Teary, grateful, holding on tight to flowers that are too big for it.
  function yes(id) {
    const body = [[82, 134], [74, 156], [68, 184], [72, 205], [92, 213], [116, 214], [142, 213], [160, 204], [163, 183], [155, 156], [146, 134]];
    const drop = (x, y, scale) => place(x, y, 0, drawn([[0, -6, 1], [3.4, 0], [2.4, 4], [0, 5], [-2.4, 4], [-3.4, 0]], TEAR, 1.7), scale);
    const face =
      line([[-37, 16], [-32, 10], [-25, 8.5], [-17, 13]], 3.7) + line([[17, 13], [25, 8.5], [32, 10], [38, 16]], 3.7) +
      line([[-37, -2], [-30, -8], [-21, -11]], 2.8) + line([[38, -2], [31, -8], [22, -11]], 2.8) +
      cheek(-43, 27) + cheek(42, 27) + nose(0, 20) +
      line([[-13, 26], [-8, 31], [-2, 28.2], [3, 31.6], [9, 30], [13, 25]], 2.6) +
      drop(-36, 21, 0.95) + drop(37, 21, 0.95) +
      group("ik-tear", drop(-37, 25, 1.2));
    return ground(118, 62) +
      group("ik-breathe",
        group("ik-tail", limb([[152, 203], [178, 203], [192, 192], [187, 178, 1], [203, 167]], 15), 'style="transform-origin:156px 203px"') +
        drawn(body, CREAM) +
        flat([[146, 148], [146, 184], [124, 207], [88, 209], [116, 214], [142, 213], [160, 204], [163, 183], [155, 156]], SHADE, 'opacity=".13"') +
        foot(86, 208) + foot(146, 208) +
        place(106, 92, -5, group("ik-head", head(FRONT, face, id))) +
        group("ik-bouquet",
          stem([[160, 152], [130, 176], [98, 196]]) + stem([[180, 158], [138, 182], [108, 204]]) + stem([[148, 156], [116, 174], [88, 188]]) +
          leaf([[160, 170, 1], [184, 176], [206, 194, 1], [178, 190]]) + leaf([[134, 164, 1], [122, 150], [106, 146, 1], [116, 162]]) +
          place(199, 158, 34, lily(28)) + place(147, 158, -20, lily(27)) + place(176, 131, 10, lily(33)),
          'style="transform-origin:120px 175px"') +
        limb([[148, 158], [149, 174], [131, 184]], 18) +
        group("ik-bow", bow(), 'transform="translate(112 189) rotate(-38) scale(.8)"') +
        group("ik-wipe", limb([[85, 148], [86, 166], [107, 175]], 18), 'style="transform-origin:86px 150px"')
      );
  }

  // "Take your time." The lily is set down; it simply keeps you company.
  function time(id) {
    const body = [[110, 132], [103, 146], [104, 170], [106, 198], [114, 212], [140, 214], [168, 213], [185, 203], [187, 182], [178, 156], [162, 132]];
    const open = (x, width) => group("ik-eye", eye(x, 12, width, 7.6), `style="transform-origin:${x}px 13px"`);
    const face =
      open(-37, 5) + open(8, 6.2) +
      line([[-45, -5], [-40, -8], [-33, -9]], 2.4) + line([[1, -9], [9, -10], [17, -7]], 2.4) +
      cheek(-46, 26) + cheek(26, 27) + nose(-18, 20) +
      line([[-27, 26.5], [-22, 30], [-15, 30.4], [-9, 26.6]], 2.4);
    return ground(132, 66) +
      group("ik-lily-down",
        stem([[46, 200], [70, 209], [100, 214]]) + leaf([[64, 207, 1], [76, 196], [94, 196, 1], [82, 206]]) +
        place(38, 195, -28, lily(27)) + place(76, 210, 12, bow(), 0.78),
        'style="transform-origin:90px 212px"') +
      group("ik-breathe",
        group("ik-tail", limb([[176, 204], [198, 204], [211, 193], [205, 180, 1], [219, 169]], 15), 'style="transform-origin:180px 204px"') +
        drawn(body, CREAM) +
        flat([[172, 146], [174, 182], [160, 206], [124, 209], [140, 214], [168, 213], [185, 203], [187, 182], [178, 156]], SHADE, 'opacity=".13"') +
        line([[146, 206], [143, 190], [153, 176], [168, 173]], 2.7) +
        limb([[131, 162], [131, 186], [127, 206]], 20) + foot(155, 208) +
        limb([[114, 146], [112, 180], [106, 206]], 20) + toes(104, 210) + toes(126, 210) +
        place(136, 93, 0, group("ik-head", head(TURNED, face, id)))
      );
  }

  const POSES = { choice, yes, time };

  window.inkKitten = function inkKitten(pose) {
    const name = Object.hasOwn(POSES, pose) ? pose : "choice";
    drawings += 1;
    strokes = 0;
    return `<svg class="ink-kitten ink-kitten-${name}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" aria-hidden="true" focusable="false">` +
      POSES[name](`ik-head-${drawings}`) + "</svg>";
  };
})();
