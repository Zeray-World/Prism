// Decorative procedural ridges. This illustration never uses scan data.
function drawPrint() {
  let ridges = '',
    ticks = '';
  for (let n = 0; n < 20; n++) {
    const r = 4 + 3.85 * n,
      top = -(r * 1.06 + 12),
      base = 80;
    const points = [];
    for (let i = 0; i <= 170; i++) {
      const angle = -Math.PI + (2 * Math.PI * i) / 170;
      const c = Math.cos(angle),
        s = Math.sin(angle);
      let y = c > 0 ? top * c - 8 * (1 - c) : -c * (base + 12) - 8;
      let x = r * s;
      if (c < 0) x = r * Math.sign(s) * (1 - 0.16 * c * c);
      const q = Math.max(0, (y + 12) / 90);
      x +=
        -17 * q * q +
        9 * Math.sin(y / 27 + n * 0.013) +
        0.95 * Math.sin(4 * angle + n * 0.28) +
        0.46 * Math.sin(8 * angle + n * 0.42);
      y += 1.25 * Math.sin(6 * angle + n * 0.1) + 0.85 * Math.cos(5 * angle + n * 0.2);
      if (c < 0) y -= c * c * (Math.max(0, Math.abs(x) - 27) ** 2 / 80 + 4 * Math.cos(x / 18));
      points.push([x.toFixed(1), y.toFixed(1)]);
    }
    const start = n < 9 ? Math.max(0, 22 - n * 2) : 2;
    const a = [
      start,
      ...(n % 3 === 0 ? [40 + ((n * 7) % 68)] : []),
      ...(n % 4 === 1 ? [83 + ((n * 11) % 50)] : []),
      170 - Math.max(0, 21 - n * 2),
    ];
    for (let j = 1; j < a.length; j++) {
      const path = points.slice(a[j - 1] + (j > 1 ? 3 : 0), a[j]);
      if (path.length > 1) ridges += '<path d="M' + path.join('L') + '"/>';
    }
  }
  for (let i = 0; i < 100; i++) {
    const x = (i * 67) % 312,
      y = (i * 39 + i * i * 3) % 220;
    ticks += `<circle cx="${x}" cy="${y}" r="${i % 7 === 0 ? 1.25 : 0.65}" opacity="${0.08 + (i % 11) / 24}" />`;
  }
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]
    .map(([x, y]) => `<path transform="scale(${x} ${y})" d="M81 83h12q4 0 4-4V67" />`)
    .join('');
  return `<svg viewBox="0 0 326 226" fill="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="ridge" x1="0" y1=".15" x2=".6" y2="1"><stop stop-color="#7555dd"/><stop offset=".28" stop-color="#ae8aff"/><stop offset=".55" stop-color="#c0acff"/><stop offset=".78" stop-color="#7951ed"/><stop offset="1" stop-color="#49368c"/></linearGradient>
  <linearGradient id="ray" gradientUnits="userSpaceOnUse" x1="-136" x2="136" y1="0" y2="0"><stop stop-color="#9161ff" stop-opacity="0"/><stop offset=".23" stop-color="#9a77ff"/><stop offset=".52" stop-color="#f6ebff"/><stop offset=".78" stop-color="#a880ff"/><stop offset="1" stop-color="#8261ff" stop-opacity="0"/></linearGradient>
  <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ad89ff" stop-opacity="0"/><stop offset="1" stop-color="#b096ff" stop-opacity=".14"/></linearGradient>
  <clipPath id="thumb"><ellipse cx="0" cy="-4" rx="78" ry="94"/></clipPath>
 </defs>
 <g fill="#a388ff">${ticks}</g>
 <g transform="translate(163 113)">
 <g stroke="#b292ff" stroke-width="1.5" opacity=".75">${corners}</g>
 <g transform="rotate(24) scale(.94 .94) translate(0 6)" clip-path="url(#thumb)">
 <g stroke="url(#ridge)" stroke-width="2.08" stroke-linecap="round" stroke-linejoin="round">${ridges}</g></g>
 <g class="beam"><rect x="-96" width="192" y="-29" height="47" fill="url(#beam)"/>
 <path d="M-136 18l272 .01" stroke="url(#ray)" stroke-width="6" style="filter:blur(5px)"/>
 <path d="M-136 18l272 .01" stroke="url(#ray)" stroke-width="1.65"/></g></g>
 </svg>`;
}
