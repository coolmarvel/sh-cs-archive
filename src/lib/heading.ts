// 레슨 절 제목의 앵커 id. MDX 의 h2, h3 부품과 빌드 시 목차 추출이 같은 규칙을 써야 검색 결과가 그 절로 이동한다.
export function headingId(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
}

/** 제목에 쓴 인라인 마크다운 기호(`, *, _)를 지운 보이는 글자 */
export function headingText(markdown: string): string {
  return markdown.replace(/[`*_]/g, "").trim();
}
