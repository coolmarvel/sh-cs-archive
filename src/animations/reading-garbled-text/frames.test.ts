import { expect, it } from "vitest";
import { decode, hex, utf8 } from "@/lib/bytes";
import {
  AGAIN,
  EUC_WORD,
  KOREAN,
  KOREAN_BYTES,
  LATIN,
  LATIN_LETTERS,
  PATTERNS,
  SAVED,
  UNREAD,
  WORD,
  WORD_BYTES,
} from "./frames";

it("'안녕' 의 여섯 바이트는 서유럽 표에서 글자 여섯이 되고, 같은 표로 되돌아온다", () => {
  expect(WORD_BYTES.map(hex).join(" ")).toBe("EC 95 88 EB 85 95");
  expect(LATIN_LETTERS.join("")).toBe("ì•ˆë…•");
  const back = LATIN_LETTERS.map((c) => {
    for (let b = 0; b < 256; b++) if (decode([b], LATIN) === c) return b;
    return -1;
  });
  expect(back).toEqual([...WORD_BYTES]);
  expect(decode(back, "utf-8")).toBe(WORD);
});

it("'가나다' 는 읽지 못한 표시 여섯이 되고, 저장하면 占쏙옙 셋이 된다", () => {
  expect(decode(KOREAN_BYTES, "euc-kr")).toBe(KOREAN);
  expect(UNREAD.join("")).toBe("\ufffd".repeat(6));
  expect(SAVED.map(hex).join(" ")).toBe("EF BF BD ".repeat(6).trim());
  expect(AGAIN.join("")).toBe("占쏙옙".repeat(3));
  for (const b of KOREAN_BYTES) expect(SAVED).not.toContain(b);
});

it("적어 둔 무늬는 표로 읽은 것과 같다. 셋째만은 Node 가 다르게 건너뛰어 브라우저에서 확인했다", () => {
  expect(decode(EUC_WORD, "euc-kr")).toBe(WORD);
  const unread = decode(EUC_WORD, "utf-8");
  expect(PATTERNS.map((p) => p.seen).filter((_, i) => i !== 2)).toEqual([
    decode(WORD_BYTES, LATIN),
    decode(EUC_WORD, LATIN),
    unread,
    decode(utf8(unread), "euc-kr"),
  ]);
});
