// Maakt antwoordformulier.html (printbaar, A4) uit de rondes in index.html.
// Gebruik: node tools/maak-antwoordformulier.js
// Daarna openen in de browser en printen (A4, dubbelzijdig, marges "geen" of "standaard").
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(root, "index.html"), "utf8");

function grabArray(name) {
  const i = src.indexOf(name + "=[");
  let d = 0, j = i + name.length + 1;
  for (; j < src.length; j++) {
    if (src[j] === "[") d++;
    if (src[j] === "]" && !--d) break;
  }
  return eval(src.slice(i + name.length + 1, j + 1));
}

const R = grabArray("R");
const fonts = (src.match(/@font-face\{[^}]*\}/g) || []).join("\n");
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Kleine tekeningen
const burst = (x, y, r, c, rot = 0) => {
  let p = "";
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + rot;
    const r1 = r * 0.35, r2 = k % 2 ? r * 0.8 : r;
    p += `<line x1="${(x + Math.cos(a) * r1).toFixed(1)}" y1="${(y + Math.sin(a) * r1).toFixed(1)}" x2="${(x + Math.cos(a) * r2).toFixed(1)}" y2="${(y + Math.sin(a) * r2).toFixed(1)}"/>`;
    p += `<circle cx="${(x + Math.cos(a) * (r2 + r * 0.14)).toFixed(1)}" cy="${(y + Math.sin(a) * (r2 + r * 0.14)).toFixed(1)}" r="${(r * 0.045).toFixed(2)}" fill="${c}" stroke="none"/>`;
  }
  return `<g stroke="${c}" stroke-width="${(r * 0.06).toFixed(2)}" stroke-linecap="round">${p}</g>`;
};
// Losse vuurwerkpijltjes: [links%, boven%, grootte in mm, kleur, draaiing]
const fireworks = (list) =>
  list.map(([x, y, s, c, rot]) => `<svg class="fw" style="left:${x}%;top:${y}%;width:${s}mm;height:${s}mm" viewBox="-12 -12 24 24" aria-hidden="true">${burst(0, 0, 10, c, rot)}</svg>`).join("");

const fox = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 6 L24 22 L40 22 L56 6 L54 30 Q52 46 32 58 Q12 46 10 30 Z" fill="#ff7a2f"/><path d="M12 32 Q20 36 26 44 L32 50 L38 44 Q44 36 52 32 Q50 46 32 58 Q14 46 12 32 Z" fill="#fff"/><path d="M13 12 L22 22 L15 26 Z M51 12 L42 22 L49 26 Z" fill="#7a2e0e"/><circle cx="23" cy="32" r="3" fill="#1b2433"/><circle cx="41" cy="32" r="3" fill="#1b2433"/><path d="M29 49 Q32 52 35 49 L32 46 Z" fill="#1b2433"/></svg>`;
const crown = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 20 L20 34 L32 12 L44 34 L58 20 L52 50 L12 50 Z" fill="#4cc3ff" stroke="#1b6f99" stroke-width="2.5" stroke-linejoin="round"/><rect x="12" y="50" width="40" height="7" rx="2" fill="#1b6f99"/><circle cx="6" cy="20" r="4" fill="#ffd23f"/><circle cx="32" cy="12" r="4" fill="#ffd23f"/><circle cx="58" cy="20" r="4" fill="#ffd23f"/><circle cx="32" cy="38" r="4" fill="#ff7a2f"/></svg>`;
const note = `<svg class="ic" viewBox="0 0 24 24" aria-label="muziekvraag"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="3" fill="currentColor"/><circle cx="17.5" cy="16" r="3" fill="currentColor"/></svg>`;

const ACC = ["#ff7a2f", "#2aa8e6", "#e0a800", "#ff6fae", "#7a5cff", "#22b07d", "#ff7a2f", "#2aa8e6"];

function round(r, k) {
  const c = ACC[k % ACC.length];
  const rows = r.qs
    .map((q, n) => {
      const mc = q.o ? `<span class="mc">${"ABCD".split("").map((l) => `<i>${l}</i>`).join("")}</span>` : "";
      return `<li><b class="nr">${n + 1}</b>${q.m ? note : ""}<span class="line"></span>${mc}</li>`;
    })
    .join("");
  return `<section class="rnd" style="--c:${c}">
  <header><span class="badge">${k + 1}</span><div><h2>${esc(r.n)}</h2><p>${esc(r.i)}</p></div><span class="pt">punten<i></i></span></header>
  <ol>${rows}</ol>
</section>`;
}

const head = `<header class="top">
  ${fireworks([[2, 4, 19, "#ff7a2f", 0], [86, 2, 17, "#2aa8e6", 0.3], [17, 44, 8, "#ff6fae", 0.2], [76, 40, 9, "#e0a800", 0.1]])}
  <div class="logo">${fox}<div class="tt"><small>31 december 2026 · Vos &amp; Prins</small><h1>De grote <span>oudejaarsquiz</span></h1><small class="sub">Antwoordformulier</small></div>${crown}</div>
  <div class="team"><span>Teamnaam</span><span class="line"></span><span>Spelers</span><span class="line wide"></span></div>
</header>`;

const tips = `<p class="tip">${note} = muziekvraag &nbsp;·&nbsp; <span class="mc mini"><i>A</i></span> = meerkeuze: omcirkel je antwoord &nbsp;·&nbsp; Geen telefoons! De quizmaster ziet alles. Ook jou, Danny.</p>`;

const finale = `<section class="fin">
  <div class="box gold"><h3>De finalevraag</h3><p>Eén getal. Wie er het dichtst bij zit, krijgt 5 bonuspunten.</p><div class="num"></div></div>
  <div class="box"><h3>Tiebreaker</h3><p>Alleen bij gelijkspel. Ook weer één getal.</p><div class="num"></div></div>
  <div class="box tot"><h3>Totaal</h3><p>Door de quizmaster</p><div class="num"></div></div>
</section>`;

const frame = (() => {
  const cols = ["#ff7a2f", "#2aa8e6", "#e0a800"], t = 1.2, o = 5, W = 210, H = 297, seg = 12;
  let r = "";
  const run = (len, f) => { for (let a = 0, k = 0; a < len; a += seg, k++) r += f(a, Math.min(seg, len - a), cols[k % 3]); };
  run(W - 2 * o, (a, l, c) => `<rect x="${o + a}" y="${o}" width="${l}" height="${t}" fill="${c}"/><rect x="${o + a}" y="${H - o - t}" width="${l}" height="${t}" fill="${c}"/>`);
  run(H - 2 * o, (a, l, c) => `<rect x="${o}" y="${o + a}" width="${t}" height="${l}" fill="${c}"/><rect x="${W - o - t}" y="${o + a}" width="${t}" height="${l}" fill="${c}"/>`);
  return `<svg class="frame" viewBox="0 0 ${W} ${H}" aria-hidden="true">${r}</svg>`;
})();

const page = (inner, foot) => `<div class="page">${frame}${inner}<footer>${foot}</footer></div>`;

const sheet =
  page(`${head}<div class="grid">${R.slice(0, 4).map(round).join("")}</div>${tips}`, "Blad 1 van 2 · draai om voor ronde 5 tot en met 8") +
  page(`<div class="top2"><span>Teamnaam</span><span class="line"></span><span class="fws">${fireworks([[10, 0, 9, "#ff7a2f", 0.2], [55, -20, 11, "#2aa8e6", 0]])}</span></div><div class="grid">${R.slice(4, 8).map((r, k) => round(r, k + 4)).join("")}</div>${finale}`, "Blad 2 van 2 · gelukkig nieuwjaar!");

const html = `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Antwoordformulier · De grote oudejaarsquiz</title>
<style>
${fonts}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
:root{--ink:#1b2433;--dim:#5d6878;--rule:#b9c1cc}
html{background:#d9dde3}
body{font-family:Nunito,sans-serif;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.bar{max-width:210mm;margin:8mm auto 0;display:flex;gap:12px;align-items:center;font:600 15px Nunito,sans-serif}
.bar button{font:700 15px Fredoka,sans-serif;padding:8px 18px;border-radius:99px;border:0;background:#ff7a2f;color:#fff;cursor:pointer}
.bar input{width:56px;font:inherit;padding:4px}
.page{width:210mm;height:297mm;margin:8mm auto;background:#fff;padding:11mm 12mm 9mm;position:relative;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 2px 12px #0002}
.frame{position:absolute;left:0;top:0;width:210mm;height:297mm;pointer-events:none}
h1,h2,h3,.badge,.nr,.tt small,.team span,.top2 span{font-family:Fredoka,sans-serif}
.fw{position:absolute;pointer-events:none}
.fws{position:relative;height:8mm}
.top{position:relative;padding:2mm 4mm 3mm}
.logo{position:relative;display:flex;align-items:center;justify-content:center;gap:5mm}
.logo svg{width:17mm;height:17mm}
.tt{text-align:center}
.tt small{display:block;font-weight:500;font-size:10.5pt;color:var(--dim);letter-spacing:.04em}
.tt small.sub{color:#ff7a2f;font-weight:700;text-transform:uppercase;letter-spacing:.25em;font-size:9.5pt}
h1{font-weight:700;font-size:27pt;line-height:1.05;letter-spacing:-.01em;color:#e8601a}
h1 span{color:#2aa8e6}
.team,.top2{position:relative;display:grid;grid-template-columns:auto 1fr auto 1.4fr;gap:3mm;align-items:end;margin-top:4mm;font-weight:500;font-size:12pt}
.top2{grid-template-columns:auto 1fr 26mm;margin:1mm 4mm 3mm}
.line{border-bottom:.35mm solid var(--ink);height:8mm}
.grid{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:4mm 5mm;flex:1;margin-top:1mm}
.rnd{display:flex;flex-direction:column;border:.4mm solid var(--c);border-radius:4mm;padding:2.5mm 3.5mm 1mm;position:relative;break-inside:avoid}
.rnd header{display:flex;align-items:center;gap:2.5mm;margin-bottom:1mm}
.badge{flex:none;width:9mm;height:9mm;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;font-weight:700;font-size:14pt}
.rnd h2{font-weight:700;font-size:13pt;line-height:1.1;color:var(--c)}
.rnd header p{font-size:7.6pt;color:var(--dim);line-height:1.2}
.rnd header div{flex:1}
.pt{flex:none;display:flex;flex-direction:column;align-items:center;font-size:6.5pt;color:var(--dim);text-transform:uppercase;letter-spacing:.06em}
.pt i{display:block;width:10mm;height:8mm;border:.35mm solid var(--c);border-radius:2mm;margin-top:.5mm}
ol{list-style:none;flex:1;display:flex;flex-direction:column}
li{display:flex;align-items:flex-end;gap:1.5mm;flex:1;min-height:9.5mm}
li .line{flex:1;height:auto;border-bottom:.25mm solid var(--rule);margin-bottom:1.3mm}
.nr{flex:none;width:5.5mm;font-weight:700;font-size:11pt;color:var(--c);margin-bottom:.6mm}
.ic{flex:none;width:4mm;height:4mm;color:var(--c);margin-bottom:1.4mm}
.mc{display:flex;gap:1mm;margin-bottom:.6mm}
.mc i{font:700 8pt Fredoka,sans-serif;width:5.4mm;height:5.4mm;border:.3mm solid var(--rule);border-radius:50%;display:grid;place-items:center;font-style:normal;color:var(--dim)}
.mc.mini{display:inline-flex;vertical-align:middle}.mc.mini i{width:4.4mm;height:4.4mm;font-size:7pt}
.tip{font-size:8.5pt;color:var(--dim);text-align:center;margin-top:3mm}
.tip .ic{display:inline-block;vertical-align:-1mm;color:#ff7a2f;margin:0}
.fin{position:relative;display:grid;grid-template-columns:1.25fr 1fr .7fr;gap:4mm;margin:4mm 0 1mm;padding:0 1mm}
.box{position:relative;border:.4mm dashed var(--ink);border-radius:4mm;padding:3mm 3.5mm;background:#fff}
.box.gold{border:.6mm solid #e0a800;background:#fff8dc}
.box h3{font-weight:700;font-size:12.5pt}
.box.gold h3{color:#b88400}
.box p{font-size:7.6pt;color:var(--dim);line-height:1.25;min-height:2.2em}
.num{height:11mm;border-bottom:.35mm solid var(--ink)}
.tot{border-style:solid;border-color:#2aa8e6}.tot h3{color:#2aa8e6}
footer{text-align:center;font:500 8pt Fredoka,sans-serif;color:var(--dim);letter-spacing:.05em;margin-top:auto;padding-top:2mm}
@media print{html{background:none}.bar{display:none}.page{margin:0;box-shadow:none;break-after:page}}
</style></head><body>
<div class="bar"><span>Aantal teams:</span><input id="n" type="number" min="1" max="10" value="4"><button onclick="window.print()">Printen</button><span style="color:#5d6878">A4, dubbelzijdig (lange kant), schaal 100%</span></div>
<div id="sheets">${sheet}</div>
<script>
const one=document.getElementById("sheets").innerHTML,n=document.getElementById("n");
const draw=()=>{document.getElementById("sheets").innerHTML=one.repeat(Math.max(1,Math.min(10,+n.value||1)))};
n.addEventListener("input",draw);draw();
</script>
</body></html>
`;

fs.writeFileSync(path.join(root, "antwoordformulier.html"), html);
console.log("antwoordformulier.html geschreven:", R.length, "rondes,", R.reduce((s, r) => s + r.qs.length, 0), "vragen");
