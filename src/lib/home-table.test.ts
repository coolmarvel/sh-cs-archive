import { describe, expect, it } from "vitest";
import { allLessons } from "@/content/catalog";
import { homeRows, topicGroups } from "./home-table";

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
    const linux = rows.find((r) => r.ref.lesson.slug === "linux-directories")!;
    expect(linux.unit?.title.ko).toBe("리눅스");
    expect(linux.rest.map((g) => g.title.ko)).toEqual(["파일 시스템"]);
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
});
