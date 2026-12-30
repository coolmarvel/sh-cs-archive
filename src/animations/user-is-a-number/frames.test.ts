import { describe as group, expect, it } from "vitest";
import { describe, nameOf, nextUid, scenarios } from "./frames";

group("사용자의 번호와 이름", () => {
  const people = [
    { uid: 0, name: "root" },
    { uid: 1001, name: "kim" },
  ];

  it("표에 있으면 이름, 없으면 번호 그대로", () => {
    expect(nameOf(people, 1001)).toBe("kim");
    expect(nameOf(people, 1002)).toBe("1002");
  });

  it("새 번호는 사람의 구간에서 가장 큰 것의 다음이다", () => {
    expect(nextUid(people)).toBe(1002);
    expect(nextUid([{ uid: 0, name: "root" }])).toBe(1000);
    expect(nextUid([...people, { uid: 65534, name: "nobody" }])).toBe(1002);
  });

  it("지운 번호를 다음 사람이 받으면 남은 파일의 임자가 된다", () => {
    const last = scenarios("en")[2].frames.map(({ state }) => describe(state));
    expect(last[1]).toBe("userdel lee | 0=root 1001=kim | report.txt 1001 kim | pay.txt 1002 1002");
    expect(last[3]).toBe(
      "ls -l | 0=root 1001=kim 1002=park | report.txt 1001 kim | pay.txt 1002 park",
    );
    expect(last[5]).toContain("pay.txt 0 root");
  });
});
