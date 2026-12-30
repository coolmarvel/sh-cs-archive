import { describe as group, expect, it } from "vitest";
import { ME, OWNER, loops, pass, scenarios, shortest } from "./frames";

const [pile, mine] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("경로 벡터", () => {
  it("전할 때마다 앞에 번호가 하나씩 쌓이고, 번호가 적은 길을 쓴다", () => {
    const heard = pile[pile.length - 1].heard[ME] ?? [];
    expect(heard.map((p) => p.join(" "))).toEqual(["64502 64504", "64503 64505 64504"]);
    expect(shortest(heard)).toBe(heard[0]);
    expect(pass(64502, [OWNER])).toEqual([64502, OWNER]);
  });

  it("제 번호가 든 소식은 버리고, 끊긴 뒤에는 돌아가는 길을 받아들인다", () => {
    const news = mine.flatMap((s) => s.sent).filter((m) => m.from === ME);
    expect(news.map((m) => [m.path?.join(" "), m.refused])).toEqual([
      ["64501 64502 64504", true],
      ["64501 64503 64505 64504", false],
    ]);
    const last = mine[mine.length - 1];
    expect(last.packet).toEqual([64502, 64501, 64503, 64505, 64504]);
    for (const s of [...pile, ...mine])
      for (const [at, paths] of Object.entries(s.heard))
        for (const p of paths) expect(loops(Number(at) as typeof ME, p)).toBe(false);
  });
});
