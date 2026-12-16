// 레슨 절 제목의 앵커 id. MDX 의 h2, h3 부품과 빌드 시 목차 추출이 같은 규칙을 써야 검색 결과가 그 절로 이동한다.
export function headingId(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
}

/**
 * 제목의 보이는 글자: 코드 표시, 강조 짝, 역슬래시 이스케이프만 지운다.
 * 이름 속 밑줄(lock_timeout)과 짝 없는 별표(count(*))는 본문에도 그대로 보이므로 남긴다.
 * headingId 는 이 기호를 모두 빼므로 앵커 id 는 여기 규칙과 상관없이 같다.
 */
export function headingText(markdown: string): string {
  return markdown
    .split(/(`[^`]+`)/)
    .map((part, i) =>
      i % 2
        ? part.slice(1, -1)
        : part
            .replace(/(\*{1,2})(?=\S)([^*]*[^*\s])\1/g, "$2")
            .replace(/(?<![\p{L}\p{N}_])_(?=\S)([^_]*[^_\s])_(?![\p{L}\p{N}_])/gu, "$1")
            .replace(/\\([\\`*_{}<>[\]()#+\-.!|])/g, "$1"),
    )
    .join("")
    .trim();
}
