import { describe as group, expect, it } from "vitest";
import { ENTERS, meant, reach, scenarios } from "./frames";

const [only, inside, recursive] = scenarios("ko").map(({ frames }) =>
  frames.map(({ state }) => state),
);

group("링크 지우기", () => {
  it("rd 는 링크에서 끝나고, del 은 폴더 이름만 주어도 링크를 지나간다", () => {
    expect(reach(meant("rd", "j"))).toBe("link");
    expect(meant("del", "j")).toBe(String.raw`j\*`);
    expect(reach(meant("del", "j"))).toBe("through");
    expect(reach(meant("rd", String.raw`j\deep`))).toBe("through");
    expect(reach("one.txt")).toBe("elsewhere");
  });

  it("이름이 링크에서 끝나는 첫 장면에서는 대상이 한 번도 바뀌지 않는다", () => {
    for (const s of only) expect([s.a, s.deep]).toEqual(["here", "here"]);
    expect(only.at(-1)).toMatchObject({ lab: false, link: "gone" });
  });

  it("링크를 지나가는 둘째 장면에서는 링크가 남고 대상이 사라진다", () => {
    for (const s of inside) expect(s.link).not.toBe("gone");
    expect(inside.at(-1)).toMatchObject({ a: "gone", deep: "gone", own: "here" });
  });

  it("고치는 명령과 robocopy /mir 는 속으로 들어가고 rd /s, del /s 는 들어가지 않는다", () => {
    expect(ENTERS["rd /s"] || ENTERS["del /s"]).toBe(false);
    expect(ENTERS["attrib /s /d"] && ENTERS["robocopy /mir"]).toBe(true);
    expect(recursive[1]).toMatchObject({ a: "changed", deep: "changed" });
    expect(recursive.at(-1)).toMatchObject({ link: "gone", a: "gone", deep: "gone" });
  });
});
