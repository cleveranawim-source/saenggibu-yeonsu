// 요약 카드에 실을 글을 회차 자료에서 자리로 찾아 온다(글자 그대로). 카드 만들기와 대조가 함께 쓴다.
import { PICKS } from "../../src/card-picks.mjs";

/** "rows[0].nodes" 같은 자리를 따라가 값을 찾는다. 없으면 멈춘다. */
function at(obj, where, ctx) {
  let cur = obj;
  for (const key of where.match(/[^.[\]]+/g) ?? []) {
    cur = cur?.[/^\d+$/.test(key) ? Number(key) : key];
    if (cur === undefined || cur === null) throw new Error(`${ctx}: 회차 자료에 '${where}' 자리가 없습니다(회차 자료가 바뀌었으면 site/src/card-picks.mjs 를 맞춰 주세요)`);
  }
  return cur;
}
const str = (v, ctx) => {
  if (typeof v !== "string" || !v.trim()) throw new Error(`${ctx}: 글이 아닙니다`);
  return v;
};

/** 표시: 자리이면 찾아 오고("o"·"x"), 낱말이면 그대로("o"·"x"·"check"). */
function markOf(scene, mark, ctx) {
  if (!mark) return null;
  if (["o", "x", "check"].includes(mark)) return mark;
  let cur = scene;
  for (const key of mark.match(/[^.[\]]+/g) ?? []) cur = cur?.[/^\d+$/.test(key) ? Number(key) : key];
  return cur === "o" || cur === "x" ? cur : null;
}

function line(scene, part, ctx) {
  switch (part.kind) {
    case "text":
      return { kind: "text", text: str(at(scene, part.at, ctx), ctx), mark: markOf(scene, part.mark, ctx) };
    case "sub":
      return { kind: "sub", text: str(at(scene, part.at, ctx), ctx) };
    case "pair":
      return { kind: "pair", from: str(at(scene, part.from, ctx), ctx), to: str(at(scene, part.to, ctx), ctx) };
    case "chain":
      return {
        kind: "chain",
        // 나란한 낱말(tiles)은 화살표 없이, 순서(chain)·경로(path)는 화살표로 잇는다 — 영상 장면과 같게
        sep: scene.look === "tiles" ? "dot" : "arrow",
        items: at(scene, part.at, ctx).map((n) => str(n.text, ctx)),
      };
    case "nums":
      return {
        kind: "nums",
        items: part.which.map((i) => {
          const it = at(scene, `${part.at}[${i}]`, ctx);
          return { label: str(it.label, ctx), value: str(it.value, ctx), unit: str(it.unit, ctx) };
        }),
      };
    case "form": {
      const row = at(scene, part.at, ctx);
      return { kind: "form", label: str(row.label, ctx), value: str(row.value, ctx), hint: row.hint ? str(row.hint, ctx) : null };
    }
    default:
      throw new Error(`${ctx}: 모르는 종류 ${part.kind}`);
  }
}

/** 줄에 들어 있는 글(대조용). */
export const stringsOf = (l) =>
  ({
    text: () => [l.text],
    sub: () => [l.text],
    pair: () => [l.from, l.to],
    chain: () => l.items,
    nums: () => l.items.flatMap((i) => [i.label, i.value, i.unit]),
    form: () => [l.label, l.value, ...(l.hint ? [l.hint] : [])],
  })[l.kind]();

/** 한 회차의 카드 자료. */
export function cardData(ep) {
  const picks = PICKS[ep.no];
  if (!picks) throw new Error(`${ep.no}회차: site/src/card-picks.mjs 에 고른 자리가 없습니다`);
  const numbers = [...new Set(ep.scenes.filter((s) => s.point).map((s) => s.point))].sort((a, b) => a - b);
  const points = numbers.map((no) => {
    const pick = picks[no];
    const ctx = `${ep.no}회차 핵심 ${no}`;
    if (!pick) throw new Error(`${ctx}: 고른 자리가 없습니다`);
    const scenes = ep.scenes.filter((s) => s.point === no);
    const scene = scenes[pick.scene ?? 0];
    if (!scene) throw new Error(`${ctx}: 장면 ${pick.scene ?? 0} 이(가) 없습니다`);
    return { no, title: str(scene.title, ctx), lines: pick.lines.map((p) => line(scene, p, ctx)) };
  });
  // 바꿀 말이 없는 이름(to 없음)은 갈래(label)와 한마디(note)가 함께 온다
  const bannedScenes = ep.scenes.filter((s) => s.kind === "banned");
  const banned = bannedScenes.flatMap((s) => s.words.map((w) => ({ from: w.from, to: w.to ?? null })));
  const bannedLabel = bannedScenes.find((s) => s.label)?.label ?? null;
  const bannedNote = bannedScenes.find((s) => s.note)?.note ?? null;
  return { no: ep.no, slug: ep.slug, title: ep.title, audience: ep.audience, shortLine: ep.shortLine, points, banned, bannedLabel, bannedNote };
}
