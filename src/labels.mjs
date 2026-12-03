// 사이트에 직접 적는 글은 여기뿐이다. 회차 문구는 적지 않는다(회차 자료 content/epNN.ts 에서 읽는다).

/** 단추·메뉴 이름과 첫머리 안내. 회차 문구는 여기에 적지 않는다(회차 자료에서 읽는다). */
export const LABELS = {
  series: "2026 학년말 생기부 5분 연수",
  year: "2026 학년말",
  name: "생기부 5분 연수",
  archive: "다시 보기",
  schedule: "아침 5분씩 10회",
  notice: "명지중학교 2026 학년말 연수 자료이며, 일부는 우리 학교 기준입니다",
  episode: (no) => `${no}회차`,
  audience: "주 대상",
  oneLine: "오늘의 한 문장",
  points: (n) => `핵심 ${n}가지`,
  banned: "오늘의 금지어",
  stamp: "기재 금지",
  video: "영상",
  gif: "움짤 카드",
  card: "요약 카드",
  doc: "회차별 정리 문서",
  docOpen: "PDF 열기",
  soon: "준비 중",
  all: "전체 회차",
  prev: "이전 회차",
  next: "다음 회차",
};
