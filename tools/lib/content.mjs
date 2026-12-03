// 회차 문구를 회차 자료(content/epNN.ts)에서 그대로 읽어 온다. 손으로 옮겨 적지 않는다.
// 읽기만 한다. content/ 는 고치지 않는다.
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
/** 프로젝트 맨 위 폴더(~/Claude/saenggibu-yeonsu) */
export const PROJECT = path.resolve(here, "../../..");
/** 사이트 폴더(site/) */
export const SITE = path.resolve(here, "../..");

/**
 * 사이트에 쓰는 것만 추린다.
 * - 회차 번호 · 주제(title) · 주 대상(audience) · 오늘의 한 문장(shortLine)
 * - 핵심: point 가 있는 장면의 title (같은 핵심 번호에 장면이 둘이면 제목도 둘, 같은 제목은 한 번만)
 * - 오늘의 금지어: banned 장면의 words. 바꿀 말이 없는 이름(to 없음)은 갈래(label)와 한마디(note)가 함께 온다
 */
function shape(ep) {
  const points = [];
  for (const scene of ep.scenes) {
    if (!scene.point || !scene.title) continue;
    let point = points.find((p) => p.no === scene.point);
    if (!point) {
      point = { no: scene.point, titles: [] };
      points.push(point);
    }
    if (!point.titles.includes(scene.title)) point.titles.push(scene.title);
  }
  points.sort((a, b) => a.no - b.no);

  const bannedScenes = ep.scenes.filter((scene) => scene.kind === "banned");
  const banned = bannedScenes.flatMap((scene) => scene.words.map((w) => ({ from: w.from, to: w.to ?? null })));

  return {
    no: ep.no,
    title: ep.title,
    audience: ep.audience,
    shortLine: ep.shortLine,
    points,
    banned,
    bannedLabel: bannedScenes.find((scene) => scene.label)?.label ?? null,
    bannedNote: bannedScenes.find((scene) => scene.note)?.note ?? null,
  };
}

export async function loadEpisodes() {
  const mod = await import(pathToFileURL(path.join(PROJECT, "content/index.ts")).href);
  return mod.EPISODES.map(shape).sort((a, b) => a.no - b.no);
}

/** 회차 자료를 손대지 않은 그대로(요약 카드가 장면 안의 문구를 자리로 찾아 쓸 때). */
export async function loadRawEpisodes() {
  const mod = await import(pathToFileURL(path.join(PROJECT, "content/index.ts")).href);
  return [...mod.EPISODES].sort((a, b) => a.no - b.no);
}
