import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import {
  TOPICS,
  adjacentLessons,
  allLessons,
  allSections,
  findLegacySection,
  findLesson,
  findSection,
  sectionCrumbs,
  sectionHref,
  sectionLessons,
  lessonHref,
  lessonTrail,
  publishedLessons,
  type CatalogNode,
} from "./catalog";

const CONTENT_DIR = join(process.cwd(), "src", "content");
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

describe("catalog", () => {
  it("주제 id 와 레슨 slug 는 영어 kebab-case 이고 겹치지 않는다", () => {
    const topicIds = TOPICS.map((t) => t.id);
    expect(new Set(topicIds).size).toBe(topicIds.length);
    for (const { topic, lesson } of allLessons()) {
      expect(topic.id).toMatch(KEBAB);
      expect(lesson.slug).toMatch(KEBAB);
    }
    const keys = allLessons().map(({ topic, lesson }) => `${topic.id}/${lesson.slug}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("공개 레슨마다 언어별 MDX 본문 파일이 있다", () => {
    for (const { topic, lesson } of publishedLessons()) {
      for (const locale of LOCALES) {
        const file = `${lesson.slug}.${locale}.mdx`;
        expect(existsSync(join(CONTENT_DIR, topic.id, file)), file).toBe(true);
      }
    }
  });

  it("모든 레슨에 두 언어의 제목, 요약, 키워드가 있다", () => {
    for (const { topic, lesson } of allLessons()) {
      for (const locale of LOCALES) {
        expect(topic.title[locale], topic.id).not.toBe("");
        expect(lesson.title[locale], lesson.slug).not.toBe("");
        expect(lesson.summary[locale], lesson.slug).not.toBe("");
        expect(lesson.keywords[locale].length, lesson.slug).toBeGreaterThan(0);
      }
    }
  });

  it("MDX 파일은 모두 목록에 공개 레슨으로 올라 있다", () => {
    const published = new Set(
      publishedLessons().map(({ topic, lesson }) => `${topic.id}/${lesson.slug}`),
    );
    const dirs = readdirSync(CONTENT_DIR, { withFileTypes: true }).filter((d) => d.isDirectory());
    for (const dir of dirs) {
      for (const file of readdirSync(join(CONTENT_DIR, dir.name))) {
        if (!file.endsWith(".mdx")) continue;
        const m = /^(.+)\.([a-z]+)\.mdx$/.exec(file);
        expect(m, file).not.toBeNull();
        expect((LOCALES as readonly string[]).includes(m![2]), file).toBe(true);
        expect(published.has(`${dir.name}/${m![1]}`), file).toBe(true);
      }
    }
  });

  it("묶음 id 는 kebab-case 이고 같은 부모 안에서 겹치지 않으며, 빈 묶음이 없고, 두 언어 요약이 있다", () => {
    const check = (nodes: readonly CatalogNode[], where: string) => {
      const ids = nodes.filter((n) => n.kind === "group").map((n) => n.id);
      expect(new Set(ids).size, where).toBe(ids.length);
      for (const node of nodes) {
        if (node.kind !== "group") continue;
        expect(node.id, where).toMatch(KEBAB);
        expect(node.children.length, `${where}/${node.id}`).toBeGreaterThan(0);
        for (const locale of LOCALES) {
          expect(node.title[locale], node.id).not.toBe("");
          // 묶음 페이지 제목 아래 한 줄: 비지 않고 제목을 되풀이하지 않는다
          expect(node.summary[locale], node.id).not.toBe("");
          expect(node.summary[locale], node.id).not.toBe(node.title[locale]);
        }
        check(node.children, `${where}/${node.id}`);
      }
    };
    for (const topic of TOPICS) check(topic.children, topic.id);
  });

  it("갈피는 주제부터 묶음 순서로 이어진다", () => {
    const ref = findLesson("os", "ls-and-mode-bits")!;
    expect(lessonTrail(ref, "ko")).toEqual([
      "운영체제",
      "리눅스",
      "파일 시스템",
      "리눅스 파일 권한과 umask",
    ]);
    expect(lessonTrail(ref, "en")).toEqual([
      "Operating systems",
      "Linux",
      "File system",
      "Linux file permissions and umask",
    ]);
    expect(lessonTrail(findLesson("start", "how-to-read")!, "ko")).toEqual(["시작하기"]);
  });

  it("주소와 조회가 서로 맞는다", () => {
    expect(lessonHref("ko", "start", "how-to-read")).toBe("/learn/start/how-to-read/");
    expect(lessonHref("en", "start", "how-to-read")).toBe("/en/learn/start/how-to-read/");
    expect(findLesson("start", "how-to-read")?.lesson.status).toBe("published");
    expect(findLesson("start", "missing")).toBeUndefined();
  });

  it("앞뒤 레슨은 공개 레슨 순서를 따른다", () => {
    const list = publishedLessons();
    const first = list[0];
    expect(adjacentLessons(first.topic.id, first.lesson.slug).prev).toBeUndefined();
    if (list.length > 1) {
      expect(adjacentLessons(first.topic.id, first.lesson.slug).next).toEqual(list[1]);
    }
    expect(adjacentLessons("start", "missing")).toEqual({});
  });

  it("주제, 묶음 페이지: 주소, 조회, 갈피, 아래 레슨 (CASE-024)", () => {
    const linux = findSection("os", ["linux"])!;
    expect(sectionHref("ko", linux)).toBe("/learn/os/linux/");
    expect(sectionHref("en", findSection("os", ["linux", "filesystem"])!)).toBe(
      "/en/learn/os/linux/filesystem/",
    );
    expect(sectionHref("ko", findSection("os", [])!)).toBe("/learn/os/");
    expect(sectionCrumbs(findSection("os", ["linux", "filesystem"])!, "ko")).toEqual([
      { label: "운영체제", href: "/learn/os/" },
      { label: "리눅스", href: "/learn/os/linux/" },
      { label: "파일 시스템", href: "/learn/os/linux/filesystem/" },
    ]);
    expect(sectionLessons(linux).map((r) => r.lesson.slug)).toEqual([
      "single-root-tree",
      "fhs-key-directories",
      "virtual-filesystems",
      "mount-and-mount-points",
      "linux-path-resolution",
      "ls-and-mode-bits",
      "permission-check-order",
      "directory-rwx-and-delete",
      "numeric-and-symbolic-chmod",
      "umask-bit-masking",
      "special-bits-suid-sgid-sticky",
      "inode-and-directory-table",
      "hard-links-and-link-count",
      "unlink-and-deleted-open-files",
      "symbolic-links-and-traps",
      "rename-atomic-replace-and-logrotate",
      "file-descriptors-and-open-table",
      "shell-redirection-and-dup2",
      "redirection-order-and-2-to-1",
      "unix-pipes-eof-and-sigpipe",
      "fork-exec-and-close-on-exec",
      "linux-signals-and-defaults",
      "kill-targets-and-permissions",
      "job-control-and-process-groups",
      "signal-handlers-and-safety",
      "graceful-shutdown-and-pid1",
      "signal-exit-status-128",
      "fork-returns-twice",
      "fork-and-stdio-buffers",
      "exec-replaces-program",
      "wait-and-exit-status",
      "zombies-and-orphans",
      "double-fork-and-process-tree",
      "shell-runs-a-command",
      "fork-in-threaded-programs",
      "vfork-posix-spawn-clone",
      "env-copied-to-child",
      "run-or-source",
      "path-lookup",
      "what-the-shell-runs",
      "shell-startup-files",
      "env-across-sudo-and-ssh",
      "secrets-in-environment",
      "argument-list-too-long",
      "the-shell-cuts-at-spaces",
      "three-ways-to-quote",
      "values-split-again",
      "star-becomes-names",
      "when-no-name-matches",
      "names-that-look-like-options",
      "the-order-of-expansion",
      "carrying-arguments-whole",
      "user-is-a-number",
      "passwd-and-shadow",
      "groups-at-login",
      "shared-folder",
      "how-sudo-becomes-root",
      "sudoers-last-match",
      "service-accounts",
      "container-root",
      "capabilities",
      "deb-package-inside",
      "unpack-then-configure",
      "apt-update-then-install",
      "apt-trust-chain",
      "dependency-closure",
      "version-conflict",
      "candidate-version",
      "upgrade-or-full-upgrade",
      "conffile-three-way",
      "remove-purge-autoremove",
      "systemd-and-unit-files",
      "systemd-drop-ins",
      "systemd-unit-states",
      "systemd-service-type",
      "systemd-wants-and-after",
      "systemd-enable-and-start",
      "systemd-targets",
      "systemd-restart-limits",
      "systemd-stopping-services",
      "systemd-service-programs",
      "systemd-journal",
      "crontab-five-fields",
      "cron-day-fields",
      "crontab-files-and-users",
      "cron-job-environment",
      "cron-job-output",
      "cron-overlap-and-flock",
      "cron-timezone-and-dst",
      "systemd-timer-pair",
      "systemd-calendar-events",
      "timer-missed-runs",
      "timer-accuracy-and-delay",
      "monotonic-timers",
    ]);
    expect(sectionLessons(findSection("os", [])!).length).toBe(
      allLessons().filter((r) => r.topic.id === "os").length,
    );
    expect(findSection("os", ["filesystem"])).toBeUndefined();
    // 모든 묶음은 아래에 레슨이 하나 이상 있다
    for (const s of allSections()) expect(sectionLessons(s).length).toBeGreaterThan(0);
  });

  it("첫 단계 묶음 id 와 레슨 slug 는 주제 안에서 겹치지 않는다 (같은 주소 자리를 쓴다)", () => {
    for (const topic of TOPICS) {
      const firstGroups = topic.children.filter((c) => c.kind === "group").map((c) => c.id);
      const slugs = allLessons()
        .filter((r) => r.topic.id === topic.id)
        .map((r) => r.lesson.slug);
      expect(firstGroups.filter((id) => slugs.includes(id))).toEqual([]);
    }
  });

  it("나누기 전 레슨과 뺀 레슨의 slug 는 레슨, 첫 단계 묶음과 겹치지 않고 그 묶음을 가리킨다 (ADR-0016)", () => {
    for (const topic of TOPICS) {
      const legacy = allSections()
        .filter((s) => s.topic.id === topic.id)
        .flatMap((s) => s.groups.at(-1)?.legacy ?? []);
      expect(new Set(legacy).size, topic.id).toBe(legacy.length);
      for (const slug of legacy) {
        expect(slug).toMatch(KEBAB);
        expect(findLesson(topic.id, slug), slug).toBeUndefined();
        expect(findSection(topic.id, [slug]), slug).toBeUndefined();
        expect(findLegacySection(topic.id, slug)?.groups.at(-1)?.legacy).toContain(slug);
      }
    }
  });

  it("사용자 지시로 뺀 자바 레슨의 옛 주소는 그 레슨이 있던 묶음을 가리킨다 (plans/0006)", () => {
    const retired: [topic: string, slug: string, group: string][] = [
      ["network", "java-dns-cache", "dns"],
      ["network", "java-icmp-reachable", "icmp"],
      ["network", "java-udp-and-df", "ip-fragmentation"],
      ["network", "http2-http3-and-java", "http"],
      ["network", "java-tls-truststore", "tls"],
      ["os", "java-thread-states", "states"],
      ["os", "java-processbuilder", "fork"],
    ];
    for (const [topic, slug, group] of retired) {
      expect(findLesson(topic, slug), slug).toBeUndefined();
      expect(findLegacySection(topic, slug)?.groups.at(-1)?.id, slug).toBe(group);
    }
  });
});
