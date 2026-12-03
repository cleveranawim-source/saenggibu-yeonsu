// 시안 A 「분필 시간표」 — 화면 전체가 칠판 한 장. 10회차를 분필로 그은 시간표 칸에 적는다.
import { esc, rich } from "../../tools/lib/html.mjs";
import { RESET, TOKENS, arrowIcon, boardBg, fontFaces, gifTag, neighbors, playIcon, videoTag } from "../parts.mjs";

const css = ({ fontBase }) => `${fontFaces(fontBase)}
:root{${TOKENS} --frame:16px; --gut:clamp(20px,3.4vw,56px)}
${RESET}
html{background:var(--board)}
body{min-height:100vh;color:var(--chalk);background:${boardBg("var(--board)")} fixed;padding:calc(var(--frame) + clamp(22px,3vw,44px)) calc(var(--frame) + var(--gut)) calc(var(--frame) + 26px)}
/* 나무틀: 화면 가장자리에 붙어 있어, 창 전체가 칠판으로 보인다 */
.frame{position:fixed;inset:0;border:var(--frame) solid var(--wood);box-shadow:inset 0 0 0 3px var(--wood-deep),inset 0 0 60px rgba(0,0,0,.35);pointer-events:none;z-index:50}
.wrap{max-width:1500px;margin:0 auto}
a:focus-visible{outline:3px solid var(--yellow);outline-offset:3px;border-radius:4px}
.chip{display:inline-block;white-space:nowrap;background:var(--yellow);color:var(--on-yellow);font-weight:700;line-height:1;padding:.42em .6em;border-radius:6px}
.who{display:inline-flex;align-items:stretch;border:2px solid var(--chalk);border-radius:5px;font-size:14px;line-height:1;font-weight:700;white-space:nowrap}
.who>span{background:var(--chalk);color:var(--on-yellow);padding:6px 8px}
.who b{font-weight:700;padding:6px 9px}
.soon{display:inline-block;border:2px dashed var(--chalk-line);color:var(--chalk-soft);border-radius:6px;padding:7px 11px;font-size:14px;line-height:1}

/* ── 첫 화면 ── */
.hd{display:flex;align-items:flex-end;justify-content:space-between;gap:28px;margin-bottom:clamp(20px,2.6vw,34px)}
.hd-year{font-size:clamp(16px,1.5vw,21px);color:var(--chalk-soft);margin-bottom:10px}
.hd h1{font-size:clamp(34px,4.6vw,66px);font-weight:700;line-height:1.08;letter-spacing:-.015em;display:flex;align-items:center;flex-wrap:wrap;gap:.3em .4em}
.hd h1 .chip{font-size:.42em;letter-spacing:0}
.hd-notice{max-width:34em;font-size:clamp(14px,1.05vw,16px);line-height:1.6;color:var(--chalk-soft);border-left:3px solid var(--yellow);padding:2px 0 2px 14px;text-wrap:balance}
.cap{font-size:15px;color:var(--chalk-soft);margin-bottom:10px}

.table{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:2px solid var(--chalk);border-left:2px solid var(--chalk)}
.table>li{border-right:2px solid var(--chalk);border-bottom:2px solid var(--chalk);display:flex;min-width:0}
.cell{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;padding:18px 20px 26px;transition:background-color .16s}
.cell-top{align-self:stretch;display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.no{display:inline-flex;align-items:center;justify-content:center;min-width:1.22em;height:1.22em;padding:0 .14em;margin:-2px 0 0 -6px;font-size:clamp(46px,4.4vw,64px);font-weight:700;line-height:1;white-space:nowrap;overflow-wrap:normal;color:var(--yellow);border-radius:6px;transition:background-color .16s,color .16s}
.state{display:inline-flex;align-items:center;min-height:36px;color:var(--chalk)}
.state .ico-play{width:36px;height:36px;transition:color .16s}
.cell h2{font-size:clamp(19px,1.55vw,23px);font-weight:700;line-height:1.32;letter-spacing:-.01em;margin-top:14px;text-wrap:balance}
.cell .who{margin-top:12px;font-size:13.5px}
.cell .line{font-size:clamp(14.5px,1.08vw,16px);line-height:1.62;color:var(--chalk-soft);margin-top:14px;text-wrap:pretty}
.cell .line br{display:none}
.cell .line strong{color:var(--yellow)}
.cell:hover,.cell:focus-visible{background:var(--board-lift)}
.cell:hover .no,.cell:focus-visible .no{background:var(--yellow);color:var(--on-yellow)}
.cell:hover .ico-play,.cell:focus-visible .ico-play{color:var(--yellow)}
.cell:focus-visible{outline-offset:-5px}

/* 분필 받침 */
.tray{position:relative;height:16px;margin-top:clamp(28px,3vw,44px);background:var(--wood);border-radius:3px;box-shadow:inset 0 3px 0 rgba(255,255,255,.18),inset 0 -3px 0 var(--wood-deep),0 8px 0 rgba(0,0,0,.25)}
.tray i{position:absolute;bottom:14px;height:11px;border-radius:3px;box-shadow:0 2px 0 rgba(0,0,0,.2)}
.tray i:nth-child(1){left:6%;width:54px;background:var(--chalk)}
.tray i:nth-child(2){left:calc(6% + 66px);width:38px;background:var(--yellow);transform:rotate(-3deg);transform-origin:left bottom}
.tray i:nth-child(3){right:7%;width:74px;height:24px;bottom:14px;background:var(--wood-deep);border-radius:4px 4px 2px 2px;box-shadow:inset 0 -9px 0 #2a2a26,0 2px 0 rgba(0,0,0,.2)}

/* ── 회차 화면 ── */
.bar{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:clamp(20px,2.4vw,34px)}
.back{display:inline-flex;align-items:center;gap:10px;font-size:17px;font-weight:700;padding:8px 4px}
.back:hover{color:var(--yellow)}
.nums{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));border-top:2px solid var(--chalk-line);border-left:2px solid var(--chalk-line)}
.nums a{display:flex;align-items:center;justify-content:center;width:42px;height:38px;border-right:2px solid var(--chalk-line);border-bottom:2px solid var(--chalk-line);font-size:17px;font-weight:700;color:var(--chalk-soft);transition:background-color .16s,color .16s}
.nums a:hover{background:var(--board-lift);color:var(--chalk)}
.nums a[aria-current]{background:var(--yellow);color:var(--on-yellow)}
.nums a:focus-visible{outline-offset:-3px}

.head{margin-bottom:clamp(18px,2vw,28px)}
.head-top{display:flex;align-items:center;flex-wrap:wrap;gap:12px}
.head .chip{font-size:clamp(20px,2vw,28px)}
.head h1{font-size:clamp(30px,3.9vw,56px);font-weight:700;line-height:1.14;letter-spacing:-.015em;margin-top:14px;text-wrap:balance}
.head .who{font-size:clamp(14px,1.2vw,17px)}
.head .who>span,.head .who b{padding:.5em .65em}

.watch{display:grid;grid-template-columns:minmax(0,256fr) minmax(0,81fr);gap:clamp(16px,2vw,30px);align-items:start}
.screen{box-shadow:0 12px 0 rgba(0,0,0,.28);border-radius:4px;overflow:hidden;background:#000}
.screen video{width:100%;height:auto;aspect-ratio:16/9}
.card img{width:100%;height:auto;border-radius:4px;box-shadow:0 12px 0 rgba(0,0,0,.28)}
.empty{display:flex;align-items:center;justify-content:center;text-align:center;border:2px dashed var(--chalk-line);border-radius:6px;color:var(--chalk-soft);font-size:clamp(16px,1.6vw,22px);line-height:1.5;padding:16px}
.empty.e-video{aspect-ratio:16/9}
.empty.e-gif{aspect-ratio:9/16;font-size:15px}

.read{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);grid-template-areas:"one sheet" "points points" "doc doc";gap:clamp(34px,4vw,56px) clamp(28px,4vw,64px);margin-top:clamp(40px,4.6vw,68px);align-items:start}
.oneline{grid-area:one}.sheet{grid-area:sheet}.points{grid-area:points}.doc{grid-area:doc}
.label{font-size:17px}
.oneline p{font-size:clamp(23px,2.5vw,36px);line-height:1.46;letter-spacing:-.01em;margin-top:16px;text-wrap:balance}
.oneline strong{color:var(--yellow)}
.points h2,.doc h2{font-size:clamp(20px,1.7vw,24px);font-weight:700}
.points ol{margin-top:14px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:2px solid var(--chalk-line);border-left:2px solid var(--chalk-line)}
.points li{border-right:2px solid var(--chalk-line);border-bottom:2px solid var(--chalk-line);padding:18px 18px 22px}
.points .n{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:6px;background:var(--yellow);color:var(--on-yellow);font-size:22px;font-weight:700;line-height:1}
.points .t{display:block;font-size:clamp(18px,1.5vw,21px);line-height:1.45;margin-top:14px;text-wrap:pretty}
.points .t>span{display:block}
.points .t>span+span{margin-top:8px;padding-top:8px;border-top:2px dotted var(--chalk-line)}

.sheet{position:relative;background:var(--note);color:var(--note-ink);border-radius:6px;box-shadow:0 12px 0 rgba(0,0,0,.28);padding:26px 28px 30px}
.sheet h2{display:inline-block;background:var(--note-ink);color:var(--note);font-size:18px;font-weight:700;line-height:1;padding:10px 13px;border-radius:5px}
.stamp{position:absolute;top:22px;right:24px;border:3px solid var(--red);color:var(--red);font-size:18px;font-weight:800;line-height:1;padding:8px 11px;border-radius:7px;transform:rotate(4deg)}
.sheet ul{margin-top:22px;display:grid;gap:16px}
.sheet li{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;font-size:clamp(20px,1.9vw,27px);line-height:1.4}
.sheet del{text-decoration:line-through;text-decoration-color:var(--red);text-decoration-thickness:3px;color:var(--note-ink)}
.sheet .to{display:inline-flex;align-items:baseline;gap:12px}
.sheet .to .ico-arrow{align-self:center;flex:none}
.sheet mark{background:linear-gradient(transparent 52%,var(--yellow) 52%,var(--yellow) 94%,transparent 94%);color:inherit;font-weight:800;padding:0 3px}

.doc{display:flex;align-items:center;justify-content:space-between;gap:16px;border-top:2px solid var(--chalk-line);border-bottom:2px solid var(--chalk-line);padding:18px 0}
.doc a{display:inline-flex;align-items:center;gap:10px;background:var(--yellow);color:var(--on-yellow);font-weight:700;border-radius:6px;padding:11px 15px;line-height:1}

.pager{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:clamp(44px,5vw,76px)}
.pager a{display:flex;flex-direction:column;gap:8px;padding:16px 18px;border:2px solid var(--chalk-line);border-radius:6px;transition:background-color .16s,border-color .16s}
.pager a:hover{background:var(--board-lift);border-color:var(--chalk)}
.pager .dir{display:inline-flex;align-items:center;gap:10px;font-size:15px;color:var(--chalk-soft)}
.pager .ttl{font-size:clamp(17px,1.5vw,21px);font-weight:700;line-height:1.35}
.pager .ttl em{font-style:normal;color:var(--yellow);margin-right:.4em}
.pager .nx{text-align:right;align-items:flex-end}
.pager .nx:only-child{grid-column:2}

@media (max-width:1179px){
  .table{grid-template-columns:repeat(2,minmax(0,1fr))}
  .cell{display:grid;grid-template-columns:auto minmax(0,1fr) auto;column-gap:16px;align-items:start;padding:18px 18px 20px}
  .cell-top{display:contents}
  .no{grid-column:1;grid-row:1 / span 3;margin:-4px 0 0 -4px;width:1.3em;justify-content:flex-start;padding:0 .08em}
  .state{grid-column:3;grid-row:1 / span 3}
  .cell h2{grid-column:2;grid-row:1;margin-top:4px}
  .cell .who{grid-column:2;grid-row:2;justify-self:start}
  .cell .line{grid-column:2;grid-row:3}
}
@media (max-width:1179px) and (min-width:861px){
  .points ol{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:860px){
  .watch{grid-template-columns:1fr}
  .card{max-width:300px;margin:8px auto 0}
  .empty.e-gif{aspect-ratio:auto;padding:22px}
  .read{grid-template-columns:1fr;grid-template-areas:"one" "points" "sheet" "doc"}
  .points ol{grid-template-columns:1fr;border-left:0}
  .points li{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:start;border-right:0;padding:14px 0}
  .points .t{margin-top:5px}
  .nums a{width:auto;min-width:0}
  .bar{flex-direction:column;align-items:stretch;gap:10px}
}
@media (max-width:719px){
  :root{--frame:9px}
  .hd{flex-direction:column;align-items:flex-start;gap:16px}
  .table{grid-template-columns:1fr}
  .cell{grid-template-columns:auto minmax(0,1fr);column-gap:14px;padding:16px 14px 18px}
  .state{grid-column:2;grid-row:4;margin-top:10px;min-height:0}
  .state .ico-play{display:none}
  .sheet{padding:22px 20px 24px}
  .stamp{top:18px;right:16px;font-size:16px}
  .sheet li{flex-direction:column;gap:2px}
  .pager{grid-template-columns:1fr}
  .pager .nx:only-child{grid-column:1}
  .tray i:nth-child(3){width:58px}
}
`;

const who = (ctx, ep) => `<span class="who"><span>${esc(ctx.L.audience)}</span><b>${rich(ep.audience)}</b></span>`;

const tray = `<div class="tray" aria-hidden="true"><i></i><i></i><i></i></div>`;

function home(ctx) {
  const { L } = ctx;
  const cells = ctx.episodes
    .map(
      (ep) => `<li><a class="cell" href="${ctx.rel}${ep.no}/">
  <span class="cell-top"><span class="no" aria-hidden="true">${ep.no}</span><span class="state">${
    ep.media.video ? playIcon : `<span class="soon">${esc(L.video)} ${esc(L.soon)}</span>`
  }</span></span>
  <h2><span class="sr">${esc(L.episode(ep.no))} </span>${rich(ep.title)}</h2>
  ${who(ctx, ep)}
  <p class="line">${rich(ep.shortLine)}</p>
</a></li>`,
    )
    .join("\n");
  return `<div class="frame" aria-hidden="true"></div>
<div class="wrap">
<header class="hd">
  <div>
    <p class="hd-year">${esc(L.year)}</p>
    <h1>${esc(L.name)} <span class="chip">${esc(L.archive)}</span></h1>
  </div>
  <p class="hd-notice">${esc(L.notice)}</p>
</header>
<main>
  <p class="cap">${esc(L.schedule)}</p>
  <ol class="table">
${cells}
  </ol>
</main>
${tray}
</div>`;
}

function episode(ctx, ep) {
  const { L } = ctx;
  const { prev, next } = neighbors(ctx, ep);
  const nums = ctx.episodes
    .map((e) => `<a href="${ctx.rel}${e.no}/"${e.no === ep.no ? ' aria-current="page"' : ""} aria-label="${esc(L.episode(e.no))}">${e.no}</a>`)
    .join("");
  const video = ep.media.video
    ? `<div class="screen">${videoTag(ctx, ep)}</div>`
    : `<div class="empty e-video">${esc(L.video)} ${esc(L.soon)}</div>`;
  const gif = ep.media.gif
    ? `<figure class="card">${gifTag(ctx, ep)}</figure>`
    : `<div class="empty e-gif">${esc(L.gif)} ${esc(L.soon)}</div>`;
  const points = ep.points
    .map((p) => `<li><span class="n">${p.no}</span><span class="t">${p.titles.map((t) => `<span>${rich(t)}</span>`).join("")}</span></li>`)
    .join("\n");
  const banned = ep.banned
    .map((w) => `<li><del>${rich(w.from)}</del><span class="to">${arrowIcon()}<mark>${rich(w.to)}</mark></span></li>`)
    .join("\n");
  const pagerLink = (e, cls, label, dir) =>
    e
      ? `<a class="${cls}" href="${ctx.rel}${e.no}/"><span class="dir">${dir === "left" ? arrowIcon("left") : ""}${esc(label)}${
          dir === "right" ? arrowIcon("right") : ""
        }</span><span class="ttl"><em>${esc(L.episode(e.no))}</em>${rich(e.title)}</span></a>`
      : "";
  return `<div class="frame" aria-hidden="true"></div>
<div class="wrap">
<header class="bar">
  <a class="back" href="${ctx.rel}">${arrowIcon("left")}${esc(L.all)}</a>
  <nav class="nums" aria-label="${esc(L.all)}">${nums}</nav>
</header>
<main>
  <div class="head">
    <div class="head-top"><span class="chip">${esc(L.episode(ep.no))}</span>${who(ctx, ep)}</div>
    <h1>${rich(ep.title)}</h1>
  </div>
  <section class="watch">
    ${video}
    ${gif}
  </section>
  <div class="read">
    <section class="oneline">
      <h2 class="chip label">${esc(L.oneLine)}</h2>
      <p>${rich(ep.shortLine)}</p>
    </section>
    <section class="sheet">
      <h2>${esc(L.banned)}</h2>
      <span class="stamp">${esc(L.stamp)}</span>
      <ul>
${banned}
      </ul>
    </section>
    <section class="points">
      <h2>${esc(L.points(ep.points.length))}</h2>
      <ol>
${points}
      </ol>
    </section>
    <section class="doc">
      <h2>${esc(L.doc)}</h2>
      ${ctx.pdfHref ? `<a href="${ctx.rel}${ctx.pdfHref}">${esc(L.docOpen)}</a>` : `<span class="soon">PDF ${esc(L.soon)}</span>`}
    </section>
  </div>
</main>
<nav class="pager" aria-label="${esc(L.prev)} · ${esc(L.next)}">
  ${pagerLink(prev, "pv", L.prev, "left")}
  ${pagerLink(next, "nx", L.next, "right")}
</nav>
${tray}
</div>`;
}

export default { id: "a", name: "분필 시간표", themeColor: "#A8774A", css, home, episode };
