// 요약 카드: 핵심마다 제목 아래 붙일 문구를 '어디서 가져올지'만 적는다.
// 문구 자체는 여기에 적지 않는다. 회차 자료(content/epNN.ts)의 그 자리에서 글자 그대로 읽어 온다.
// 회차 자료가 고쳐지면 카드도 따라 바뀌고, 자리가 없어지면 만들 때 멈춘다.
//
// 자리는 그 핵심 장면 안에서의 위치다. 예) "items[0].text" = 그 장면 첫 줄의 글.
// 한 핵심에 장면이 둘이면 scene 으로 고른다(0 = 첫 장면, 적지 않으면 0).

/** 글 한 줄. mark 는 그 줄 앞의 표시: 자리("items[0].mark")이거나, O/X 장면처럼 칸이 곧 표시이면 "o" · "x". */
const text = (at, mark) => ({ kind: "text", at, mark });
/** 곁말(작은 글씨). */
const sub = (at) => ({ kind: "sub", at });
/** 갈래: 앞 칸 → 뒤 칸. */
const pair = (from, to) => ({ kind: "pair", from, to });
/** 이어지는 칸들(순서·경로·나란한 낱말). 칸 사이 표시는 그 장면의 모양(look)을 따른다. */
const chain = (at) => ({ kind: "chain", at });
/** 숫자 기준: 이름 + 숫자 + 단위. */
const nums = (at, which) => ({ kind: "nums", at, which });
/** 서식 칸: 칸 이름 + 값 + 도움말. */
const form = (at) => ({ kind: "form", at });

export const PICKS = {
  1: {
    1: { lines: [text("items[0].text", "items[0].mark")] },
    2: {
      lines: [
        text("root.children[0].node.children[1].node.text", "root.children[0].node.children[1].node.mark"),
        sub("root.children[0].node.children[1].node.sub"),
      ],
    },
    3: { lines: [text("rows[0].o", "o")] },
    4: { lines: [text("note.text")] },
  },
  2: {
    1: { lines: [text("points[1].text", "points[1].mark")] },
    2: {
      lines: [
        pair("root.children[0].node.text", "root.children[0].node.children[0].node.text"),
        pair("root.children[1].node.text", "root.children[1].node.children[0].node.text"),
      ],
    },
    3: { lines: [text("items[0].text", "items[0].mark")] },
    4: { lines: [text("rows[1].hint")] },
  },
  3: {
    1: { lines: [text("points[1].text", "points[1].mark")] },
    2: { lines: [text("lead.text")] },
    3: { lines: [text("items[1].text")] },
    4: { lines: [text("rows[1].x", "x")] },
  },
  4: {
    1: { lines: [text("note.text")] },
    2: { lines: [text("points[1].text", "points[1].mark")] },
    3: { lines: [pair("rows[0].label", "rows[0].result")] },
    4: { lines: [text("items[0].text", "items[0].mark")] },
  },
  5: {
    1: { lines: [text("points[1].text")] },
    2: { lines: [nums("items", [0, 1])] },
    3: { lines: [text("items[2].text", "items[2].mark")] },
    4: { lines: [chain("rows[0].nodes")] },
  },
  6: {
    1: { lines: [text("rows[0].x", "x")] },
    2: { lines: [text("items[1].text")] },
    3: { lines: [text("lead.text"), chain("rows[0].nodes")] },
    4: { lines: [text("items[0].text")] },
  },
  7: {
    1: { lines: [text("points[1].text")] },
    2: { lines: [text("note.text")] },
    3: { lines: [text("rows[0].x", "x")] },
    4: { lines: [text("rows[0].o", "o")] },
  },
  8: {
    1: { lines: [text("items[1].text")] },
    2: { lines: [text("note.text")] },
    3: { lines: [form("rows[3]")] },
    4: { lines: [text("items[0].text", "items[0].mark")] },
  },
  9: {
    1: { lines: [text("items[1].text")] },
    2: { lines: [text("lead.text"), chain("rows[0].nodes")] },
    3: { lines: [text("items[0].text", "items[0].mark")] },
    4: { lines: [text("lead.text")] },
  },
  10: {
    1: { lines: [text("lead.text")] },
    2: { lines: [text("items[1].text")] },
    3: { lines: [chain("rows[0].nodes")] },
    4: { lines: [text("items[0].text", "check")] },
  },
};
