/*
 * The two cats on the rooftop rail, seen from behind. Needs no stylesheet.
 *
 *   box.innerHTML = window.rooftopPair("sit");    // side by side, a gap between them
 *   box.innerHTML = window.rooftopPair("listen"); // sharing one pair of earphones
 *   box.innerHTML = window.rooftopPair("close");  // leaning together, tails twined
 *   box.innerHTML = window.rooftopPair("solo");   // the kitten alone, before it turns around
 *   window.rooftopPair.seek(box, 0.4);            // "listen" only: song position, 0 to 1
 *
 * Pair poses: viewBox 0 0 360 260, and the rail's top edge is y = 170. Tails hang
 * below it, so the drawing belongs in front of the rail. "solo" matches the size
 * and ground line of inkKitten("choice"), so one can replace the other.
 *
 * Can be set on any parent:
 *   --rp-light   0 to 1, firework light on their backs
 *   --rp-line    the black cat's outline
 *   .playing     the tails keep time in "listen"
 *
 * The brush is the one from kitten.js: points joined by a smooth curve (a third
 * value of 1 makes a sharp corner), and every ink line drawn three times.
 */
(function () {
  "use strict";

  const RAIL = 170;
  const INK = "#32192c";
  const CREAM = "#fff4e4";
  const APRICOT = "#f0ab78";
  const BLACK = "#1d191e";
  const BONE = "#f4efe9";
  const PINK = ["#ee8fab", "#c9617f"];
  const RED = ["#d8323c", "#961c2a"];

  // The cord: control points a third of the way apart keep the bead under the finger.
  const CORD = [[100, 84], [100 + 160 / 3, 176], [260 - 160 / 3, 176], [260, 84]];

  let drawings = 0; // keeps ids unique
  let strokes = 0; // gives every line its own wobble

  /* --------------------------------------------------------------- brush */

  const round = (n) => Math.round(n * 10) / 10;
  const xy = (p) => round(p[0]) + " " + round(p[1]);
  const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const mirror = (points) => points.map(([x, y, corner]) => [-x, y, corner]);
  const sized = (points, scale) => points.map(([x, y, corner]) => [x * scale, y * scale, corner]);

  function handles(points, i, closed) {
    const count = points.length;
    const get = (n) => closed ? points[(n + count) % count] : points[Math.min(count - 1, Math.max(0, n))];
    const [before, a, b, after] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const pull = (p, from, to, sign) => p[2] ? p : [
      p[0] + sign * (to[0] - from[0]) / 6, p[1] + sign * (to[1] - from[1]) / 6
    ];
    return [a, pull(a, before, b, 1), pull(b, a, after, -1), b];
  }

  function outline(points) {
    return "M" + xy(points[0]) + points.map((_, i) => {
      const [, c1, c2, b] = handles(points, i, true);
      return "C" + xy(c1) + " " + xy(c2) + " " + xy(b);
    }).join("") + "Z";
  }

  function trace(points, closed, perPart) {
    const result = [];
    for (let i = 0; i < points.length - (closed ? 0 : 1); i++) {
      const [a, c1, c2, b] = handles(points, i, closed);
      for (let k = 0; k < perPart; k++) {
        const t = k / perPart;
        const s = 1 - t;
        result.push([0, 1].map((n) =>
          s * s * s * a[n] + 3 * s * s * t * c1[n] + 3 * s * t * t * c2[n] + t * t * t * b[n]));
      }
    }
    if (closed) result.push(...result.slice(0, 3)); else result.push(points[points.length - 1]);
    return result;
  }

  function normalAt(points, i) {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  }

  function brush(points, width, seed, wobble) {
    const left = [];
    const right = [];
    const last = points.length - 1;
    points.forEach((p, i) => {
      const [nx, ny] = normalAt(points, i);
      const fromEnd = Math.min(1, Math.min(i, last - i) / Math.max(1, last * 0.2));
      const half = width / 2 * (0.32 + 0.68 * Math.sqrt(fromEnd)) * (1 + 0.16 * wobble * Math.sin(i * 0.55 + seed));
      const drift = wobble * (0.38 * Math.sin(i * 0.37 + seed * 2.1) + 0.2 * Math.sin(i * 0.9 + seed * 5.3));
      left.push([p[0] + nx * (drift + half), p[1] + ny * (drift + half)]);
      right.unshift([p[0] + nx * (drift - half), p[1] + ny * (drift - half)]);
    });
    const edge = left.concat(right);
    return "M" + xy(middle(edge[edge.length - 1], edge[0])) + edge.map((p, i) =>
      "Q" + xy(p) + " " + xy(middle(p, edge[(i + 1) % edge.length]))).join("") + "Z";
  }

  function line(points, color, width, closed = false, wobble = 1) {
    const traced = trace(points, closed, width < 2.5 ? 3 : 4);
    const bone = color === BONE ? " rp-bone" : "";
    strokes += 1;
    return [1, 2, 3].map((frame) =>
      `<path class="rp-ink rp-ink-${frame}${bone}" fill="${color}" d="${brush(traced, width, strokes * 1.7 + frame * 2.3, wobble)}"/>`).join("");
  }

  const flat = (points, color, extra = "") => `<path d="${outline(points)}" fill="${color}" ${extra}/>`;
  const paint = (points, color, rim = 3) =>
    flat(points, color, `stroke="${color}" stroke-width="${rim}" stroke-linejoin="round" transform="translate(.8 .6)"`);
  const drawn = (points, color, ink, width) => paint(points, color) + line(points, ink, width, true);

  // A soft limb along a spine: rounded at the far end, open where it joins the body.
  function limb(spine, width, color, ink, inkWidth) {
    const traced = trace(spine, false, 2); // few points keep long tails smooth
    const last = traced.length - 1;
    const side = (sign) => {
      const kept = [];
      traced.forEach((p, i) => {
        const [nx, ny] = normalAt(traced, i);
        const next = [p[0] + nx * sign * width / 2, p[1] + ny * sign * width / 2];
        const before = kept[kept.length - 1];
        if (!before || (next[0] - before[0]) * ny - (next[1] - before[1]) * nx > width * 0.14) kept.push(next);
      });
      return kept;
    };
    const [nx, ny] = normalAt(traced, last);
    const end = traced[last];
    const cap = [0.82, 0.45, 0, -0.45, -0.82].map((n) => [
      end[0] + nx * n * width / 2 + ny * width / 2 * Math.sqrt(1 - n * n),
      end[1] + ny * n * width / 2 - nx * width / 2 * Math.sqrt(1 - n * n)
    ]);
    const edge = [...side(1), ...cap, ...side(-1).reverse()];
    return paint(edge, color, 2) + line(edge, ink, inkWidth, false, 0.45);
  }

  const group = (name, art, attributes = "") => `<g class="${name}" ${attributes}>${art}</g>`;
  const place = (x, y, turn, art, scale = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})">${art}</g>`;

  /* ---------------------------------------------------------------- cats */
  // Drawn around the spot where they sit: [0, 0] is on the rail.

  // The kitten's own head from kitten.js, so it is the same cat from behind.
  const HEAD = [[0, -47], [25, -44], [45, -32], [58, -11], [63, 7], [67, 20, 1], [60, 24], [50, 36], [29, 45], [0, 48],
    [-29, 45], [-50, 36], [-60, 24], [-67, 20, 1], [-63, 7], [-58, -11], [-45, -32], [-25, -44]];

  const KITTEN = {
    fur: CREAM, ink: INK, ribbon: PINK, detail: "#cfa99c", weight: 3.3,
    head: HEAD,
    // From behind, the apricot side is on our left and the folded ear on our right.
    patch: mirror([[16, -62], [9, -36], [10, -8], [17, 14], [31, 24], [46, 20], [58, 6], [80, -14], [66, -60]]),
    ears: [
      { points: mirror([[20, -42], [32, -58], [50, -72], [58, -55], [57, -17]]), color: APRICOT, hinge: "-42px -36px", name: "rp-ear" },
      { points: [[19, -42], [27, -55], [39, -62], [53, -55], [57, -17]], color: CREAM, hinge: "42px -36px", name: "rp-ear-folded" }
    ],
    body: [[-26, -66], [-34, -46], [-41, -24], [-40, -5], [-26, 3], [0, 4], [26, 3], [40, -5], [41, -24], [34, -46], [26, -66]],
    haunches: [[-15, 0], [-24, -10], [-24, -25]]
  };

  const BLACK_CAT = {
    fur: BLACK, ink: BONE, ribbon: RED, detail: "#8d8488", weight: 2.7,
    head: sized([[0, -46], [24, -43], [43, -32], [56, -12], [61, 6], [66, 19, 1], [58, 24], [47, 35], [27, 43], [0, 46],
      [-27, 43], [-47, 35], [-58, 24], [-66, 19, 1], [-61, 6], [-56, -12], [-43, -32], [-24, -43]], 1),
    patch: null,
    ears: [
      { points: [[-14, -44], [-26, -64], [-45, -84, 1], [-55, -60], [-57, -18]], color: BLACK, hinge: "-38px -38px", name: "rp-ear" },
      { points: [[14, -44], [26, -64], [45, -84, 1], [55, -60], [57, -18]], color: BLACK, hinge: "38px -38px", name: "rp-ear-other" }
    ],
    body: [[-20, -76], [-27, -54], [-36, -27], [-37, -5], [-24, 3], [0, 4], [24, 3], [37, -5], [36, -27], [27, -54], [20, -76]],
    haunches: [[-13, 0], [-21, -11], [-21, -27]]
  };

  // Firework light: a pink edge that is strongest at the top.
  const glow = (points, id, width) =>
    `<clipPath id="${id}-shape"><path d="${outline(points)}"/></clipPath>` +
    `<path class="rp-light" clip-path="url(#${id}-shape)" d="${outline(points)}" fill="none" stroke="url(#${id})" stroke-width="${width}"/>`;
  const light = (id, top, bottom) =>
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${bottom}">` +
    `<stop stop-color="#ff7fb6"/><stop offset=".45" stop-color="#ff7fb6" stop-opacity=".75"/><stop offset="1" stop-color="#ff7fb6" stop-opacity="0"/></linearGradient>`;

  function head(cat, id, weight) {
    const clip = `${id}-head`;
    return light(clip, -80, 46) +
      cat.ears.map((ear, i) => group(ear.name,
        drawn(ear.points, ear.color, cat.ink, weight) + glow(ear.points, `${id}-ear${i}`, 9).replace(`url(#${id}-ear${i})`, `url(#${clip})`),
        `style="transform-origin:${ear.hinge}"`)).join("") +
      paint(cat.head, cat.fur) +
      (cat.patch ? `<g clip-path="url(#${clip}-shape)">${flat(cat.patch, APRICOT)}</g>` : "") +
      glow(cat.head, clip, 12) +
      line(cat.head, cat.ink, weight, true) +
      // three short strokes of fur at the crown
      line([[-7, -31], [-6, -24]], cat.detail, 2) + line([[0, -33], [0, -24]], cat.detail, 2) + line([[7, -31], [6, -24]], cat.detail, 2);
  }

  // The ribbon, tied at the back of the neck.
  function bow([color, dark], ink) {
    const loop = (side) => drawn([[0, 0, 1], [side * 9, -10], [side * 21, -10], [side * 22, 2], [side * 11, 6]], color, ink, 2.1) +
      line([[side * 5, -1], [side * 10, -4], [side * 15, -3]], dark, 1.5);
    const end = (side) => drawn([[side * 1, 2, 1], [side * 7, 12], [side * 9, 25, 1], [side * 13, 20, 1], [side * 18, 23, 1], [side * 13, 10], [side * 5, 1, 1]], color, ink, 1.9);
    return end(-1) + end(1) + loop(-1) + loop(1) + drawn([[-4, -4], [4, -4], [5, 3], [0, 5], [-5, 3]], color, ink, 1.9);
  }

  function cat(kind, id, { x, lean = 0, scale, headY, tail = "", name }) {
    const weight = kind.weight;
    return place(x, RAIL, 0, group(`rp-cat ${name}`,
      light(`${id}-body`, -76, -6) +
      drawn(kind.body, kind.fur, kind.ink, weight) +
      glow(kind.body, `${id}-body`, 9) +
      line(kind.haunches, kind.detail, 2.2) + line(mirror(kind.haunches), kind.detail, 2.2) +
      tail +
      place(0, headY, lean, group("rp-head", head(kind, id, weight / scale)), scale) +
      place(0, headY + 45 * scale + 1, lean / 2, bow(kind.ribbon, kind === KITTEN ? INK : BLACK), 0.72)));
  }

  const tailOf = (kind, spine, width, name) => group(`rp-tail ${name}`,
    limb(spine, width, kind.fur, kind.ink, kind.weight), `style="transform-origin:${spine[0][0]}px ${spine[0][1]}px"`);
  const kittenTail = () => tailOf(KITTEN, [[2, -10], [6, 12], [3, 38], [15, 50, 1], [12, 68]], 13, "rp-tail-kitten");
  const blackTail = () => tailOf(BLACK_CAT, [[-2, -10], [-5, 18], [0, 46], [-7, 70], [-25, 72], [-30, 58]], 10.5, "rp-tail-black");

  const kitten = (id, options) => cat(KITTEN, id + "k", { scale: 0.76, headY: -91, name: "rp-kitten", tail: kittenTail(), ...options });
  const black = (id, options) => cat(BLACK_CAT, id + "b", { scale: 0.65, headY: -98, name: "rp-black", tail: blackTail(), ...options });

  /* --------------------------------------------------------------- poses */

  const sit = (id) => kitten(id, { x: 96, lean: 2 }) + black(id, { x: 264, lean: -2 });

  // One earbud each. The cord between them is the song.
  function listen(id) {
    const bud = ([x, y], side) => drawn([[x - side * 4, y - 9], [x + side * 5, y - 8], [x + side * 7, y - 1], [x + side * 4, y + 3], [x + side * 3, y + 11], [x - side * 2, y + 11], [x - side * 3, y + 3], [x - side * 8, y - 2]], BONE, INK, 2);
    const path = "M" + xy(CORD[0]) + "C" + CORD.slice(1).map(xy).join(" ");
    return kitten(id, { x: 57, lean: 5 }) + black(id, { x: 299, lean: -5 }) +
      `<path class="rp-cord" d="${path}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" opacity=".55"/>` +
      `<path class="rp-cord rp-bone-line" d="${path}" fill="none" stroke="${BONE}" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>` +
      `<path class="rp-played rp-bone-line" d="M${xy(CORD[0])}" fill="none" stroke="${BONE}" stroke-width="3.6" stroke-linecap="round"/>` +
      bud(CORD[0], 1) + bud(CORD[3], -1) +
      `<circle class="rp-bead" cx="${CORD[0][0]}" cy="${CORD[0][1]}" r="7" fill="${BONE}" stroke="${INK}" stroke-width="2"/>`;
  }

  // The tails wind once around each other below the rail.
  function close(id) {
    const twine = (kind, spine, width) => limb(spine, width, kind.fur, kind.ink, kind.weight);
    const under = twine(BLACK_CAT, [[214, 160], [208, 186], [180, 203], [167, 220], [180, 237], [204, 240], [210, 226]], 10.5);
    const over = twine(KITTEN, [[142, 160], [150, 184], [178, 201], [193, 218], [180, 236], [158, 246]], 12.5);
    return black(id, { x: 220, lean: -9, tail: "" }) + kitten(id, { x: 135, lean: 9, tail: "" }) +
      group("rp-twined", under + over +
        `<clipPath id="${id}-front"><path d="M150 226H225V260H150Z"/></clipPath><g clip-path="url(#${id}-front)">${under}</g>`,
        `style="transform-origin:180px ${RAIL}px"`);
  }

  // The kitten from inkKitten("choice"), still looking away. It holds the ribbon in front.
  function solo(id) {
    const body = [[90, 134], [81, 156], [73, 183], [76, 204], [94, 213], [120, 214], [144, 213], [163, 205], [167, 184], [160, 156], [152, 134]];
    const end = (side) => place(120, 0, 0, drawn([[side * 38, 192, 1], [side * 50, 200], [side * 57, 215, 1], [side * 62, 208, 1], [side * 69, 209, 1], [side * 60, 193], [side * 42, 184, 1]], PINK[0], INK, 2.1));
    return `<ellipse cx="118" cy="214" rx="62" ry="7.5" fill="#050a20" opacity=".3"/>` + end(-1) + end(1) +
      group("rp-cat rp-kitten",
        light(id + "-body", 134, 212) + drawn(body, CREAM, INK, 3) + glow(body, id + "-body", 11) +
        line([[101, 212], [90, 200], [91, 181]], KITTEN.detail, 2.4) + line([[139, 212], [150, 200], [149, 181]], KITTEN.detail, 2.4) +
        group("rp-tail rp-tail-solo", limb([[122, 205], [94, 208], [64, 205], [47, 191], [53, 177, 1], [38, 164]], 15, CREAM, INK, 3), 'style="transform-origin:118px 205px"') +
        place(121, 94, -2, group("rp-head", head(KITTEN, id, 3.3))),
        'style="transform-origin:120px 214px"');
  }

  /* -------------------------------------------------------------- motion */

  const STYLE = `
.rooftop-pair{display:block;width:100%;height:auto;overflow:visible;pointer-events:none}
.rooftop-pair .rp-bone{fill:var(--rp-line,${BONE})}
.rooftop-pair .rp-bone-line{stroke:var(--rp-line,${BONE})}
.rooftop-pair .rp-light{opacity:var(--rp-light,0);transition:opacity .45s ease-out}
.rooftop-pair .rp-ink{animation:rp-ink .81s step-end infinite}
.rooftop-pair .rp-ink-2{visibility:hidden;animation-delay:-.54s}
.rooftop-pair .rp-ink-3{visibility:hidden;animation-delay:-.27s}
.rooftop-pair .rp-cat{transform-origin:0 0;animation:rp-breathe 3.8s ease-in-out infinite alternate}
.rooftop-pair .rp-black{animation-duration:4.6s;animation-delay:-2s}
.rooftop-pair .rp-head{transform-origin:0 44px}
.rooftop-pair .rp-tail{animation:rp-sway 4.2s ease-in-out infinite alternate}
.rooftop-pair .rp-tail-black{animation-duration:5.4s;animation-delay:-3s}
.rooftop-pair .rp-twined{animation:rp-twined 5s ease-in-out infinite alternate}
.rooftop-pair .rp-ear{animation:rp-flick 8.5s ease-in-out 3s infinite}
.rooftop-pair .rp-ear-other{animation:rp-flick 11s ease-in-out 6s infinite}
.rooftop-pair-sit .rp-kitten .rp-head{animation:rp-glance 12s ease-in-out 2.5s infinite}
.rooftop-pair-listen .rp-tail{animation:rp-beat 1.2s ease-in-out infinite alternate paused}
.rooftop-pair-listen .rp-tail-black{animation-delay:-.6s}
.playing .rooftop-pair-listen .rp-tail{animation-play-state:running}
.rooftop-pair-solo .rp-ear{animation:none;transform:rotate(-13deg)}
.rooftop-pair-solo .rp-ear-folded{transform:rotate(9deg)}
@keyframes rp-ink{0%{visibility:visible}33.33%,100%{visibility:hidden}}
@keyframes rp-breathe{to{transform:scale(1.006,1.014)}}
@keyframes rp-sway{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}
@keyframes rp-beat{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
@keyframes rp-twined{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
@keyframes rp-flick{0%,95%,100%{transform:none}96.5%{transform:rotate(-9deg)}98%{transform:rotate(4deg)}}
@keyframes rp-glance{0%,60%,86%,100%{transform:none}67%,79%{transform:translateX(5px) rotate(6deg)}}
@media (prefers-reduced-motion:reduce){.rooftop-pair *{animation:none!important;transition:none!important}}
`;

  const POSES = { sit, listen, close, solo };

  window.rooftopPair = function rooftopPair(pose) {
    const name = Object.hasOwn(POSES, pose) ? pose : "sit";
    drawings += 1;
    strokes = 0;
    return `<svg class="rooftop-pair rooftop-pair-${name}" xmlns="http://www.w3.org/2000/svg" viewBox="${name === "solo" ? "0 0 240 240" : "0 0 360 260"}" aria-hidden="true" focusable="false">` +
      `<style>${STYLE}</style>${POSES[name](`rp${drawings}`)}</svg>`;
  };

  // Moves the bead along the cord. It travels evenly from left to right.
  window.rooftopPair.seek = function seek(container, value) {
    const bead = container?.querySelector(".rp-bead");
    if (!bead) return;
    const t = Math.min(1, Math.max(0, Number(value) || 0));
    const mix = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const [a, b, c] = [mix(CORD[0], CORD[1]), mix(CORD[1], CORD[2]), mix(CORD[2], CORD[3])];
    const [d, e] = [mix(a, b), mix(b, c)];
    const at = mix(d, e);
    bead.setAttribute("cx", round(at[0]));
    bead.setAttribute("cy", round(at[1]));
    container.querySelector(".rp-played").setAttribute("d", "M" + xy(CORD[0]) + "C" + [a, d, at].map(xy).join(" "));
  };
})();
