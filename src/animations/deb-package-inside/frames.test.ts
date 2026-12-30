import { describe as group, expect, it } from "vitest";
import { describe, ownerOf, scenarios, verdict } from "./frames";

group("패키지 하나의 안", () => {
  it("파일의 임자는 목록에서 찾고, 목록에 없으면 없다", () => {
    expect(ownerOf("/etc/shop.conf")).toBe("shop");
    expect(ownerOf("/usr/lib/libcoin.so.1")).toBe("libcoin1");
    expect(ownerOf("/etc/passwd")).toBeNull();
  });

  it("dpkg -V: 같으면 말이 없고, 다르면 5, 없으면 missing", () => {
    const row = { path: "/x", conf: false, was: "1", now: "1" };
    expect(verdict(row)).toBe("");
    expect(verdict({ ...row, now: "2" })).toBe("??5??????");
    expect(verdict({ ...row, now: "2", conf: true })).toBe("??5?????? c");
    expect(verdict({ ...row, now: null })).toBe("missing");
  });

  it("마지막에는 프로그램의 지문이 달라져 있다", () => {
    const last = scenarios("en")[2].frames.at(-1)!.state;
    expect(describe(last)).toBe(
      "/usr/bin/shop ??5?????? | /etc/shop.conf ??5?????? c | /usr/bin/shopctl missing",
    );
  });
});
