import { expect, it } from "vitest";
import { NAME, PLAIN, QUOTED, WAYS, wordsOf } from "./frames";
import { args, bare, cut, filled, named, read, typed } from "./shell";

const shell = {
  vars: { file: NAME, star: "*.txt", HOME: "/home/mia" },
  names: ["b.txt", "a.txt", ".old.txt", "my file.txt", "sub/d.txt"],
};

it("빈칸에서 끊고, 따옴표와 역슬래시가 빈칸을 지키고, 붙은 조각은 한 낱말이다", () => {
  expect(args(PLAIN)).toEqual(["cp", "my", "file.txt", "backup"]);
  expect(args(QUOTED)).toEqual(["cp", NAME, "backup"]);
  for (const way of WAYS) expect(args(way)).toEqual([NAME]);
  expect(args("a   b")).toEqual(["a", "b"]);
  expect(args(`"" x ''`)).toEqual(["", "x", ""]);
});

it("읽은 데까지만 끊는다", () => {
  const at = (quoted: boolean, upto: number) => wordsOf({ kind: "cut", quoted, upto, ran: false });
  expect(at(false, 6)).toEqual(["cp", "my"]);
  expect(at(false, 15)).toEqual(["cp", "my", "file.txt"]);
  expect(at(true, 4)).toEqual(["cp"]);
  expect(at(true, 16)).toEqual(["cp", NAME]);
});

it("닫히지 않은 따옴표를 알린다", () => {
  expect(read("echo 'it's ok'").open).toBe("'");
  expect(read(`echo "it's ok"`).open).toBe("");
});

it("값은 펼친 뒤에 다시 끊기고, 따옴표 안에서는 끊기지 않는다", () => {
  expect(args("rm $file", shell)).toEqual(["rm", "my", "file.txt"]);
  expect(args('rm "$file"', shell)).toEqual(["rm", NAME]);
  expect(args("rm '$file' \\$file", shell)).toEqual(["rm", "$file", "$file"]);
  expect(args("x $none y", shell)).toEqual(["x", "y"]);
  expect(args('x "$none" y', shell)).toEqual(["x", "", "y"]);
});

it("별표는 이름으로 바뀐다. 숨은 파일과 폴더 안쪽에는 걸리지 않고, 걸리는 것이 없으면 그대로다", () => {
  expect(args("rm *.txt", shell)).toEqual(["rm", "a.txt", "b.txt", NAME]);
  expect(args("rm '*.txt' \"*.txt\" \\*.txt", shell)).toEqual(["rm", "*.txt", "*.txt", "*.txt"]);
  expect(args("rm *.log ?.txt", shell)).toEqual(["rm", "*.log", "a.txt", "b.txt"]);
  expect(args("rm sub/*.txt .*", shell)).toEqual(["rm", "sub/d.txt", ".old.txt"]);
  expect(args('ls $star "$star"', shell)).toEqual(["ls", "a.txt", "b.txt", NAME, "*.txt"]);
});

it("물결표는 따옴표 밖의 맨 앞에서만 집이 된다", () => {
  expect(args('~/x "~/x" a~ ~', shell)).toEqual(["/home/mia/x", "~/x", "a~", "/home/mia"]);
});

it("다섯 단계를 따로 불러도 같다", () => {
  const words = named(cut(filled(typed('ls $file "$file" *.txt'), shell)), shell);
  expect(bare(words)).toEqual(args('ls $file "$file" *.txt', shell));
});
