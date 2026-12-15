import { describe, expect, it } from "vitest";
import {
  FS_SHORT,
  MOUNTS,
  RESOLVE_SCENARIOS,
  exampleTree,
  mountFrames,
  resolveFrames,
  type ResolveId,
} from "./frames";
import {
  MAX_ROWS,
  MOUNT_ROW,
  MOUNT_ROWS,
  NARROW,
  TREE_BOTTOM,
  WIDE,
  chainChips,
  monoWidth,
  rowBaseline,
  rowX,
  treeGuides,
  type PathsLayout,
} from "./layout";

const LAYOUTS: [string, PathsLayout][] = [
  ["wide", WIDE],
  ["narrow", NARROW],
];

const scenario = (id: ResolveId) => RESOLVE_SCENARIOS.find((s) => s.id === id)!;
const walk = (id: ResolveId) => resolveFrames(scenario(id)).map((f) => f.state.current);

describe("resolveFrames (CASE-020)", () => {
  it("USB 경로: / 에서 시작해 마운트 지점 /mnt/usb 에서 vfat 으로 넘어간다", () => {
    const frames = resolveFrames(scenario("usb"));
    expect(frames.map((f) => f.state.current)).toEqual([
      "/",
      "/mnt",
      "/mnt/usb",
      "/mnt/usb/photos",
      "/mnt/usb/photos/cat.jpg",
    ]);
    expect(frames.map((f) => f.state.activeFs)).toEqual(["root", "root", "usb", "usb", "usb"]);
    expect(frames[2].caption).toContain("마운트 지점");
    expect(frames[0].state.remaining).toBe("mnt/usb/photos/cat.jpg");
    expect(frames.at(-1)!.state.remaining).toBeNull();
    expect(frames.at(-1)!.state.error).toBeNull();
  });

  it("/proc/self/status: self 링크가 PID 4242 로 이어진다", () => {
    const frames = resolveFrames(scenario("proc"));
    expect(frames.map((f) => f.state.current)).toEqual([
      "/",
      "/proc",
      "/proc/self",
      "/proc/4242",
      "/proc/4242/status",
    ]);
    // 링크를 만난 단계에서 남은 경로 앞에 링크 내용이 끼워진다
    expect(frames[2].state.remaining).toBe("4242/status");
    expect(frames[1].state.activeFs).toBe("proc");
    expect(frames[2].caption).toContain("심볼릭 링크");
  });

  it("상대 경로: 현재 작업 디렉터리에서 시작해 .. 두 번으로 / 까지 올라간다", () => {
    expect(walk("relative")).toEqual(["/home/sh", "/home", "/", "/etc", "/etc/hostname"]);
    const first = resolveFrames(scenario("relative"))[0];
    expect(first.caption).toContain("상대 경로");
  });

  it("없는 이름: ENOENT 로 멈춘다", () => {
    const frames = resolveFrames(scenario("missing"));
    expect(frames.map((f) => f.state.current)).toEqual(["/", "/mnt", "/mnt/usb", "/mnt/usb"]);
    expect(frames.at(-1)!.state.error).toBe("ENOENT");
    expect(frames.at(-1)!.caption).toContain("ENOENT");
  });

  it("/.. 는 / 이고, 파일 뒤에 이름이 더 있으면 ENOTDIR", () => {
    const up = resolveFrames({ id: "relative", path: "/../etc", cwd: "/" });
    expect(up.map((f) => f.state.current)).toEqual(["/", "/", "/etc"]);
    const notDir = resolveFrames({ id: "missing", path: "/etc/hostname/x", cwd: "/" });
    expect(notDir.at(-1)!.state.error).toBe("ENOTDIR");
  });

  it("두 언어 모두 단계마다 설명이 있고 단계 수가 같다", () => {
    for (const s of RESOLVE_SCENARIOS) {
      const ko = resolveFrames(s, "ko");
      const en = resolveFrames(s, "en");
      expect(en).toHaveLength(ko.length);
      for (const f of [...ko, ...en]) expect(f.caption.length).toBeGreaterThan(10);
    }
  });
});

describe("mountFrames (CASE-021)", () => {
  it("꽂기, mount, ls, umount: 마운트 표와 가려진 old.txt", () => {
    const frames = mountFrames();
    expect(frames).toHaveLength(5);
    const has = (i: number, path: string) => frames[i].state.rows.some((r) => r.path === path);
    const hidden = (i: number, path: string) =>
      frames[i].state.rows.find((r) => r.path === path)?.hidden === true;

    expect(has(0, "/dev/sdb1")).toBe(false);
    expect(has(1, "/dev/sdb1")).toBe(true);
    expect(frames[1].state.mounts).not.toContain("usb");
    expect(frames[2].state.mounts).toContain("usb");
    // 붙이면 원래 내용은 가려지고, 떼면 다시 보인다
    expect(hidden(1, "/mnt/usb/old.txt")).toBe(false);
    expect(hidden(2, "/mnt/usb/old.txt")).toBe(true);
    expect(has(2, "/mnt/usb/photos")).toBe(true);
    expect(has(4, "/mnt/usb/photos")).toBe(false);
    expect(hidden(4, "/mnt/usb/old.txt")).toBe(false);
    expect(frames[4].state.mounts).not.toContain("usb");
    expect(mountFrames("en").map((f) => f.caption)[2]).toContain("mount /dev/sdb1 /mnt/usb");
  });

  it("나무의 마운트 지점은 붙은 쪽 파일 시스템으로 표시한다", () => {
    const tree = exampleTree({ plugged: true, mounted: true, showHidden: false });
    expect(tree.find((r) => r.path === "/mnt/usb")!.fs).toBe("usb");
    expect(tree.find((r) => r.path === "/proc")!.fs).toBe("proc");
    expect(tree.some((r) => r.hidden)).toBe(false);
  });
});

describe("리눅스 장면 배치", () => {
  const all = () => [
    ...RESOLVE_SCENARIOS.flatMap((sc) => [...resolveFrames(sc, "ko"), ...resolveFrames(sc, "en")]),
    ...mountFrames("ko"),
    ...mountFrames("en"),
  ];

  it("경로 조각 사슬: 시작점, 처리한 조각, 지금 조각, 남은 조각 순서이고 그림 폭 안에 든다", () => {
    const frames = resolveFrames(scenario("proc"));
    const states = (i: number) =>
      chainChips(frames[i].state, 60).map((c) => `${c.state}:${c.text}`);
    expect(states(0)).toEqual(["current:/", "todo:proc", "todo:self", "todo:status"]);
    // self 링크 단계: 링크 내용 4242 가 남은 조각 앞에 끼워진다
    expect(states(2)).toEqual(["start:/", "done:proc", "current:self", "todo:4242", "todo:status"]);
    const missing = resolveFrames(scenario("missing"));
    expect(chainChips(missing.at(-1)!.state, 60).at(-1)).toMatchObject({
      text: "dog.jpg",
      state: "error",
    });
    const rel = resolveFrames(scenario("relative"));
    expect(chainChips(rel[0].state, 60)[0]).toMatchObject({
      text: "cwd /home/sh",
      state: "current",
    });
    for (const f of all()) {
      const chips = chainChips(f.state, 60);
      const last = chips.at(-1);
      if (last) expect(last.x + last.w).toBeLessThanOrEqual(NARROW.w - 8);
    }
  });

  it("나무 글자는 골 왼쪽에, 줄 수는 고정 높이 안에, 가지선은 부모에서 자식으로 내려간다", () => {
    for (const f of all()) {
      expect(f.state.rows.length).toBeLessThanOrEqual(MAX_ROWS);
      expect(rowBaseline(f.state.rows.length - 1)).toBeLessThan(TREE_BOTTOM);
      for (const r of f.state.rows) {
        const label = `${r.name}${r.kind === "link" ? ` -> ${r.target}` : ""} (hidden)`;
        for (const [, l] of LAYOUTS) {
          expect(rowX(r) + 16 + monoWidth(label, 13), r.path).toBeLessThan(l.gutterX);
          // 강조 막대는 골 왼쪽에서 끝난다
          expect(8 + l.barW).toBeLessThan(l.gutterX);
        }
      }
      for (const g of treeGuides(f.state)) {
        expect(g.y2).toBeGreaterThan(g.y1);
        expect(g.x2).toBeGreaterThan(g.x);
      }
    }
    // 지나온 길만 강조: /proc/self/status 를 끝까지 따라가면 / -> proc -> 4242 -> status 가지가 강조된다
    const end = resolveFrames(scenario("proc")).at(-1)!.state;
    const walked = treeGuides(end)
      .filter((g) => g.walked)
      .map((g) => g.path);
    expect(walked).toEqual(["/proc", "/proc/self", "/proc/4242", "/proc/4242/status"]);
  });

  it.each(LAYOUTS)(
    "%s: 마운트 표와 지금 상태 글자는 그림 오른쪽 끝 안에, 좁은 배치는 나무 아래에 든다",
    (_, l) => {
      for (const m of Object.values(MOUNTS)) {
        expect(l.colType + monoWidth(m.type, 12)).toBeLessThanOrEqual(l.w - 8);
        expect(l.colSource + monoWidth(m.source, 12) + 8).toBeLessThanOrEqual(l.colType);
        expect(l.panelX + 16 + monoWidth(m.target, 12) + 8).toBeLessThanOrEqual(l.colSource);
      }
      const valueX = l.infoValueX ?? l.panelX;
      for (const note of Object.values(FS_SHORT)) {
        for (const text of Object.values(note)) {
          expect(l.panelX + monoWidth(text, 12), text).toBeLessThanOrEqual(l.w - 8);
        }
      }
      for (const f of all()) {
        for (const v of [f.state.current ?? "", f.state.lookup ?? ""]) {
          expect(valueX + monoWidth(v, 13)).toBeLessThanOrEqual(l.w - 8);
        }
      }
      // 지금 상태 셋째 항목의 설명 줄까지 그림 안에
      const lastNote = l.infoTop + 2 * l.infoStep + (l.infoValueX === null ? 33 : 16);
      expect(lastNote + 4).toBeLessThanOrEqual(l.h);
      if (l.narrow) {
        expect(l.mountTitleY - 14).toBeGreaterThanOrEqual(TREE_BOTTOM);
        expect(l.infoTop - 20).toBeGreaterThanOrEqual(l.mountTop + (MOUNT_ROWS - 1) * MOUNT_ROW);
      }
    },
  );
});
