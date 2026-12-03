// 시안이 함께 쓰는 조각: 글꼴 선언, 영상·움짤 태그, 작은 그림.
import { esc, plain, rich } from "../tools/lib/html.mjs";

/** 에이투지체(영상과 같은 글꼴). 굵기마다 파일이 따로다. */
export const fontFaces = (fontBase) =>
  [
    ["A2Z-4Regular", 400],
    ["A2Z-5Medium", 500],
    ["A2Z-7Bold", 700],
    ["A2Z-8ExtraBold", 800],
  ]
    .map(
      ([file, weight]) =>
        `@font-face{font-family:"A2Z";src:url("${fontBase}${file}.woff2") format("woff2");font-weight:${weight};font-style:normal;font-display:swap}`,
    )
    .join("\n");

/** 영상에서 가져온 칠판 색(src/theme.ts 시안 b). */
export const TOKENS = `
  --board:#215443; --board-deep:#183F31; --board-lift:#2B6651;
  --chalk:#F7F4E8; --chalk-soft:#BCD2C3; --chalk-line:rgba(247,244,232,.3);
  --yellow:#FFE27A; --on-yellow:#1D4636;
  --note:#FFF7DC; --note-ink:#20302A; --note-soft:#5F6C63; --note-line:#E4DAB6;
  --wood:#A8774A; --wood-deep:#7C5632;
  --red:#D8432C; --red-chalk:#FF9384; --blue-chalk:#9AD8FF;
  --font:"A2Z","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;
`;

/** 칠판 바탕(영상의 board() 와 같은 빛 번짐). */
export const boardBg = (base) =>
  `radial-gradient(ellipse at 28% 18%, rgba(255,255,255,.09), transparent 55%), radial-gradient(ellipse at 82% 88%, rgba(255,255,255,.06), transparent 50%), ${base}`;

export const RESET = `
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;font-family:var(--font);font-weight:500;word-break:keep-all;overflow-wrap:anywhere;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
h1,h2,h3,p,ol,ul,figure{margin:0;padding:0}
ol,ul{list-style:none}
a{color:inherit;text-decoration:none}
img,video{display:block;max-width:100%}
strong{font-weight:800}
.nb{white-space:nowrap}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}}
`;

export const mediaUrl = (ctx, item) => `${ctx.media}${item.file}?v=${item.v}`;

export function videoTag(ctx, ep) {
  const { video, poster } = ep.media;
  return `<video controls playsinline preload="metadata" width="1920" height="1080"${
    poster ? ` poster="${mediaUrl(ctx, poster)}"` : ""
  } aria-label="${esc(`${ctx.L.episode(ep.no)} ${plain(ep.title)} ${ctx.L.video}`)}"><source src="${mediaUrl(ctx, video)}" type="video/mp4"></video>`;
}

export function gifTag(ctx, ep) {
  return `<img src="${mediaUrl(ctx, ep.media.gif)}" width="720" height="1280" loading="lazy" decoding="async" alt="${esc(
    `${ctx.L.episode(ep.no)} ${ctx.L.gif}`,
  )}">`;
}

/** 요약 카드(1080×1920 그림). 누르면 그림만 크게 열린다(휴대폰에서 저장·확대하기 쉽게). */
export function cardTag(ctx, ep) {
  const src = mediaUrl(ctx, ep.media.card);
  return `<a href="${src}" target="_blank" rel="noopener"><img src="${src}" width="1080" height="1920" loading="lazy" decoding="async" alt="${esc(
    `${ctx.L.episode(ep.no)} ${ctx.L.card}`,
  )}"></a>`;
}

/** 재생 표시(동그라미 안 세모). */
export const playIcon = `<svg class="ico-play" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M16.5 12.8v14.4L28 20z" fill="currentColor"/></svg>`;

/** 화살표(선). dir: left | right */
export const arrowIcon = (dir = "right") =>
  `<svg class="ico-arrow" viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"${
    dir === "left" ? ' style="transform:scaleX(-1)"' : ""
  }><path d="M1 8h24M19 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** 이전·다음 회차. */
export const neighbors = (ctx, ep) => ({
  prev: ctx.episodes.find((e) => e.no === ep.no - 1) ?? null,
  next: ctx.episodes.find((e) => e.no === ep.no + 1) ?? null,
});

/**
 * 「오늘의 금지어」 쪽지 안쪽. 바꿀 말이 있는 낱말은 줄 긋고 → 바꿀 말.
 * 원문에 바꿀 말이 없는 이름은 줄만 긋고, 아래에 갈래(상호명·기관명)와 한마디를 붙인다 — 영상 장면과 같게.
 */
export function bannedHtml(ep) {
  const namesOnly = ep.banned.every((w) => !w.to);
  const items = ep.banned
    .map((w) => `<li><del>${rich(w.from)}</del>${w.to ? `<span class="to">${arrowIcon()}<mark>${rich(w.to)}</mark></span>` : ""}</li>`)
    .join("\n");
  const kind =
    ep.bannedLabel || ep.bannedNote
      ? `\n      <p class="kind">${ep.bannedLabel ? `<span class="tag">${esc(ep.bannedLabel)}</span>` : ""}${ep.bannedNote ? `<span class="say">${rich(ep.bannedNote)}</span>` : ""}</p>`
      : "";
  return `<ul${namesOnly ? ' class="names"' : ""}>\n${items}\n      </ul>${kind}`;
}
