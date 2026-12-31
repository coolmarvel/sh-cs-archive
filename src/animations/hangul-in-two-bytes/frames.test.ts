import { expect, it } from "vitest";
import { decode, hex } from "@/lib/bytes";
import { HAN, SENTENCE, WORD, bytesOf, pairs, readPair } from "./frames";

it("줄과 칸에 160 을 더하면 그 글자의 바이트다", () => {
  expect(bytesOf(HAN).map(hex).join(" ")).toBe("C7 D1");
  expect(decode(bytesOf(HAN), "euc-kr")).toBe("한");
});

it("적어 둔 바이트를 진짜 표로 읽으면 그 글자다", () => {
  for (const c of [...WORD.filter((w) => w.ks), ...SENTENCE])
    expect(decode(c.bytes, "euc-kr")).toBe(c.letter);
  // Node 의 euc-kr 표에는 CP949 가 더한 글자가 없다. iconv 와 CP949.TXT 에서 얻은 값이다
  expect(WORD[0]).toMatchObject({ letter: "똠", bytes: [0x8c, 0x63] });
  // 앞뒤 바이트가 모두 A1 이상인 것만 KS X 1001 이다
  for (const c of WORD) expect(c.bytes.every((b) => b >= 0xa1)).toBe(c.ks);
});

it("첫 바이트를 잃으면 뒤의 짝이 모두 어긋난다", () => {
  const read = (lost: 0 | 1) => pairs({ kind: "shift", lost, read: true }).map(readPair);
  expect(read(0)).toEqual(["돌", "아", "온", "다"]);
  expect(read(1)).toEqual(["뭬", "틸", "쨈", null]);
});
