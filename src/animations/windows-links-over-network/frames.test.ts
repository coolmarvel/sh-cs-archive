import { describe as group, expect, it } from "vitest";
import { DEFAULTS, resolve, routeOf, scenarios } from "./frames";

const [junction, symlink, routes] = scenarios("ko").map(({ frames }) =>
  frames.map(({ state }) => state),
);

group("네트워크 너머의 링크", () => {
  it("같은 글이라도 정션은 서버의 드라이브, 심볼릭 링크는 내 드라이브가 된다", () => {
    expect(resolve("junction", String.raw`C:\data`)).toEqual({
      by: "server",
      machine: "server",
      path: String.raw`C:\data`,
    });
    expect(resolve("symlink", String.raw`C:\data`)).toEqual({
      by: "me",
      machine: "me",
      path: String.raw`C:\data`,
    });
  });

  it("상대 경로와 네트워크 경로의 심볼릭 링크는 내가 풀어도 서버에 남는다", () => {
    expect(resolve("symlink", "v2")).toEqual({
      by: "me",
      machine: "server",
      path: String.raw`\\server\share\v2`,
    });
    expect(resolve("symlink", String.raw`\\other\share`).machine).toBe("server");
  });

  it("처음에는 내 컴퓨터에 있는 링크만 따라간다", () => {
    expect(DEFAULTS[routeOf("me", "me")]).toBe(true);
    expect(DEFAULTS[routeOf("me", "server")]).toBe(true);
    expect(DEFAULTS[routeOf("server", "me")]).toBe(false);
    expect(DEFAULTS[routeOf("server", "server")]).toBe(false);
  });

  it("장면의 거절은 모두 꺼져 있는 갈래다", () => {
    expect(junction.map((s) => (s.view === "visit" ? s.phase : ""))).toEqual([
      "ready",
      "asked",
      "followed",
      "returned",
    ]);
    for (const s of symlink) {
      if (s.view !== "visit" || s.phase !== "refused") continue;
      expect(DEFAULTS[routeOf("server", resolve(s.kind, s.written).machine)]).toBe(false);
    }
    expect(routes.map((s) => (s.view === "routes" ? s.route : ""))).toEqual([
      "L2L",
      "L2R",
      "R2R",
      "R2L",
      "all",
    ]);
  });
});
