// 시안 C 「벽에 건 칠판」 — 밝은 교실 벽에 작은 칠판 10개를 걸었다. 글은 벽 위에 짙은 글씨로 읽힌다.
import { esc, rich } from "../../tools/lib/html.mjs";
import { RESET, TOKENS, arrowIcon, bannedHtml, boardBg, cardTag, fontFaces, gifTag, neighbors, playIcon, videoTag } from "../parts.mjs";

const css = ({ fontBase }) => `${fontFaces(fontBase)}
:root{${TOKENS} --wall:#F4EFDF; --wall-line:#DCD3B8; --ink:#20302A; --ink-soft:#56635B; --gut:clamp(18px,4vw,64px); --hang:0 10px 0 rgba(60,48,24,.16)}
${RESET}
html{background:var(--wall)}
body{min-height:100vh;color:var(--ink);background:var(--wall);padding:clamp(20px,3vw,40px) var(--gut) 56px}
.wrap{max-width:1420px;margin:0 auto}
a:focus-visible{outline:3px solid var(--board);outline-offset:4px;border-radius:6px}
.chip{display:inline-block;white-space:nowrap;background:var(--yellow);color:var(--on-yellow);font-weight:700;line-height:1;padding:.42em .6em;border-radius:6px}
.who{display:inline-flex;align-items:stretch;border:2px solid var(--ink);border-radius:5px;font-size:13.5px;line-height:1;font-weight:700;white-space:nowrap}
.who>span{background:var(--ink);color:var(--wall);padding:6px 8px}
.who b{font-weight:700;padding:6px 9px}
.soon{display:inline-block;border:2px dashed var(--wall-line);color:var(--ink-soft);border-radius:6px;padding:7px 11px;font-size:14px;line-height:1;white-space:nowrap}
mark,.hl strong,.sheet .kind strong{background:linear-gradient(transparent 55%,var(--yellow) 55%,var(--yellow) 95%,transparent 95%);color:inherit;font-weight:800;padding:0 2px}
/* 칠판: 나무틀 + 초록 판 */
.board{background:${boardBg("var(--board)")};color:var(--chalk);border:10px solid var(--wood);border-radius:3px;box-shadow:inset 0 0 0 3px var(--wood-deep),inset 0 0 40px rgba(0,0,0,.3),var(--hang)}

/* ── 첫 화면 ── */
.hero{position:relative;display:flex;align-items:flex-end;justify-content:space-between;gap:28px;padding:clamp(24px,3.4vw,46px) clamp(22px,3.4vw,50px) clamp(26px,3.4vw,44px);border-width:14px}
.hero-year{font-size:clamp(16px,1.5vw,21px);color:var(--chalk-soft);margin-bottom:10px}
.hero h1{font-size:clamp(34px,4.6vw,64px);font-weight:700;line-height:1.08;letter-spacing:-.015em;display:flex;align-items:center;flex-wrap:wrap;gap:.3em .4em}
.hero h1 .chip{font-size:.42em}
.hero-notice{max-width:21em;font-size:clamp(14px,1.05vw,16px);line-height:1.6;color:var(--chalk-soft);border-left:3px solid var(--yellow);padding:2px 0 2px 14px;text-wrap:balance}
.hero-notice{flex-shrink:0}
.hero-notice span{display:inline-block}
@media (max-width:359px){.hero{padding-left:12px;padding-right:12px}.hero-notice{font-size:13px;padding-left:10px}}
.tray{position:relative;height:14px;margin:0 clamp(18px,3vw,40px);background:var(--wood);border-radius:0 0 4px 4px;box-shadow:inset 0 -3px 0 var(--wood-deep),0 7px 0 rgba(60,48,24,.16)}
.tray i{position:absolute;bottom:12px;height:10px;border-radius:3px;box-shadow:0 2px 0 rgba(0,0,0,.18)}
.tray i:nth-child(1){left:5%;width:50px;background:#fff}
.tray i:nth-child(2){left:calc(5% + 60px);width:36px;background:var(--yellow);transform:rotate(-3deg);transform-origin:left bottom}
.tray i:nth-child(3){right:6%;width:70px;height:22px;background:var(--wood-deep);border-radius:4px 4px 2px 2px;box-shadow:inset 0 -8px 0 #2a2a26}

.cap{font-size:15px;color:var(--ink-soft);margin:clamp(30px,3.6vw,50px) 0 14px}
.wall{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:clamp(26px,3vw,40px) clamp(16px,1.8vw,26px)}
.hang{display:block}
.mini{position:relative;display:flex;flex-direction:column;justify-content:space-between;aspect-ratio:16/10;padding:12px 13px 13px;border-width:9px;transition:transform .16s,box-shadow .16s}
.mini-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.mini .chip{font-size:clamp(15px,1.25vw,18px)}
.mini .ico-play{width:30px;height:30px;color:var(--chalk);transition:color .16s}
.mini h2{font-size:clamp(17px,1.5vw,21.5px);font-weight:700;line-height:1.28;letter-spacing:-.01em;text-wrap:balance}
.hang .who{margin-top:16px}
.hang .line{font-size:clamp(14.5px,1.08vw,16px);line-height:1.62;color:var(--ink-soft);margin-top:10px;text-wrap:pretty}
.hang .line br{display:none}
.hang .line strong{color:var(--ink);background:linear-gradient(transparent 55%,var(--yellow) 55%,var(--yellow) 95%,transparent 95%)}
.hang:hover .mini,.hang:focus-visible .mini{transform:translateY(-5px);box-shadow:inset 0 0 0 3px var(--wood-deep),inset 0 0 40px rgba(0,0,0,.3),0 15px 0 rgba(60,48,24,.16)}
.hang:hover .ico-play,.hang:focus-visible .ico-play{color:var(--yellow)}
/* 준비 중: 아직 아무것도 적지 않은 칠판 */
.hang.wait .mini h2{color:var(--chalk-soft)}
.mini .soon{border-color:var(--chalk-line);color:var(--chalk-soft);font-size:12.5px;padding:6px 8px}

/* ── 회차 화면 ── */
.bar{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:clamp(20px,2.4vw,32px)}
.back{display:inline-flex;align-items:center;gap:10px;font-size:17px;font-weight:700;padding:8px 4px}
.back:hover{color:var(--board)}
.nums{display:flex;gap:6px}
.nums a{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:5px;border:2px solid var(--wall-line);font-size:17px;font-weight:700;color:var(--ink-soft);transition:border-color .16s,color .16s}
.nums a:hover{border-color:var(--ink);color:var(--ink)}
.nums a[aria-current]{background:var(--board);border-color:var(--wood);color:var(--yellow)}

.head{margin-bottom:clamp(18px,2vw,28px)}
.head-top{display:flex;align-items:center;flex-wrap:wrap;gap:12px}
.head .chip{font-size:clamp(20px,2vw,28px);background:var(--board);color:var(--yellow)}
.head .who{font-size:clamp(14px,1.2vw,17px)}
.head .who>span,.head .who b{padding:.5em .65em}
.head h1{font-size:clamp(30px,3.9vw,56px);font-weight:700;line-height:1.14;letter-spacing:-.015em;margin-top:14px;text-wrap:balance}

/* 영상과 움짤은 그 자체가 나무틀 칠판이라 벽에 그대로 건다 */
.watch{display:grid;grid-template-columns:minmax(0,256fr) minmax(0,81fr);gap:clamp(16px,2vw,30px);align-items:start}
.screen{box-shadow:var(--hang);border-radius:3px;overflow:hidden;background:#000}
.screen video{width:100%;height:auto;aspect-ratio:16/9}
.card img{width:100%;height:auto;border-radius:3px;box-shadow:var(--hang)}
.card a{display:block;border-radius:3px}
.card a:focus-visible{outline:3px solid var(--yellow);outline-offset:4px}
.hole{display:flex;align-items:center;justify-content:center;text-align:center;color:var(--chalk-soft);font-size:clamp(16px,1.6vw,22px);line-height:1.5;padding:16px}
.hole.h-video{aspect-ratio:16/9}
.hole.h-gif{aspect-ratio:9/16;font-size:15px}

.read{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);grid-template-areas:"one sheet" "points points" "doc doc";gap:clamp(34px,4vw,56px) clamp(28px,4vw,64px);margin-top:clamp(40px,4.6vw,68px);align-items:start}
.oneline{grid-area:one}.sheet{grid-area:sheet}.points{grid-area:points}.doc{grid-area:doc}
.label{font-size:17px}
.oneline p{font-size:clamp(23px,2.5vw,36px);line-height:1.5;letter-spacing:-.01em;margin-top:16px;text-wrap:balance}
.points h2,.doc h2{font-size:clamp(20px,1.7vw,24px);font-weight:700}
.points ol{margin-top:14px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(12px,1.4vw,20px)}
.points li{background:#FFFDF4;border:2px solid var(--wall-line);border-radius:6px;padding:16px 18px 20px}
.points .n{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:6px;background:var(--board);color:var(--yellow);font-size:22px;font-weight:700;line-height:1}
.points .t{display:block;font-size:clamp(18px,1.5vw,21px);line-height:1.45;margin-top:14px;text-wrap:pretty}
.points .t>span{display:block}
.points .t>span+span{margin-top:8px;padding-top:8px;border-top:2px dotted var(--wall-line)}

.sheet{position:relative;background:var(--note);color:var(--note-ink);border-radius:6px;box-shadow:var(--hang);padding:26px 28px 30px}
.sheet h2{display:inline-block;background:var(--note-ink);color:var(--note);font-size:18px;font-weight:700;line-height:1;padding:10px 13px;border-radius:5px}
.stamp{position:absolute;top:22px;right:24px;border:3px solid var(--red);color:var(--red);font-size:18px;font-weight:800;line-height:1;padding:8px 11px;border-radius:7px;transform:rotate(4deg)}
.sheet ul{margin-top:22px;display:grid;gap:16px}
.sheet li{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;font-size:clamp(20px,1.9vw,27px);line-height:1.4}
.sheet del{text-decoration:line-through;text-decoration-color:var(--red);text-decoration-thickness:3px}
.sheet .to{display:inline-flex;align-items:baseline;gap:12px}
.sheet .to .ico-arrow{align-self:center;flex:none}
.sheet ul.names{display:flex;flex-wrap:wrap;gap:10px 30px}
.sheet .kind{margin-top:20px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;font-size:clamp(18px,1.6vw,22px);line-height:1.4}
.sheet .tag{display:inline-block;white-space:nowrap;background:var(--yellow);color:var(--on-yellow);font-size:.86em;font-weight:700;line-height:1;padding:.44em .58em;border-radius:5px}

.doc{display:flex;align-items:center;justify-content:space-between;gap:16px;border-top:2px solid var(--wall-line);border-bottom:2px solid var(--wall-line);padding:18px 0}
.doc a{display:inline-flex;background:var(--board);color:var(--chalk);font-weight:700;border-radius:6px;padding:11px 15px;line-height:1}

.pager{display:grid;grid-template-columns:1fr 1fr;gap:clamp(16px,2vw,28px);margin-top:clamp(46px,5vw,72px)}
.pager a{display:flex;flex-direction:column;gap:8px;padding:14px 18px 16px;border-width:8px;transition:transform .16s}
.pager a:hover{transform:translateY(-4px)}
.pager .dir{display:inline-flex;align-items:center;gap:10px;font-size:15px;color:var(--chalk-soft)}
.pager .ttl{font-size:clamp(17px,1.5vw,21px);font-weight:700;line-height:1.35}
.pager .ttl em{font-style:normal;color:var(--yellow);margin-right:.4em}
.pager .nx{text-align:right;align-items:flex-end}
.pager .nx:only-child{grid-column:2}

@media (max-width:1240px){.wall{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (max-width:1000px){
  .wall{grid-template-columns:repeat(3,minmax(0,1fr))}
  .points ol{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:860px){
  /* 좁은 화면: 영상 → 한 문장 → 핵심 → 금지어 → 움짤 → 문서 순서로 한 줄로 세운다(움짤이 글을 밀어내지 않게) */
  .ep main{display:flex;flex-direction:column}
  .watch,.read{display:contents}
  .screen,.hole.h-video{order:1}
  .oneline{order:2;margin-top:30px}
  .points{order:3;margin-top:36px}
  .sheet{order:4;margin-top:36px}
  .card,.hole.h-gif{order:5;margin-top:44px}
  .doc{order:6;margin-top:44px}
  .card{width:min(300px,100%);align-self:center}
  /* 요약 카드는 글을 읽는 그림이라 휴대폰에서는 화면 폭을 다 쓴다 */
  .card.sum{width:min(460px,100%)}
  .hole.h-gif{aspect-ratio:auto;padding:22px}
  .bar{flex-direction:column;align-items:stretch;gap:12px}
  .nums a{flex:1;width:auto;min-width:0;height:44px}
}
@media (max-width:719px){
  .hero{flex-direction:column;align-items:flex-start;gap:18px;border-width:10px}
  .wall{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 14px}
  .mini{border-width:7px;padding:9px 10px 10px;aspect-ratio:4/3}
  .mini .ico-play{width:24px;height:24px}
  .mini-top{flex-wrap:wrap}
  .mini .soon{font-size:11.5px;padding:5px 6px}
  .mini .chip{font-size:14px}
  .hang .who{margin-top:13px;font-size:12.5px}
  .hang .line{font-size:14px}
  .points ol{grid-template-columns:1fr}
  .points li{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:start;padding:13px 14px}
  .points .t{margin-top:5px}
  .sheet{padding:22px 20px 24px}
  .stamp{top:18px;right:16px;font-size:16px}
  .sheet li{flex-direction:column;gap:2px}
  .pager{grid-template-columns:1fr}
  .pager .nx:only-child{grid-column:1}
}
`;

// 첫머리 안내: 첫 줄은 쉼표까지, 나머지는 둘째 줄 (이승열 P 2026-12-04). 글자는 그대로, 줄만 나눈다.
const noticeLines = (text) => {
  const cut = text.indexOf(", ");
  return cut < 0 ? esc(text) : `<span>${esc(text.slice(0, cut + 1))}</span><br><span>${esc(text.slice(cut + 2))}</span>`;
};
const who = (ctx, ep) => `<span class="who"><span>${esc(ctx.L.audience)}</span><b>${rich(ep.audience)}</b></span>`;

function home(ctx) {
  const { L } = ctx;
  const boards = ctx.episodes
    .map(
      (ep) => `<li><a class="hang${ep.media.video ? "" : " wait"}" href="${ctx.rel}${ep.no}/">
  <span class="mini board">
    <span class="mini-top"><span class="chip">${esc(L.episode(ep.no))}</span>${
      ep.media.video ? playIcon : `<span class="soon">${esc(L.video)} ${esc(L.soon)}</span>`
    }</span>
    <h2>${rich(ep.title)}</h2>
  </span>
  ${who(ctx, ep)}
  <p class="line">${rich(ep.shortLine)}</p>
</a></li>`,
    )
    .join("\n");
  return `<div class="wrap">
<header>
  <div class="hero board">
    <div>
      <p class="hero-year">${esc(L.year)}</p>
      <h1>${esc(L.name)} <span class="chip">${esc(L.archive)}</span></h1>
    </div>
    <p class="hero-notice">${noticeLines(L.notice)}</p>
  </div>
  <div class="tray" aria-hidden="true"><i></i><i></i><i></i></div>
</header>
<main>
  <p class="cap">${esc(L.schedule)}</p>
  <ol class="wall">
${boards}
  </ol>
</main>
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
    : `<div class="hole h-video board">${esc(L.video)} ${esc(L.soon)}</div>`;
  // 영상 옆자리: 요약 카드가 있으면 카드를, 없으면 움짤을 건다
  const gif = ep.media.card
    ? `<figure class="card sum">${cardTag(ctx, ep)}</figure>`
    : ep.media.gif
      ? `<figure class="card">${gifTag(ctx, ep)}</figure>`
      : `<div class="hole h-gif board">${esc(L.gif)} ${esc(L.soon)}</div>`;
  const points = ep.points
    .map((p) => `<li><span class="n">${p.no}</span><span class="t">${p.titles.map((t) => `<span>${rich(t)}</span>`).join("")}</span></li>`)
    .join("\n");
  const banned = bannedHtml(ep);
  const pagerLink = (e, cls, label, dir) =>
    e
      ? `<a class="${cls} board" href="${ctx.rel}${e.no}/"><span class="dir">${dir === "left" ? arrowIcon("left") : ""}${esc(label)}${
          dir === "right" ? arrowIcon("right") : ""
        }</span><span class="ttl"><em>${esc(L.episode(e.no))}</em>${rich(e.title)}</span></a>`
      : "";
  return `<div class="wrap">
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
      <p class="hl">${rich(ep.shortLine)}</p>
    </section>
    <section class="sheet">
      <h2>${esc(L.banned)}</h2>
      <span class="stamp">${esc(L.stamp)}</span>
      ${banned}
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
</div>`;
}

export default { id: "c", name: "벽에 건 칠판", themeColor: "#F4EFDF", css, home, episode };
