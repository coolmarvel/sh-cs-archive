import { expect, it } from "vitest";
import { hex } from "@/lib/bytes";
import {
  fileBytes,
  found,
  interpreter,
  scenarios,
  splitAtLf,
  type GitState,
  type RunState,
} from "./frames";

it("같은 두 줄이 6바이트와 8바이트다", () => {
  expect(fileBytes("LF").map(hex).join(" ")).toBe("68 69 0A 79 6F 0A");
  expect(fileBytes("CRLF").map(hex).join(" ")).toBe("68 69 0D 0A 79 6F 0D 0A");
  expect(splitAtLf(fileBytes("LF"))).toEqual(["hi", "yo"]);
  expect(splitAtLf(fileBytes("CRLF"))).toEqual(["hi^M", "yo^M"]);
});

it("CRLF 로 저장한 첫 줄에서는 프로그램의 이름에 CR 이 붙는다", () => {
  const states = scenarios("ko")[1].frames.map((f) => f.state as RunState);
  expect(states.map(interpreter)).toEqual([
    "/bin/sh^M",
    "/bin/sh^M",
    "/bin/sh^M",
    "/bin/sh",
    "/bin/sh",
  ]);
  expect(states.map(found)).toEqual([false, false, false, true, true]);
});

it("저장소에는 언제나 LF 가 들어 있다", () => {
  for (const { state } of scenarios("en")[2].frames.slice(1))
    expect((state as GitState).store).toBe("LF");
});
