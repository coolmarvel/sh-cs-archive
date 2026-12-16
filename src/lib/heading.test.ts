import { describe, expect, it } from "vitest";
import { headingId, headingText } from "./heading";

describe("절 제목의 보이는 글자 (CASE-331)", () => {
  it("이름 속 밑줄과 짝 없는 별표는 남긴다", () => {
    for (const text of [
      "기다리는 모습 보기: pg_stat_activity 와 pg_locks",
      "동기로 켜기: synchronous_standby_names",
      "조인과 함께: count(*) 와 count(열)",
      "함정: * 로 시작하면 AND 가 된다",
      "REG_MULTI_SZ 와 tcp_rmem, tcp_wmem",
    ])
      expect(headingText(text)).toBe(text);
  });
  it("코드 표시와 강조 짝, 이스케이프는 지운다", () => {
    expect(headingText("`a_b` 와 **굵게**, *기울임*, _밑줄_")).toBe("a_b 와 굵게, 기울임, 밑줄");
    expect(headingText("`count(*)` 와 `*p`")).toBe("count(*) 와 *p");
    expect(headingText("a\\_b 와 \\*")).toBe("a_b 와 *");
  });
  it("앵커 id 는 기호를 남기든 지우든 같다 (이미 나간 링크가 깨지지 않는다)", () => {
    expect(headingId(headingText("바쁜 표에는 lock_timeout 을 먼저"))).toBe(
      "바쁜-표에는-locktimeout-을-먼저",
    );
    expect(headingId(headingText("함정: * 로 시작하면"))).toBe("함정-로-시작하면");
  });
});
