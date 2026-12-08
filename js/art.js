// Fine gold line drawings. Each stroke has pathLength=1 so it can draw itself in.
(() => {
  const P = (d, extra = "") => `<path pathLength="1" d="${d}" ${extra}/>`;
  const C = (cx, cy, r) => `<circle pathLength="1" cx="${cx}" cy="${cy}" r="${r}"/>`;
  const svg = (box, body) => `<svg viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const f = (n) => n.toFixed(1);

  const bud = (x, y, r, turn) => {
    let s = "";
    for (let k = 0; k < 5; k++) {
      s += `<path pathLength="1" transform="rotate(${turn + k * 72} ${f(x)} ${f(y)})" d="M${f(x)} ${f(y)}q${f(-r * .62)} ${f(-r * .55)} 0 ${f(-r)}q${f(r * .62)} ${f(r * .45)} 0 ${f(r)}"/>`;
    }
    return s;
  };
  const leaf = (x, y, len, turn) =>
    `<g transform="translate(${x} ${y}) rotate(${turn})">${P(`M0 0Q${len * .5} ${-len * .38} ${len} 0Q${len * .5} ${len * .38} 0 0M0 0H${len * .82}`)}</g>`;

  // nilavilakku
  const lamp = () => svg("0 0 100 160",
    P("M50 6c-5 8-8 13-3 18h6c5-5 2-10-3-18ZM46 24l-2 8h12l-2-8") +
    P("M14 40h72c-4 10-18 17-36 17S18 50 14 40ZM12 40h76") +
    P("M45 57l-2 14 5 5-5 7 3 42-8 14h24l-8-14 3-42-5-7 5-5-2-14") +
    P("M18 152c3-11 16-17 32-17s29 6 32 17ZM12 155h76") +
    [18, 34, 66, 82].map((x) => P(`M${x} 38c-5-5-3-9 0-15 3 6 5 10 0 15Z`)).join(""));

  // lamp between two jasmine sprigs
  const crest = () => svg("0 0 360 130",
    `<g transform="translate(148 8) scale(.68)">${lamp().replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>` +
    [1, -1].map((s) => {
      const X = (x) => 180 + s * x;
      return P(`M${X(44)} 105C${X(80)} 118 ${X(112)} 92 ${X(168)} 100`) +
        [[62, 100, 9], [96, 90, 11], [134, 106, 8], [168, 100, 6]].map(([x, y, r], i) => bud(X(x), y, r, i * 23)).join("") +
        leaf(X(80), 108, 22, s > 0 ? 38 : 142) + leaf(X(118), 98, 24, s > 0 ? -42 : 222);
    }).join(""));

  // hanging jasmine strand
  const strand = () => {
    let s = P("M20 0C32 70 8 130 22 205S14 300 20 330");
    for (let i = 0; i < 13; i++) s += bud(20 + Math.sin(i * 1.15) * 8, 14 + i * 24, i % 3 === 0 ? 11 : 7, i * 31);
    return svg("0 0 40 345", s);
  };

  // concentric petals, a nod to the pookalam
  const rosette = () => {
    let s = [150, 144, 92, 40].map((r) => C(160, 160, r)).join("");
    for (let k = 0; k < 24; k++) s += `<g transform="rotate(${k * 15} 160 160)">${P("M160 68q-16-26 0-52q16 26 0 52")}</g>`;
    for (let k = 0; k < 12; k++) s += `<g transform="rotate(${k * 30} 160 160)">${P("M160 120q-14-14 0-52q14 38 0 52")}</g>`;
    return svg("0 0 320 320", s);
  };

  const palm = (x, base, h, lean) => {
    const tx = x + lean, ty = base - h;
    let s = P(`M${x} ${base}Q${x + lean * .1} ${base - h * .6} ${tx} ${ty}M${x + 6} ${base}Q${x + 5 + lean * .2} ${base - h * .6} ${tx + 3} ${ty}`);
    [[-62, 8], [-48, -30], [-10, -46], [34, -38], [60, -6], [40, 26], [-38, 30]].forEach(([dx, dy]) => {
      const cx = tx + dx * .55, cy = ty + dy - 20;
      s += P(`M${tx} ${ty}Q${f(cx)} ${f(cy)} ${tx + dx} ${ty + dy}`);
      for (let t = .25; t < .95; t += .14) {
        const px = (1 - t) ** 2 * tx + 2 * t * (1 - t) * cx + t * t * (tx + dx);
        const py = (1 - t) ** 2 * ty + 2 * t * (1 - t) * cy + t * t * (ty + dy);
        s += P(`M${f(px)} ${f(py)}l${f(dx * .07)} ${f(13 * (1 - t * .4))}`);
      }
    });
    return s;
  };

  // backwater with a kettuvallam
  const shore = () => svg("0 0 800 230",
    C(400, 92, 38) + P("M0 168H800") + palm(70, 168, 118, 22) + palm(138, 168, 82, -10) + palm(712, 168, 104, -26) +
    P("M286 176q112 34 236 0l22-22q-6 40-48 46H332q-34-4-46-24Z") +
    P("M326 184q6-52 78-54t82 54M344 184q8-38 60-39t62 39M376 183v-22h20v22M418 183v-22h20v22") +
    P("M150 196h96M560 192h120M250 214h140M452 218h100M60 210h50M700 214h56"));

  const corner = () => svg("0 0 90 90",
    P("M2 88V2H88") + P("M9 70V9H70") + P("M9 46C34 46 46 34 46 9") + bud(23, 23, 11, 10) + leaf(33, 33, 18, 45));

  const art = { lamp, crest, strand, rosette, shore, corner };
  window.drawArt = () => document.querySelectorAll("[data-art]").forEach((n) => {
    n.classList.add("art");
    n.setAttribute("aria-hidden", "true");
    n.innerHTML = art[n.dataset.art]();
  });
  window.drawArt();
})();
