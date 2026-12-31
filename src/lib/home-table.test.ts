import { describe, expect, it } from "vitest";
import { allLessons, findSection, sectionLessons } from "@/content/catalog";
import { playlists } from "@/content/gallery";
import { homeRows, playlistRows, tableRows, topicGroups } from "./home-table";

describe("홈 표 줄 합치기", () => {
  const rows = homeRows(allLessons());

  it("주제 칸은 주제의 첫 줄에만 있고 그 주제의 레슨 수만큼 합친다", () => {
    const os = rows.filter((r) => r.ref.topic.id === "os");
    expect(os[0].topicSpan).toBe(os.length);
    expect(os.slice(1).every((r) => r.topicSpan === 0)).toBe(true);
    // 합친 줄 수의 합 = 전체 줄 수
    expect(rows.reduce((n, r) => n + r.topicSpan, 0)).toBe(rows.length);
    expect(rows.reduce((n, r) => n + r.unitSpan, 0)).toBe(rows.length);
  });

  it("단원은 주제 바로 아래 묶음이고 그 아래 묶음은 레슨 쪽에 남는다", () => {
    const linux = rows.find((r) => r.ref.lesson.slug === "cron-day-fields")!;
    expect(linux.unit?.title.ko).toBe("리눅스");
    expect(linux.rest.map((g) => g.title.ko)).toEqual(["시스템", "예약 작업: cron 과 timer"]);
    const guide = rows[0];
    expect(guide.unit).toBeNull();
    expect(guide.unitSpan).toBe(1);
  });

  it("단원 칸은 주제 경계를 넘어 합치지 않는다", () => {
    for (const [i, r] of rows.entries()) {
      if (r.unitSpan === 0) continue;
      const covered = rows.slice(i, i + r.unitSpan);
      expect(covered.every((c) => c.ref.topic.id === r.ref.topic.id)).toBe(true);
      expect(covered.every((c) => c.unit?.id === r.unit?.id)).toBe(true);
    }
  });

  it("tbody 묶음은 주제마다 하나이고 첫 줄이 주제 칸을 가진다", () => {
    const groups = topicGroups(rows);
    expect(groups.map((g) => g[0].ref.topic.id)).toEqual(["start", "os", "network", "dsa", "db"]);
    for (const g of groups) expect(g[0].topicSpan).toBe(g.length);
  });

  it("묶음 페이지(depth 1): 리눅스 페이지의 단원은 파일 시스템, 입출력, 프로세스와 시그널, 셸, 사용자, 패키지, 시스템, 그 아래는 없다", () => {
    const linux = homeRows(sectionLessons(findSection("os", ["linux"])!), 1);
    // 파일 시스템 16편 + 입출력 5편 + 프로세스와 시그널 15편(시그널 6 + fork 9) + 셸 16편(환경 변수 8 + 한 줄을 읽는 법 8) + 사용자 9편 + 패키지 10편 + 시스템 23편(systemd 11 + cron 12) = 94편
    const units = [16, 5, 15, 16, 9, 10, 23];
    expect(linux).toHaveLength(94);
    expect(linux[0].unit?.title.ko).toBe("파일 시스템");
    expect(linux[0].rest.map((g) => g.title.ko)).toEqual(["리눅스 디렉터리와 마운트"]);
    expect(linux[5].rest.map((g) => g.title.ko)).toEqual(["리눅스 파일 권한과 umask"]);
    expect(linux[11].rest.map((g) => g.title.ko)).toEqual(["inode 와 링크"]);
    // 단원 칸은 첫 줄에만 있고 그 단원의 레슨 수만큼 합친다
    expect(linux.map((r) => r.unitSpan)).toEqual(
      units.flatMap((n) => Array.from({ length: n }, (_, i) => (i === 0 ? n : 0))),
    );
    expect(linux[16].unit?.title.ko).toBe("입출력");
    expect(linux[21].unit?.title.ko).toBe("프로세스와 시그널");
    expect(linux[36].unit?.title.ko).toBe("셸");
    expect(linux[36].rest.map((g) => g.title.ko)).toEqual(["환경 변수와 PATH"]);
    expect(linux[44].rest.map((g) => g.title.ko)).toEqual(["셸이 한 줄을 읽는 법"]);
    expect(linux[52].unit?.title.ko).toBe("사용자");
    expect(linux[52].rest.map((g) => g.title.ko)).toEqual(["사용자, 그룹, sudo"]);
    expect(linux[61].unit?.title.ko).toBe("패키지");
    expect(linux[61].rest.map((g) => g.title.ko)).toEqual(["apt 와 의존성"]);
    // 시스템 단원은 systemd 묶음 11편과 cron 묶음 12편
    expect(linux[71].unit?.title.ko).toBe("시스템");
    expect(linux[71].rest.map((g) => g.title.ko)).toEqual(["systemd 와 유닛"]);
    expect(linux[82].rest.map((g) => g.title.ko)).toEqual(["예약 작업: cron 과 timer"]);
    const fs = homeRows(sectionLessons(findSection("os", ["linux", "filesystem"])!), 2);
    expect(fs[0].unit?.title.ko).toBe("리눅스 디렉터리와 마운트");
    expect(fs[5].unit?.title.ko).toBe("리눅스 파일 권한과 umask");
    expect(fs[11].unit?.title.ko).toBe("inode 와 링크");
  });
});

describe("재생 목록 표 (애니메이션 모음, ADR-0025)", () => {
  const groups = playlistRows("ko");
  const rows = groups.flat();

  it("재생 목록 하나가 한 줄이고, 그 안의 첫 애니메이션으로 간다", () => {
    expect(rows).toHaveLength(playlists().length);
    expect(rows.find(({ title }) => title === "정렬")).toMatchObject({
      href: "/gallery/dsa/?scene=insertion-sort",
      clips: 12,
      // 주제에 바로 달린 묶음이라 단원 칸에 이름이 없다
      unitCell: { title: "", rows: 1 },
    });
    expect(rows.find(({ title }) => title === "inode 와 링크")).toMatchObject({
      unit: "리눅스",
      rest: "파일 시스템",
    });
  });

  it("주제 칸과 단원 칸도 그 안의 첫 애니메이션으로 가고, 줄을 빠짐없이 합친다", () => {
    expect(groups.map(([first]) => first.topic?.href)).toEqual(groups.map(([first]) => first.href));
    expect(rows.reduce((n, { topic }) => n + (topic?.rows ?? 0), 0)).toBe(rows.length);
    expect(rows.reduce((n, { unitCell }) => n + (unitCell?.rows ?? 0), 0)).toBe(rows.length);
    for (const { unitCell, href } of rows) if (unitCell?.title) expect(unitCell.href).toBe(href);
  });

  it("레슨 표의 줄에는 애니메이션 수가 없다", () => {
    const [[row]] = tableRows(sectionLessons(findSection("dsa", ["sorting"])!), 1, "ko");
    expect(row).not.toHaveProperty("clips");
    expect(row.href).toBe("/learn/dsa/insertion-sort/");
  });
});
