import { expect, it } from "vitest";
import { hex } from "@/lib/bytes";
import { NEW, OLD, TWO, VALUES, readOld, tagged, write } from "./frames";

const text = (bytes: readonly number[]) => bytes.map(hex).join(" ");
const line = (fields: Parameters<typeof write>[0]) => write(fields).flatMap((p) => p.bytes);

it("자리로만 적으면 칸 하나가 끼어들 때 나이가 도시의 바이트로 읽힌다", () => {
  expect(text(line(OLD))).toBe("03 4B 69 6D 00 00 00 14");
  expect(readOld(line(OLD))).toMatchObject({ name: "Kim", age: VALUES.age });
  expect(text(line(NEW))).toBe("03 4B 69 6D 05 53 65 6F 75 6C 00 00 00 14");
  expect(readOld(line(NEW))).toMatchObject({ name: "Kim", age: 89351535 });
});

it("번호표를 붙인 바이트는 형식 문서의 규칙대로다", () => {
  expect(TWO.map((t) => text(tagged(t)))).toEqual([
    "0A 03 4B 69 6D",
    "10 14",
    "1A 05 53 65 6F 75 6C",
  ]);
});
