// 요약 카드 한 장(휴대폰 한 화면 9:16, 1080×1920): 오늘의 한 문장 · 핵심 4가지 · 오늘의 금지어.
// 영상과 같은 칠판(초록 판 · 나무틀 · 노란 분필 · 크림색 쪽지). 글은 회차 자료에서 온 것만 싣는다.
import { esc, rich } from "../tools/lib/html.mjs";
import { TOKENS, boardBg, fontFaces } from "./parts.mjs";

export const CARD_W = 1080;
export const CARD_H = 1920;
/** 글자 크기 배율의 위아래 끝. 아래 끝보다 작게는 줄이지 않는다(1080 폭의 본문 36px ≈ 휴대폰 화면의 13px). */
export const MAX_K = 1.1;
export const MIN_K = 0.9;
/** 금지어 쪽지 없이 만들 때의 위 끝(자리가 넉넉하므로 더 키운다). */
export const MAX_K_OPEN = 1.24;

/**
 * 회차 자료의 줄바꿈 자리(\n)는 '여기서 먼저 끊기'로 쓴다. 덩어리마다 묶어 두면, 한 줄에 다 들어올 때는 이어지고
 * 폭이 모자랄 때는 덩어리 사이에서 줄이 바뀐다(낱말 중간이나 어색한 자리에서 끊기지 않는다). 글자는 그대로다.
 * lead 는 첫 덩어리 맨 앞에 붙이는 표시(✕ · ○ 등)로, 표시만 윗줄에 남지 않게 덩어리 안에 넣는다.
 */
const flat = (s, lead = "") => {
  const parts = String(s).split(/\s*\n\s*/);
  // 강조(**)가 줄바꿈을 건너 이어지면 나누지 않는다
  const whole = parts.some((p) => (p.match(/\*\*/g) ?? []).length % 2);
  return (whole ? [parts.join(" ")] : parts).map((p, i) => `<span class="sg">${i ? "" : lead}${keep(rich(p))}</span>`).join(" ");
};
/**
 * 줄이 어색한 데서 갈라지지 않게(글자는 그대로):
 * - 가운뎃점으로 이은 낱말(결석·지각)은 점 앞뒤를 한 덩어리로 묶는다. 큰 글씨에서 점만 줄 끝에 남지 않는다.
 * - 짧은 강조(열두 자까지)는 둘로 갈라지지 않는다. 긴 강조는 폭에 맞춰 줄이 바뀐다.
 * - 짧은 괄호 말(열네 자까지)도 괄호 안에서 갈라지지 않는다.
 */
const keep = (html) =>
  html
    .replace(/<span class="nb">([^<]+)<\/span><wbr>([가-힣A-Za-z0-9])/g, '<span class="nb">$1$2</span>')
    .replace(/<strong>((?:(?!<\/strong>).)*)<\/strong>/gs, (all, inner) =>
      inner.replace(/<[^>]+>/g, "").length <= 12 ? `<strong class="nb">${inner.replace(/<wbr>/g, "")}</strong>` : all,
    )
    .replace(/\(([^()<>]{1,14})\)/g, '<span class="nb">($1)</span>');
/** 묶지 않은 한 줄(취소선·형광펜처럼 글자에 긋는 표시가 이어져야 하는 곳). */
const line = (s) => rich(String(s).replace(/\s*\n\s*/g, " "));

const ICON = {
  x: `<svg class="mk mk-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg>`,
  o: `<svg class="mk mk-o" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="3.4"/></svg>`,
  check: `<svg class="mk mk-c" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.2 5.2L20 6.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  arrow: `<svg class="ar" viewBox="0 0 30 18" aria-hidden="true"><path d="M2 9h24M19 2.5L26 9l-7 6.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

const css = (fontBase) => `${fontFaces(fontBase)}
:root{${TOKENS} --k:1; --line:#D6E4DA; --dim:#A9C5B4}
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;width:${CARD_W}px;height:${CARD_H}px;overflow:hidden;background:var(--wood)}
body{font-family:var(--font);font-weight:500;color:var(--chalk);word-break:keep-all;overflow-wrap:anywhere;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
h1,h2,h3,p,ol,ul{margin:0;padding:0}
ol,ul{list-style:none}
strong{font-weight:800;color:var(--yellow)}
.nb{white-space:nowrap}
.sg{display:inline-block;max-width:100%;vertical-align:baseline}
.card{width:${CARD_W}px;height:${CARD_H}px;padding:22px;background:var(--wood);box-shadow:inset 0 0 0 4px var(--wood-deep)}
.board{height:100%;background:${boardBg("var(--board)")};box-shadow:inset 0 0 0 4px var(--wood-deep),inset 0 0 90px rgba(0,0,0,.34);border-radius:3px;padding:46px 54px 50px}
#in{height:100%;display:flex;flex-direction:column;gap:calc(var(--k)*30px + var(--xs,0px))}
#in>*{flex:none}

/* 머리: 연수 이름 · 회차 · 주 대상 · 주제 */
.series{font-size:30px;color:var(--chalk-soft);letter-spacing:.01em}
.top{display:flex;align-items:center;gap:16px;margin-top:20px}
.chip{display:inline-block;background:var(--yellow);color:var(--on-yellow);font-weight:800;font-size:calc(var(--k)*44px);line-height:1;padding:.36em .5em .34em;border-radius:6px;white-space:nowrap}
.who{display:inline-flex;align-items:stretch;border:3px solid var(--chalk);border-radius:6px;font-size:calc(var(--k)*30px);font-weight:700;line-height:1;white-space:nowrap}
.who>span{background:var(--chalk);color:var(--board-deep);padding:.42em .5em}
.who b{font-weight:700;padding:.42em .56em}
h1{font-weight:700;line-height:1.12;letter-spacing:-.015em;margin-top:calc(var(--k)*18px);text-wrap:balance}
h1.s1{font-size:calc(var(--k)*88px)}
h1.s2{font-size:calc(var(--k)*74px)}
h1.s3{font-size:calc(var(--k)*62px)}

/* 오늘의 한 문장 */
.tab{display:inline-block;background:var(--yellow);color:var(--on-yellow);font-weight:800;font-size:calc(var(--k)*30px);line-height:1;padding:.42em .56em .4em;border-radius:5px}
.one p{font-size:calc(var(--k)*54px);line-height:1.36;letter-spacing:-.012em;margin-top:calc(var(--k)*18px);text-wrap:balance}

/* 핵심 4가지 */
.rule{display:flex;align-items:center;gap:18px;font-size:calc(var(--k)*30px);font-weight:700;color:var(--chalk-soft)}
.rule::after{content:"";flex:1;height:0;border-top:3px solid var(--chalk-line)}
.pts ol{margin-top:calc(var(--k)*20px);display:grid;gap:calc(var(--k)*22px + var(--xp,0px))}
.pts li{display:grid;grid-template-columns:calc(var(--k)*66px) minmax(0,1fr);gap:calc(var(--k)*22px);align-items:start}
.n{display:flex;align-items:center;justify-content:center;width:calc(var(--k)*66px);height:calc(var(--k)*66px);background:var(--yellow);color:var(--on-yellow);border-radius:6px;font-size:calc(var(--k)*42px);font-weight:800;line-height:1}
.pts h3{font-size:calc(var(--k)*45px);font-weight:700;line-height:1.26;letter-spacing:-.012em;padding-top:calc(var(--k)*4px);text-wrap:balance}
.l{font-size:calc(var(--k)*40px);line-height:1.4;color:var(--line);margin-top:calc(var(--k)*8px);text-wrap:balance}
.l.sub{font-size:calc(var(--k)*35px);color:var(--dim);margin-top:calc(var(--k)*4px)}
.mk{display:inline-block;width:.78em;height:.78em;vertical-align:-.06em;margin-right:.3em}
.mk-x{color:var(--red-chalk)}.mk-o{color:var(--blue-chalk)}.mk-c{color:var(--yellow)}
.ar{display:inline-block;width:.72em;height:.44em;vertical-align:.08em;margin:0 .36em;color:var(--chalk-soft)}
.nx{position:relative;padding-left:1.14em;margin-left:.08em}
.nx>.ar{position:absolute;left:0;top:.48em;margin:0}
.dot{margin-left:.34em;color:var(--chalk-soft)}
.num{display:inline-block;margin-right:.9em;white-space:nowrap}
.num b{font-weight:800;color:var(--yellow)}
.field{display:inline-block;border:2.5px solid var(--chalk-soft);border-radius:5px;font-size:.82em;line-height:1;padding:.3em .42em;margin-right:.5em;vertical-align:.08em;color:var(--chalk-soft)}

/* 오늘의 금지어: 크림색 쪽지 */
.ban{position:relative;background:var(--note);color:var(--note-ink);border-radius:6px;box-shadow:0 12px 0 rgba(0,0,0,.28);padding:calc(var(--k)*30px) 38px calc(var(--k)*34px)}
.ban h2{display:inline-block;background:var(--note-ink);color:var(--note);font-size:calc(var(--k)*30px);font-weight:700;line-height:1;padding:.44em .58em;border-radius:5px}
.stamp{position:absolute;top:calc(var(--k)*24px);right:32px;border:4px solid var(--red);color:var(--red);font-size:calc(var(--k)*30px);font-weight:800;line-height:1;padding:.36em .46em;border-radius:8px;transform:rotate(4deg)}
.ban ul{margin-top:calc(var(--k)*20px);display:grid;gap:calc(var(--k)*10px)}
.ban li{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:.1em;font-size:calc(var(--k)*40px);line-height:1.36}
.ban del{text-decoration:line-through;text-decoration-color:var(--red);text-decoration-thickness:.09em}
.ban .to{display:inline-flex;align-items:baseline}
.ban .ar{color:var(--note-soft);align-self:center}
.ban mark{background:linear-gradient(transparent 52%,var(--yellow) 52%,var(--yellow) 94%,transparent 94%);color:inherit;font-weight:800;padding:0 .08em}
.ban strong{color:inherit}
.ban ul.names{display:flex;flex-wrap:wrap;gap:calc(var(--k)*6px) calc(var(--k)*36px)}
.ban .kind{margin-top:calc(var(--k)*16px);display:flex;flex-wrap:wrap;align-items:center;gap:.2em .5em;font-size:calc(var(--k)*36px);line-height:1.36}
.ban .tag{display:inline-block;white-space:nowrap;background:var(--yellow);color:var(--note-ink);font-size:calc(var(--k)*30px);font-weight:700;line-height:1;padding:.42em .56em;border-radius:5px}
.ban .kind strong{background:linear-gradient(transparent 52%,var(--yellow) 52%,var(--yellow) 94%,transparent 94%);font-weight:800;padding:0 .08em}
`;

function lineHtml(l) {
  switch (l.kind) {
    case "text":
      return `<p class="l">${flat(l.text, l.mark ? ICON[l.mark] : "")}</p>`;
    case "sub":
      return `<p class="l sub">${flat(l.text)}</p>`;
    case "pair":
      // 뒤 칸은 화살표와 한 덩어리: 한 줄에 안 들어오면 화살표째 다음 줄로 간다
      return `<p class="l"><span class="sg">${flat(l.from)}</span> <span class="sg nx">${ICON.arrow}${flat(l.to)}</span></p>`;
    case "chain": {
      const last = l.items.length - 1;
      const items =
        l.sep === "dot"
          ? l.items.map((t, i) => `<span class="sg">${flat(t)}${i < last ? `<span class="dot">·</span>` : ""}</span>`)
          : l.items.map((t, i) => `<span class="sg${i ? " nx" : ""}">${i ? ICON.arrow : ""}${flat(t)}</span>`);
      return `<p class="l">${items.join(" ")}</p>`;
    }
    case "nums":
      return `<p class="l">${l.items.map((i) => `<span class="num">${rich(i.label)} <b>${esc(i.value)}${rich(i.unit)}</b></span>`).join("")}</p>`;
    case "form":
      return `<p class="l">${flat(l.value, `<span class="field">${rich(l.label)}</span>`)}</p>${l.hint ? `<p class="l sub">${flat(l.hint)}</p>` : ""}`;
    default:
      throw new Error(`모르는 줄: ${l.kind}`);
  }
}

/** 주제 글자 수에 맞춘 크기(한 줄에 들어오게). */
const titleSize = (title) => {
  const n = String(title).replace(/\*\*|\s*\n\s*/g, " ").trim().length;
  return n <= 9 ? "s1" : n <= 12 ? "s2" : "s3";
};

/**
 * 글이 한 화면에 꼭 맞게 글자 크기를 고른다: 큰 것부터 줄여 가며 넘치지 않는 첫 크기.
 * 가장 작은 크기에서도 넘치면 data-fit="over" 로 남긴다(만드는 쪽에서 멈춘다).
 */
const fitScript = (maxK) => `window.__fit = (async () => {
  const root = document.documentElement, box = document.getElementById("in");
  const weights = ["500", "700", "800"];
  // 글꼴이 다 실린 뒤에 잰다(대신 뜬 글꼴로 재면 크기가 어긋난다)
  await Promise.all(weights.map((w) => document.fonts.load(w + " 40px A2Z", "가a1")));
  await document.fonts.ready;
  let k = ${maxK}, ok = false;
  for (; k > ${MIN_K} - 0.005; k -= 0.01) { root.style.setProperty("--k", k.toFixed(2)); if (box.scrollHeight <= box.clientHeight) { ok = true; break; } }
  if (!ok) k = ${MIN_K};
  // 남는 높이는 칸 사이에 나눈다: 큰 칸 사이에 한 몫, 핵심 사이에 반 몫 (금지어 쪽지는 늘 맨 아래에 닿는다)
  const slack = Math.max(0, box.getBoundingClientRect().bottom - box.lastElementChild.getBoundingClientRect().bottom);
  const big = box.children.length - 1, small = document.querySelectorAll(".pts li").length - 1;
  const share = Math.floor((slack / (big + small * 0.5)) * 10) / 10;
  root.style.setProperty("--xs", share + "px");
  root.style.setProperty("--xp", share * 0.5 + "px");
  if (box.scrollHeight > box.clientHeight) { root.style.setProperty("--xs", "0px"); root.style.setProperty("--xp", "0px"); }
  const px = (sel) => Math.min(...[...document.querySelectorAll(sel)].map((el) => parseFloat(getComputedStyle(el).fontSize)));
  const res = {
    k: Number(k.toFixed(2)),
    fit: ok ? "ok" : "over",
    over: Math.max(0, box.scrollHeight - box.clientHeight),
    fonts: weights.every((w) => document.fonts.check(w + " 40px A2Z")) ? "ok" : "missing",
    body: px(".l:not(.sub), .one p, .pts h3, .ban li"),
    small: px(".l, .tab, .rule, .who, .ban h2, .stamp, .series, .tag, .kind"),
  };
  Object.assign(root.dataset, res);
  return res;
})();`;

/**
 * 카드에는 한 문장과 핵심만 싣는다(그만큼 글자를 키운다). banned: true 이면 「오늘의 금지어」 쪽지도 넣는다(비교용 견본).
 */
export function cardHtml(data, { L, fontBase, banned: withBanned = false }) {
  const points = data.points
    .map((p) => `<li><span class="n">${p.no}</span><div><h3>${flat(p.title)}</h3>${p.lines.map(lineHtml).join("")}</div></li>`)
    .join("\n");
  // 바꿀 말이 있는 낱말은 줄 긋고 → 바꿀 말. 원문에 바꿀 말이 없는 이름은 줄만 긋고 갈래와 한마디를 붙인다(영상 장면과 같게)
  const namesOnly = data.banned.every((w) => !w.to);
  const banned = data.banned
    .map((w) => `<li><del>${line(w.from)}</del>${w.to ? `<span class="to">${ICON.arrow}<mark>${line(w.to)}</mark></span>` : ""}</li>`)
    .join("\n");
  const bannedKind =
    data.bannedLabel || data.bannedNote
      ? `\n  <p class="kind">${data.bannedLabel ? `<span class="tag">${esc(data.bannedLabel)}</span>` : ""}${data.bannedNote ? `<span class="say">${line(data.bannedNote)}</span>` : ""}</p>`
      : "";
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<title>${esc(`${L.episode(data.no)} ${L.card}`)}</title>
<style>${css(fontBase)}</style>
</head>
<body>
<div class="card"><div class="board"><div id="in">
<header>
  <p class="series">${esc(L.series)}</p>
  <div class="top"><span class="chip">${esc(L.episode(data.no))}</span><span class="who"><span>${esc(L.audience)}</span><b>${flat(data.audience)}</b></span></div>
  <h1 class="${titleSize(data.title)}">${flat(data.title)}</h1>
</header>
<section class="one">
  <h2 class="tab">${esc(L.oneLine)}</h2>
  <p>${flat(data.shortLine)}</p>
</section>
<section class="pts">
  <h2 class="rule">${esc(L.points(data.points.length))}</h2>
  <ol>
${points}
  </ol>
</section>
${
  withBanned
    ? `<section class="ban">
  <h2>${esc(L.banned)}</h2>
  <span class="stamp">${esc(L.stamp)}</span>
  <ul${namesOnly ? ' class="names"' : ""}>
${banned}
  </ul>${bannedKind}
</section>`
    : ""
}
</div></div></div>
<script>${fitScript(withBanned ? MAX_K : MAX_K_OPEN)}</script>
</body>
</html>
`;
}
