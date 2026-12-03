// 문구를 화면용으로 바꾸는 작은 도구. 글자는 바꾸지 않는다.

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/**
 * 회차 자료의 표기를 화면으로: **…** 는 굵게(강조), \n 은 줄바꿈.
 * 줄바꿈 앞에 빈칸을 하나 두어, 좁은 화면에서 줄바꿈을 끄더라도 낱말이 붙지 않게 한다.
 */
export const rich = (s) =>
  esc(s)
    .replace(/\*\*(.+?)\*\*/gs, "<strong>$1</strong>")
    // 가운뎃점(·)이 줄 첫머리로 떨어지지 않게: 앞 글자와 묶고, 줄은 점 뒤에서만 바뀌게 한다(글자는 그대로)
    .replace(/([가-힣A-Za-z0-9)])·/g, '<span class="nb">$1·</span><wbr>')
    .replace(/\n/g, " <br>");

/** 표기를 걷어낸 맨 글자(제목 표시줄 등). */
export const plain = (s) => String(s).replace(/\*\*/g, "").replace(/\s*\n\s*/g, " ");

export const pad2 = (n) => String(n).padStart(2, "0");
