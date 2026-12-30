import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RECOVER_KEY, RECOVER_SCRIPT } from "./recover-files";

type FakeEvent = { target: { src?: string; href?: unknown } };

/** 스크립트를 가짜 브라우저에서 돌린다. replies 는 다시 받을 때마다 오는 상태 코드, 0 은 네트워크가 끊긴 것 */
function run(replies: number[], reopenedAt?: number) {
  const asked: string[] = [];
  const saved = new Map<string, string>();
  if (reopenedAt !== undefined) saved.set(RECOVER_KEY, String(reopenedAt));
  let reloads = 0;
  let fail: (e: FakeEvent) => void = () => {};
  new Function(
    "addEventListener",
    "fetch",
    "setTimeout",
    "sessionStorage",
    "location",
    RECOVER_SCRIPT,
  )(
    (_: string, listener: typeof fail) => (fail = listener),
    (url: string, init: RequestInit) => {
      asked.push(`${init.cache} ${url}`);
      const status = replies.length > 1 ? replies.shift()! : replies[0];
      return status ? Promise.resolve({ ok: status === 200 }) : Promise.reject(new Error("끊김"));
    },
    (go: () => void) => go(),
    {
      getItem: (k: string) => saved.get(k) ?? null,
      setItem: (k: string, v: string) => saved.set(k, v),
    },
    { reload: () => reloads++ },
  );
  const settle = () => new Promise((r) => setTimeout(r, 5));
  return { fail: (e: FakeEvent) => fail(e), settle, asked, saved, reloads: () => reloads };
}

const CHUNK = "https://x.test/_next/static/chunks/a.js";

describe("RECOVER_SCRIPT", () => {
  it("캐시를 건너뛰고 다시 받은 뒤 쪽을 한 번 다시 연다", async () => {
    const t = run([200]);
    t.fail({ target: { src: CHUNK } });
    await t.settle();
    expect(t.asked).toEqual([`reload ${CHUNK}`]);
    expect(t.reloads()).toBe(1);
  });

  it("여러 파일이 함께 실패하면 모두 받은 뒤 한 번만 연다", async () => {
    const t = run([404, 200]);
    t.fail({ target: { src: CHUNK } });
    t.fail({ target: { href: CHUNK.replace(".js", ".css") } });
    await t.settle();
    expect(t.asked.length).toBe(3);
    expect(t.reloads()).toBe(1);
  });

  it("끝내 없으면 네 번까지 받아 보고 연다", async () => {
    const t = run([404]);
    t.fail({ target: { src: CHUNK } });
    await t.settle();
    expect(t.asked.length).toBe(4);
    expect(t.reloads()).toBe(1);
  });

  it("1분 안에 이미 다시 열었으면 캐시만 고치고 열지 않는다", async () => {
    const t = run([200], Date.now() - 5000);
    t.fail({ target: { src: CHUNK } });
    await t.settle();
    expect(t.asked.length).toBe(1);
    expect(t.reloads()).toBe(0);
  });

  it("네트워크가 끊긴 것이면 열지 않는다", async () => {
    const t = run([0]);
    t.fail({ target: { src: CHUNK } });
    await t.settle();
    expect(t.reloads()).toBe(0);
  });

  it("화면 파일이 아닌 것의 실패와 스크립트가 던진 오류에는 나서지 않는다", async () => {
    const t = run([200]);
    t.fail({ target: { src: "https://x.test/icon.svg" } });
    t.fail({ target: { href: { baseVal: CHUNK } } });
    t.fail({ target: {} });
    await t.settle();
    expect(t.asked).toEqual([]);
  });
});

describe("배포 설정", () => {
  it("vercel.json: 없는 파일의 404 까지 오래 기억하게 하는 규칙이 없다", () => {
    // Vercel 의 headers 는 상태 코드를 가리지 않는다. immutable 을 붙이면 404 가 1년 남는다 (ADR-0020)
    expect(readFileSync("vercel.json", "utf8")).not.toMatch(/immutable|max-age=[1-9]/);
  });

  it("next.config.ts: Vercel 이 받지 않는 폴더를 만드는 설정을 켜지 않는다", () => {
    // 켜면 로컬 빌드와 e2e 는 통과하고 운영 배포만 실패한다 (v2.0.0, ADR-0023)
    expect(readFileSync("next.config.ts", "utf8")).not.toContain("supportsImmutableAssets");
  });
});
