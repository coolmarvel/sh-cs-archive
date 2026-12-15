// 목차 펼침 규칙 검사 (ADR-0012, UI-003)
import { describe, expect, it } from "vitest";
import { isExpanded, pathKeys, toggled, type TreeShape, type Toggles } from "./nav-tree";

const lesson = (key: string, href: string): TreeShape => ({ kind: "lesson", key, href });
const group = (key: string, href: string, children: TreeShape[]): TreeShape => ({
  kind: "group",
  key,
  href,
  children,
});

// 운영체제 > 리눅스 > 파일 시스템 > 디렉터리, 운영체제 > 윈도우 > 경로, 네트워크 > ip
const TREE = [
  group("os", "/learn/os/", [
    group("os/linux", "/learn/os/linux/", [
      group("os/linux/fs", "/learn/os/linux/fs/", [lesson("dirs", "/learn/os/dirs/")]),
    ]),
    group("os/windows", "/learn/os/windows/", [lesson("paths", "/learn/os/paths/")]),
  ]),
  group("network", "/learn/network/", [lesson("ip", "/learn/network/ip/")]),
];

describe("pathKeys", () => {
  it("레슨이면 위의 묶음과 주제를 모두 담는다", () => {
    expect([...pathKeys(TREE, "/learn/os/dirs/")].sort()).toEqual([
      "os",
      "os/linux",
      "os/linux/fs",
    ]);
  });
  it("묶음 페이지면 그 묶음도 담는다", () => {
    expect([...pathKeys(TREE, "/learn/os/linux/")].sort()).toEqual(["os", "os/linux"]);
  });
  it("홈처럼 트리에 없는 주소면 비어 있다", () => {
    expect(pathKeys(TREE, "/").size).toBe(0);
  });
});

describe("isExpanded", () => {
  const none: Toggles = {};
  it("기본: 주제는 펼치고, 그 아래 묶음은 길에 든 것만 펼친다", () => {
    const path = pathKeys(TREE, "/learn/os/dirs/");
    const at = "/learn/os/dirs/";
    expect(isExpanded("os", 0, path, none, at)).toBe(true);
    expect(isExpanded("network", 0, path, none, at)).toBe(true);
    expect(isExpanded("os/linux", 1, path, none, at)).toBe(true);
    expect(isExpanded("os/linux/fs", 2, path, none, at)).toBe(true);
    expect(isExpanded("os/windows", 1, path, none, at)).toBe(false);
  });
  it("홈에서는 주제만 펼친다", () => {
    const path = pathKeys(TREE, "/");
    expect(isExpanded("os", 0, path, none, "/")).toBe(true);
    expect(isExpanded("os/linux", 1, path, none, "/")).toBe(false);
  });
  it("길 밖의 묶음을 펼친 뜻은 다른 페이지로 가도 남는다", () => {
    const t = toggled(none, "os/windows", false, "/learn/os/dirs/");
    const next = "/learn/network/ip/";
    expect(isExpanded("os/windows", 1, pathKeys(TREE, next), t, next)).toBe(true);
  });
  it("주제를 접은 뜻도 남는다 (그 주제가 새 길에 들지 않으면)", () => {
    const t = toggled(none, "network", true, "/");
    const next = "/learn/os/dirs/";
    expect(isExpanded("network", 0, pathKeys(TREE, next), t, next)).toBe(false);
  });
  it("길에 든 묶음을 접은 뜻은 그 페이지에서만 지키고, 그 묶음 안의 다른 페이지로 가면 다시 펼친다", () => {
    const here = "/learn/os/dirs/";
    const t = toggled(none, "os/linux", true, here);
    expect(isExpanded("os/linux", 1, pathKeys(TREE, here), t, here)).toBe(false);
    const group = "/learn/os/linux/";
    expect(isExpanded("os/linux", 1, pathKeys(TREE, group), t, group)).toBe(true);
    // 길 밖으로 나가면 접은 뜻이 다시 살아난다
    const away = "/learn/network/ip/";
    expect(isExpanded("os/linux", 1, pathKeys(TREE, away), t, away)).toBe(false);
  });
});
