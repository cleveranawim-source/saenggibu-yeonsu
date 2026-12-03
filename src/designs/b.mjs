// 시안 B 「칠판에 붙인 쪽지」 — 칠판 위에 크림색 쪽지 10장. 영상의 '한 칸씩' 장면(노란 번호 칸 + 쪽지)을 그대로 가져왔다.
import { esc, rich } from "../../tools/lib/html.mjs";
import { RESET, TOKENS, arrowIcon, boardBg, fontFaces, gifTag, neighbors, playIcon, videoTag } from "../parts.mjs";

const css = ({ fontBase }) => `${fontFaces(fontBase)}
:root{${TOKENS} --frame:16px; --gut:clamp(18px,3.4vw,56px); --drop:0 8px 0 rgba(0,0,0,.28)}
${RESET}
html{background:var(--board-deep)}
body{min-height:100vh;color:var(--chalk);background:${boardBg("var(--board-deep)")} fixed;padding:calc(var(--frame) + clamp(22px,3vw,42px)) calc(var(--frame) + var(--gut)) calc(var(--frame) + 40px)}
.frame{position:fixed;inset:0;border:var(--frame) solid var(--wood);box-shadow:inset 0 0 0 3px var(--wood-deep),inset 0 0 60px rgba(0,0,0,.35);pointer-events:none;z-index:50}
.wrap{max-width:1420px;margin:0 auto}
a:focus-visible{outline:3px solid var(--yellow);outline-offset:4px;border-radius:6px}
.chip{display:inline-block;white-space:nowrap;background:var(--yellow);color:var(--on-yellow);font-weight:700;line-height:1;padding:.42em .6em;border-radius:6px}
.who{display:inline-flex;align-items:stretch;border:2px solid currentColor;border-radius:5px;font-size:13.5px;line-height:1;font-weight:700;white-space:nowrap}
.who>span{background:var(--note-ink);color:var(--note);padding:6px 8px}
.who b{font-weight:700;padding:6px 9px}
.on-board .who{border-color:var(--chalk)}
.on-board .who>span{background:var(--chalk);color:var(--on-yellow)}
.soon{display:inline-block;border:2px dashed var(--chalk-line);color:var(--chalk-soft);border-radius:6px;padding:7px 11px;font-size:14px;line-height:1;white-space:nowrap}
mark{background:linear-gradient(transparent 52%,var(--yellow) 52%,var(--yellow) 94%,transparent 94%);color:inherit;font-weight:800;padding:0 2px}

/* ── 첫 화면 ── */
.hd{display:flex;align-items:flex-end;justify-content:space-between;gap:28px;margin-bottom:clamp(22px,2.8vw,38px)}
.hd-year{font-size:clamp(16px,1.5vw,21px);color:var(--chalk-soft);margin-bottom:10px}
.hd h1{font-size:clamp(34px,4.4vw,62px);font-weight:700;line-height:1.08;letter-spacing:-.015em;display:flex;align-items:center;flex-wrap:wrap;gap:.3em .4em}
.hd h1 .chip{font-size:.42em}
/* 첫머리 안내는 테이프로 붙인 쪽지 */
.hd-notice{position:relative;max-width:19.5em;background:var(--note);color:var(--note-ink);font-size:clamp(14px,1.05vw,15.5px);line-height:1.55;padding:16px 18px 14px;border-radius:4px;box-shadow:var(--drop);transform:rotate(1.2deg);text-wrap:balance}
.hd-notice::before{content:"";position:absolute;top:-10px;left:50%;width:74px;height:20px;margin-left:-37px;background:rgba(255,226,122,.82);transform:rotate(-2.5deg)}

.notes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(5,auto);grid-auto-flow:column;gap:16px clamp(18px,2.4vw,36px)}
.note{display:grid;grid-template-columns:clamp(62px,6vw,84px) minmax(0,1fr) auto;align-items:stretch;min-height:108px;background:var(--note);color:var(--note-ink);border-radius:6px;box-shadow:var(--drop);overflow:hidden;transition:transform .16s,box-shadow .16s}
.note .no{display:flex;align-items:center;justify-content:center;background:var(--yellow);color:var(--on-yellow);font-size:clamp(34px,3.4vw,48px);font-weight:700;line-height:1;white-space:nowrap;overflow-wrap:normal;transition:background-color .16s,color .16s}
.note .body{padding:15px 4px 16px 20px;min-width:0;align-self:center}
.note h2{font-size:clamp(19px,1.6vw,23px);font-weight:700;line-height:1.3;letter-spacing:-.01em;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}
.note .line{font-size:clamp(14.5px,1.1vw,16px);line-height:1.58;color:var(--note-soft);margin-top:7px;text-wrap:pretty}
.note .line br{display:none}
.note .line strong{color:var(--note-ink);background:linear-gradient(transparent 55%,var(--yellow) 55%,var(--yellow) 95%,transparent 95%)}
.note .state{display:flex;align-items:center;padding:0 20px 0 12px;color:var(--note-ink)}
.note .state .ico-play{width:38px;height:38px}
.note:hover,.note:focus-visible{transform:translateY(-4px);box-shadow:0 12px 0 rgba(0,0,0,.28)}
.note:hover .no,.note:focus-visible .no{background:var(--note-ink);color:var(--yellow)}
/* 아직 붙이지 않은 자리: 분필로 그린 빈 칸 */
.note.empty{background:transparent;color:var(--chalk);box-shadow:none;border:2px dashed var(--chalk-line)}
.note.empty .no{background:transparent;color:var(--yellow);border-right:2px dashed var(--chalk-line)}
.note.empty .line{color:var(--chalk-soft)}
.note.empty .line strong{background:none;color:var(--yellow)}
.note.empty .who{border-color:var(--chalk)}
.note.empty .who>span{background:var(--chalk);color:var(--on-yellow)}
.note.empty:hover,.note.empty:focus-visible{transform:none;box-shadow:none;background:var(--board)}
.note.empty:hover .no,.note.empty:focus-visible .no{background:transparent;color:var(--yellow)}

/* ── 회차 화면 ── */
.bar{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:clamp(20px,2.4vw,32px)}
.back{display:inline-flex;align-items:center;gap:10px;font-size:17px;font-weight:700;padding:8px 4px}
.back:hover{color:var(--yellow)}
.nums{display:flex;gap:7px}
.nums a{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:5px;background:var(--note);color:var(--note-ink);font-size:17px;font-weight:700;box-shadow:0 4px 0 rgba(0,0,0,.28);transition:transform .16s,background-color .16s}
.nums a:hover{transform:translateY(-2px)}
.nums a[aria-current]{background:var(--yellow);color:var(--on-yellow)}
.nums a.none{background:transparent;color:var(--chalk-soft);box-shadow:none;border:2px dashed var(--chalk-line)}

.head{margin-bottom:clamp(18px,2vw,28px)}
.head-top{display:flex;align-items:center;flex-wrap:wrap;gap:12px}
.head .chip{font-size:clamp(20px,2vw,28px)}
.head .who{font-size:clamp(14px,1.2vw,17px)}
.head .who>span,.head .who b{padding:.5em .65em}
.head h1{font-size:clamp(30px,3.9vw,54px);font-weight:700;line-height:1.14;letter-spacing:-.015em;margin-top:14px;text-wrap:balance}

.cols{display:grid;grid-template-columns:minmax(0,1fr) clamp(280px,25vw,360px);gap:clamp(22px,3vw,44px);align-items:start}
.screen{box-shadow:0 12px 0 rgba(0,0,0,.28);border-radius:4px;overflow:hidden;background:#000}
.screen video{width:100%;height:auto;aspect-ratio:16/9}
.card img{width:100%;height:auto;border-radius:4px;box-shadow:0 12px 0 rgba(0,0,0,.28)}
.hole{display:flex;align-items:center;justify-content:center;text-align:center;border:2px dashed var(--chalk-line);border-radius:6px;color:var(--chalk-soft);font-size:clamp(16px,1.6vw,22px);line-height:1.5;padding:22px}
.hole.h-video{aspect-ratio:16/9}
.hole.h-gif{font-size:15px}

.oneline{margin-top:clamp(34px,3.6vw,50px)}
.label{font-size:17px}
.oneline p{font-size:clamp(23px,2.4vw,34px);line-height:1.46;letter-spacing:-.01em;margin-top:16px;text-wrap:balance}
.oneline strong{color:var(--yellow)}

.points{margin-top:clamp(34px,3.6vw,50px)}
.points h2{font-size:clamp(20px,1.7vw,24px);font-weight:700;margin-bottom:14px}
.points ol{background:var(--note);color:var(--note-ink);border-radius:6px;box-shadow:0 12px 0 rgba(0,0,0,.28);overflow:hidden}
.points li{display:grid;grid-template-columns:clamp(52px,5vw,66px) minmax(0,1fr);align-items:stretch}
.points li+li .t{border-top:2px solid var(--note-line)}
.points .n{display:flex;align-items:center;justify-content:center;background:var(--yellow);color:var(--on-yellow);font-size:clamp(24px,2.2vw,30px);font-weight:700;line-height:1}
.points li+li .n{border-top:2px solid rgba(29,70,54,.14)}
.points .t{font-size:clamp(18px,1.6vw,22px);line-height:1.45;padding:17px 20px}
.points .t>span{display:block}
.points .t>span+span{margin-top:6px;padding-top:6px;border-top:2px dotted var(--note-line)}

.side{display:grid;gap:clamp(26px,2.6vw,36px)}
.sheet{position:relative;background:var(--note);color:var(--note-ink);border-radius:6px;box-shadow:0 12px 0 rgba(0,0,0,.28);padding:24px 22px 26px}
.sheet h2{display:inline-block;background:var(--note-ink);color:var(--note);font-size:17px;font-weight:700;line-height:1;padding:10px 12px;border-radius:5px}
.stamp{position:absolute;top:20px;right:18px;border:3px solid var(--red);color:var(--red);font-size:16px;font-weight:800;line-height:1;padding:7px 10px;border-radius:7px;transform:rotate(4deg)}
.sheet ul{margin-top:20px;display:grid;gap:14px}
.sheet li{display:flex;flex-direction:column;gap:2px;font-size:clamp(19px,1.6vw,22px);line-height:1.4}
.sheet del{text-decoration:line-through;text-decoration-color:var(--red);text-decoration-thickness:3px}
.sheet .to{display:inline-flex;align-items:baseline;gap:10px}
.sheet .to .ico-arrow{align-self:center;flex:none}
.doc{display:flex;align-items:center;justify-content:space-between;gap:14px;background:var(--note);color:var(--note-ink);border-radius:6px;box-shadow:var(--drop);padding:16px 18px}
.doc h2{font-size:18px;font-weight:700}
.doc a{display:inline-flex;background:var(--note-ink);color:var(--note);font-weight:700;border-radius:6px;padding:10px 13px;line-height:1}
.doc .soon{border-color:var(--note-line);color:var(--note-soft)}
.doc.wait{background:transparent;color:var(--chalk);box-shadow:none;border:2px dashed var(--chalk-line)}
.doc.wait .soon{border:0;padding:0;color:var(--chalk-soft)}

.pager{display:grid;grid-template-columns:1fr 1fr;gap:clamp(16px,2vw,28px);margin-top:clamp(46px,5vw,72px)}
.pager a{display:flex;flex-direction:column;gap:8px;padding:16px 20px 18px;background:var(--note);color:var(--note-ink);border-radius:6px;box-shadow:var(--drop);transition:transform .16s,box-shadow .16s}
.pager a:hover{transform:translateY(-4px);box-shadow:0 12px 0 rgba(0,0,0,.28)}
.pager .dir{display:inline-flex;align-items:center;gap:10px;font-size:15px;color:var(--note-soft)}
.pager .ttl{font-size:clamp(17px,1.5vw,21px);font-weight:700;line-height:1.35}
.pager .ttl em{font-style:normal;background:var(--yellow);border-radius:4px;padding:1px 6px;margin-right:.45em}
.pager .nx{text-align:right;align-items:flex-end}
.pager .nx:only-child{grid-column:2}

@media (max-width:1040px){
  .notes{grid-template-columns:1fr;grid-template-rows:none;grid-auto-flow:row}
  .cols{grid-template-columns:1fr}
  .side{grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);align-items:start}
  .side .card,.side .hole.h-gif{grid-row:1 / span 2}
}
@media (max-width:719px){
  :root{--frame:9px}
  .hd{flex-direction:column;align-items:flex-start;gap:22px}
  .hd-notice{max-width:none;transform:rotate(.6deg)}
  .note{grid-template-columns:54px minmax(0,1fr)}
  .note .body{padding:14px 14px 15px 15px}
  .note .state{grid-column:2;padding:0 14px 14px 15px}
  .note .state .ico-play{display:none}
  .note .state:not(:has(.soon)){display:none}
  .bar{flex-direction:column;align-items:stretch;gap:12px}
  .nums{gap:5px}
  .nums a{flex:1;width:auto;min-width:0;height:36px}
  /* 휴대폰에서는 글로 된 핵심이 움짤보다 먼저 온다 */
  .side{grid-template-columns:1fr}
  .side .card,.side .hole.h-gif{grid-row:auto;order:3}
  .side .card{max-width:300px;margin:0 auto}
  .pager{grid-template-columns:1fr}
  .pager .nx:only-child{grid-column:1}
}
`;

const who = (ctx, ep) => `<span class="who"><span>${esc(ctx.L.audience)}</span><b>${rich(ep.audience)}</b></span>`;

function home(ctx) {
  const { L } = ctx;
  const notes = ctx.episodes
    .map(
      (ep) => `<li><a class="note${ep.media.video ? "" : " empty"}" href="${ctx.rel}${ep.no}/">
  <span class="no" aria-hidden="true">${ep.no}</span>
  <span class="body">
    <h2><span class="sr">${esc(L.episode(ep.no))} </span><span>${rich(ep.title)}</span>${who(ctx, ep)}</h2>
    <p class="line">${rich(ep.shortLine)}</p>
  </span>
  <span class="state">${ep.media.video ? playIcon : `<span class="soon">${esc(L.video)} ${esc(L.soon)}</span>`}</span>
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
  <ol class="notes">
${notes}
  </ol>
</main>
</div>`;
}

function episode(ctx, ep) {
  const { L } = ctx;
  const { prev, next } = neighbors(ctx, ep);
  const nums = ctx.episodes
    .map(
      (e) =>
        `<a href="${ctx.rel}${e.no}/"${e.no === ep.no ? ' aria-current="page"' : ""}${
          e.media.video || e.no === ep.no ? "" : ' class="none"'
        } aria-label="${esc(L.episode(e.no))}">${e.no}</a>`,
    )
    .join("");
  const video = ep.media.video
    ? `<div class="screen">${videoTag(ctx, ep)}</div>`
    : `<div class="hole h-video">${esc(L.video)} ${esc(L.soon)}</div>`;
  const gif = ep.media.gif
    ? `<figure class="card">${gifTag(ctx, ep)}</figure>`
    : `<div class="hole h-gif">${esc(L.gif)} ${esc(L.soon)}</div>`;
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
  <div class="head on-board">
    <div class="head-top"><span class="chip">${esc(L.episode(ep.no))}</span>${who(ctx, ep)}</div>
    <h1>${rich(ep.title)}</h1>
  </div>
  <div class="cols">
    <div class="main">
      ${video}
      <section class="oneline">
        <h2 class="chip label">${esc(L.oneLine)}</h2>
        <p>${rich(ep.shortLine)}</p>
      </section>
      <section class="points">
        <h2>${esc(L.points(ep.points.length))}</h2>
        <ol>
${points}
        </ol>
      </section>
    </div>
    <aside class="side">
      ${gif}
      <section class="sheet">
        <h2>${esc(L.banned)}</h2>
        <span class="stamp">${esc(L.stamp)}</span>
        <ul>
${banned}
        </ul>
      </section>
      <section class="doc${ctx.pdfHref ? "" : " wait"}">
        <h2>${esc(L.doc)}</h2>
        ${ctx.pdfHref ? `<a href="${ctx.rel}${ctx.pdfHref}">${esc(L.docOpen)}</a>` : `<span class="soon">PDF ${esc(L.soon)}</span>`}
      </section>
    </aside>
  </div>
</main>
<nav class="pager" aria-label="${esc(L.prev)} · ${esc(L.next)}">
  ${pagerLink(prev, "pv", L.prev, "left")}
  ${pagerLink(next, "nx", L.next, "right")}
</nav>
</div>`;
}

export default { id: "b", name: "칠판에 붙인 쪽지", themeColor: "#A8774A", css, home, episode };
