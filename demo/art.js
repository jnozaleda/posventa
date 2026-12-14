const art = `<svg class="art" viewBox="0 0 420 215" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
<defs><pattern id="slats" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M1 0v4" stroke="#984726" stroke-width=".65"/></pattern>
<g id="tower" stroke="#633722" stroke-width=".85"><g transform="skewY(-13)">
<path fill="#fffdf5" d="M0 0h130v200H0z"/>
${[0, 32, 64, 96, 128, 160].map((y) => `<g transform="translate(0 ${y})"><path fill="#f3a570" d="M0 0h130v6H0z"/><path d="M10 31V6h32v25m-17 0V6m28 25V6h27v25m-13 0V6m25 25V6h28v25m-14 0V6" fill="#fff4de"/><path d="M-5 19h135v11H-5z" fill="url(#slats)"/><path d="M-5 30h135v4H-5z" fill="#fff1df"/></g>`).join("")}</g>
<g transform="translate(130 -30) skewY(24)"><path fill="#f5ad79" d="M0 0h68v210H0z"/>${[0, 32, 64, 96, 128, 160].map((y) => `<path fill="url(#slats)" d="M0 ${y}h68v4H0z m12 6h13v23H12z m28 0h13v23H40z"/>`).join("")}</g></g></defs>
<circle fill="#ff7842" cx="258" cy="106" r="95"/>
<g fill="none" stroke="#ab5732"><path d="M53 67q8-2 12 4 4-8 12-9m5-15q5-1 9 3 2-6 9-7"/></g>
<use href="#tower" transform="translate(290 118) scale(.8)"/><use href="#tower" transform="translate(135 67)"/><use href="#tower" transform="translate(40 145) scale(.64)"/>
${[18, 38, 119, 328, 355, 397].map((x, i) => `<g transform="translate(${x} 218) scale(${0.55 + (i % 3) * 0.22})" stroke="#633722"><path d="M0-12C-31-10-10-95 0-97S29-9 0-12" fill="#ffb57d"/><path d="M0 0v-82m0 42 10-18M0-31l-11-18" fill="none"/></g>`).join("")}</svg>`;
