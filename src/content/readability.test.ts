// 레슨 문단 길이 검사 (docs/writing-guide.md "레슨 글"). 한 문단에 생각 하나만 담아 화면에서 글 벽이 생기지 않게 한다.
// 표, 목록, 인용, 코드, 출처 절은 빼고 링크는 보이는 글자만 센다.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(process.cwd(), "src", "content");
const LIMIT = { ko: 260, en: 520 } as const;

/** 규칙을 만들기 전에 쓴 레슨. 다듬으면 여기서 지운다 (docs/plans/0004-readability.md) */
const TODO: readonly string[] = [
  "db/btree-index",
  "db/isolation-levels",
  "db/locks-deadlock",
  "db/mvcc-snapshots",
  "db/replication",
  "db/sql-group-by",
  "db/sql-join",
  "db/wal-crash-recovery",
  "dsa/bfs",
  "dsa/binary-search",
  "dsa/dfs",
  "dsa/dijkstra",
  "dsa/hash-table",
  "dsa/heap",
  "dsa/merge-quick-sort",
  "network/dns-resolution",
  "network/ethernet-arp",
  "network/http-messages",
  "network/https-tls",
  "network/icmp-ping",
  "network/ip-fragmentation-mtu",
  "network/ip-header",
  "network/nat-private",
  "network/osi-layers",
  "network/ports-sockets",
  "network/subnet-routing",
  "network/tcp-flow-control",
  "network/tcp-handshake",
  "network/tcp-udp",
  "os/cron-timers",
  "os/deadlock-lock-order",
  "os/linux-directories",
  "os/linux-fd-pipes",
  "os/linux-permissions",
  "os/linux-signals",
  "os/mmap",
  "os/page-replacement",
  "os/paging-address-translation",
  "os/race-mutex",
  "os/semaphore-producer-consumer",
  "os/systemd-units",
  "os/windows-env-path",
  "os/windows-paths",
  "os/windows-registry",
  "os/windows-services",
];

export function longParagraphs(mdx: string, limit: number): string[] {
  return mdx
    .split(/\n## (?:출처|Sources)\n/)[0]
    .replace(/```[\s\S]*?```/g, "")
    .replace(/\]\([^)]*\)/g, "]")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p !== "" && !/^(?:[#|>\-<]|\d+\. |import )/.test(p) && p.length > limit);
}

const lessons = readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .flatMap((d) =>
    readdirSync(join(ROOT, d.name))
      .filter((f) => f.endsWith(".ko.mdx"))
      .map((f) => `${d.name}/${f.slice(0, -".ko.mdx".length)}`),
  );

const long = (slug: string) =>
  (["ko", "en"] as const).flatMap((locale) =>
    longParagraphs(readFileSync(join(ROOT, `${slug}.${locale}.mdx`), "utf8"), LIMIT[locale]),
  );

describe("레슨 문단 길이", () => {
  it.each(lessons.filter((slug) => !TODO.includes(slug)))("%s", (slug) => {
    expect(long(slug)).toEqual([]);
  });

  it("다듬은 레슨은 남은 목록에서 지운다", () => {
    expect(TODO.filter((slug) => !lessons.includes(slug) || long(slug).length === 0)).toEqual([]);
  });
});
