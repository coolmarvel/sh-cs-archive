import { expect, it } from "vitest";
import { args } from "../the-shell-cuts-at-spaces/shell";
import { LINES, stagesOf } from "./frames";

const texts = (line: string, shell = {}) =>
  Object.fromEntries(
    Object.entries(stagesOf(line, shell)).map(([k, all]) => [k, all.map((w) => w.text)]),
  );

it("한 줄이 다섯 단계를 지나 인자가 된다", () => {
  const shell = { vars: { opt: "-l -h" }, names: ["a.txt", "b.txt", "my dir"] };
  const all = texts(LINES.whole.line, shell);
  expect(all.split).toEqual(["ls", "$opt", "*.txt", '"my dir"']);
  expect(all.value).toEqual(["ls", "-l -h", "*.txt", '"my dir"']);
  expect(all.again).toEqual(["ls", "-l", "-h", "*.txt", '"my dir"']);
  expect(all.names).toEqual(["ls", "-l", "-h", "a.txt", "b.txt", '"my dir"']);
  expect(all.quotes).toEqual(args(LINES.whole.line, shell));
});

it("중괄호는 값보다 먼저 펴서 {1..$n} 은 그대로 남는다", () => {
  expect(texts("echo {1..3}").brace).toEqual(["echo", "1", "2", "3"]);
  const all = texts(LINES.brace.line, { vars: { n: "3" } });
  expect([all.brace[1], all.value[1], all.quotes[1]]).toEqual(["{1..$n}", "{1..3}", "{1..3}"]);
});

it("값 속의 따옴표는 끊는 것을 막지 못하고 지워지지도 않는다", () => {
  const all = texts("ls $opts", { vars: { opts: '-l "my dir"' } });
  expect(all.quotes).toEqual(["ls", "-l", '"my', 'dir"']);
  expect(texts(LINES.inside.line).quotes).toEqual(["ls", "-l", "my dir"]);
});
