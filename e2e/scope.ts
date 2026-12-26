// e2e 실행 범위 결정 (ADR-0017).
// 기본(E2E_SCOPE=full 또는 미지정)은 전체 페이지를 검증한다.
// E2E_SCOPE=changed 면 git 변경분(또는 E2E_SLUGS)을 읽어 바뀐 레슨, 묶음, 주제와 홈만 좁혀 빠르게 검증한다.
// 단, 공용 화면·CSS·부품·라이브러리가 바뀌었으면 안전을 위해 자동으로 full 로 전환한다.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  allSections,
  findLesson,
  lessonHref,
  publishedLessons,
  sectionHref,
  sectionLessons,
  type LessonRef,
} from "../src/content/catalog";

export interface E2eScope {
  mode: "full" | "changed";
  reason: string;
  lessons: readonly LessonRef[];
  pages: readonly string[];
  lessonKeys: ReadonlySet<string>;
}

const ROOT = process.cwd();

/** 장면 도구(ADR-0015)를 쓰는 레슨인지 MDX import 로 판별한다 */
export function usesStageKit(topicId: string, slug: string): boolean {
  const file = join(ROOT, "src", "content", topicId, `${slug}.ko.mdx`);
  if (!existsSync(file)) return false;
  return /@\/animations\/[a-z0-9-]+\/scene"/.test(readFileSync(file, "utf8"));
}

/** 레슨이 import 하는 애니메이션 폴더 이름 목록 */
function animationImports(topicId: string, slug: string): string[] {
  const file = join(ROOT, "src", "content", topicId, `${slug}.ko.mdx`);
  if (!existsSync(file)) return [];
  const text = readFileSync(file, "utf8");
  return [...text.matchAll(/@\/animations\/([a-z0-9-]+)\//g)].map((m) => m[1]);
}

/** globals.css 변경이 옛 .stage-* 규칙 삭제뿐인지 확인한다 */
function isOnlyLegacyStageCssDeletion(baseRef?: string): boolean {
  try {
    const args = baseRef
      ? ["diff", "-U0", `${baseRef}...HEAD`, "--", "src/app/globals.css"]
      : ["diff", "-U0", "HEAD", "--", "src/app/globals.css"];
    const diff = execFileSync("git", args, { cwd: ROOT, encoding: "utf8" });
    const lines = diff.split("\n").filter((l) => /^[+-]/.test(l) && !/^(?:\+\+\+|---)/.test(l));
    if (lines.length === 0) return true;
    // 새 줄 추가(+)가 하나라도 있으면 공용 CSS 변경으로 본다
    if (lines.some((l) => l.startsWith("+"))) return false;
    // 삭제된 최상위 선택자 줄이 모두 .stage- 계열인지 확인
    const selectors = lines.filter((l) => /^-(?:\.|#|\[|@|[a-z])/i.test(l));
    return selectors.length > 0 && selectors.every((l) => /^-\.stage-/.test(l));
  } catch {
    return false;
  }
}

/** 작업 트리(또는 E2E_BASE_REF 대비)에서 바뀐 파일 경로 목록 */
function gitChangedFiles(baseRef?: string): string[] {
  try {
    const out = new Set<string>();
    if (baseRef) {
      const committed = execFileSync("git", ["diff", "--name-only", `${baseRef}...HEAD`], {
        cwd: ROOT,
        encoding: "utf8",
      });
      for (const line of committed.split("\n")) if (line.trim()) out.add(line.trim());
    }
    const status = execFileSync("git", ["status", "--porcelain", "-uall"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    for (const line of status.split("\n")) {
      if (!line.trim()) continue;
      const body = line.slice(3).trim();
      const arrow = body.indexOf(" -> ");
      out.add(arrow >= 0 ? body.slice(arrow + 4) : body);
    }
    return [...out];
  } catch {
    return [];
  }
}

/** 파일 경로가 레슨 내용·문서·설정 밖의 공용 앱/부품 코드인지 판별 */
function isSharedCodeChange(file: string, baseRef?: string): boolean {
  if (file === "src/app/globals.css") return !isOnlyLegacyStageCssDeletion(baseRef);
  if (
    file.startsWith("docs/") ||
    file.startsWith("e2e/") ||
    file.startsWith(".vscode/") ||
    // 도구 스크립트와 단위 시험은 사이트에 들어가지 않는다
    file.startsWith("scripts/") ||
    (file.startsWith("src/lib/") && file.endsWith(".test.ts")) ||
    file.startsWith("src/content/") ||
    file.startsWith("src/animations/") ||
    file === "DESIGN.md" ||
    file === "README.md" ||
    file === "AGENTS.md" ||
    file === "CLAUDE.md" ||
    file === "package.json" ||
    file === "package-lock.json" ||
    file === "tsconfig.json"
  ) {
    // src/content 공용 모델/로더/테스트 외의 레슨 파일만 허용
    if (
      file === "src/content/catalog-model.ts" ||
      file === "src/content/outline.ts" ||
      file.endsWith("src/animations/scenes.test.ts")
    ) {
      return true;
    }
    return false;
  }
  return true;
}

const ALL_PUBLISHED = publishedLessons();
const ALL_SECTIONS = allSections();

export const ALL_SITE_PAGES: readonly string[] = [
  "/",
  "/en/",
  ...ALL_PUBLISHED.flatMap(({ topic, lesson }) => [
    lessonHref("ko", topic.id, lesson.slug),
    lessonHref("en", topic.id, lesson.slug),
  ]),
  ...ALL_SECTIONS.flatMap((s) => [sectionHref("ko", s), sectionHref("en", s)]),
];

function buildScope(): E2eScope {
  const full = (reason: string): E2eScope => ({
    mode: "full",
    reason,
    lessons: ALL_PUBLISHED,
    pages: ALL_SITE_PAGES,
    lessonKeys: new Set(ALL_PUBLISHED.map(({ topic, lesson }) => `${topic.id}/${lesson.slug}`)),
  });

  const explicitSlugs = process.env.E2E_SLUGS?.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const wantChanged = process.env.E2E_SCOPE === "changed" || Boolean(explicitSlugs?.length);
  if (!wantChanged) return full("default full");

  const pickedKeys = new Set<string>();
  const addLesson = (topicId: string, slug: string) => {
    if (findLesson(topicId, slug)?.lesson.status === "published") {
      pickedKeys.add(`${topicId}/${slug}`);
    }
  };

  if (explicitSlugs?.length) {
    for (const raw of explicitSlugs) {
      if (raw.includes("/")) {
        const [t, s] = raw.split("/");
        addLesson(t, s);
      } else {
        for (const ref of ALL_PUBLISHED) {
          if (ref.lesson.slug === raw) pickedKeys.add(`${ref.topic.id}/${ref.lesson.slug}`);
        }
      }
    }
  } else {
    const baseRef = process.env.E2E_BASE_REF;
    const files = gitChangedFiles(baseRef);
    const shared = files.find((f) => isSharedCodeChange(f, baseRef));
    if (shared) return full(`shared file changed: ${shared}`);

    const animToLessons = new Map<string, LessonRef[]>();
    for (const ref of ALL_PUBLISHED) {
      for (const anim of animationImports(ref.topic.id, ref.lesson.slug)) {
        const list = animToLessons.get(anim) ?? [];
        list.push(ref);
        animToLessons.set(anim, list);
      }
    }

    for (const file of files) {
      const mLesson =
        /^src\/content\/([a-z0-9-]+)\/([a-z0-9-]+)\.(?:ko\.mdx|en\.mdx|quiz\.ts)$/.exec(file);
      if (mLesson) {
        addLesson(mLesson[1], mLesson[2]);
        continue;
      }
      const mAnim = /^src\/animations\/([a-z0-9-]+)\//.exec(file);
      if (mAnim) {
        for (const ref of animToLessons.get(mAnim[1]) ?? []) {
          pickedKeys.add(`${ref.topic.id}/${ref.lesson.slug}`);
        }
        continue;
      }
      const mGroup = /^src\/content\/([a-z0-9-]+)\/([a-z0-9-]+)\.group\.ts$/.exec(file);
      if (mGroup) {
        const groupText = existsSync(join(ROOT, file))
          ? readFileSync(join(ROOT, file), "utf8")
          : "";
        for (const mSlug of groupText.matchAll(/(?:lesson\(\s*|slug:\s*)"([a-z0-9-]+)"/g)) {
          addLesson(mGroup[1], mSlug[1]);
        }
      }
    }
  }

  if (pickedKeys.size === 0) {
    // 레슨 변경 없이 문서/테스트만 바뀐 경우: 홈 + 대표 레슨 1편만 가볍게 확인
    return {
      mode: "changed",
      reason: "no lesson files changed (core smoke + home only)",
      lessons: [],
      pages: ["/", "/en/"],
      lessonKeys: new Set(),
    };
  }

  const lessons = ALL_PUBLISHED.filter(({ topic, lesson }) =>
    pickedKeys.has(`${topic.id}/${lesson.slug}`),
  );
  const pages = new Set<string>(["/", "/en/"]);
  for (const ref of lessons) {
    pages.add(lessonHref("ko", ref.topic.id, ref.lesson.slug));
    pages.add(lessonHref("en", ref.topic.id, ref.lesson.slug));
  }
  for (const sec of ALL_SECTIONS) {
    const has = sectionLessons(sec).some(({ topic, lesson }) =>
      pickedKeys.has(`${topic.id}/${lesson.slug}`),
    );
    if (has) {
      pages.add(sectionHref("ko", sec));
      pages.add(sectionHref("en", sec));
    }
  }

  return {
    mode: "changed",
    reason: `${lessons.length} changed lesson(s), ${pages.size} page(s)`,
    lessons,
    pages: [...pages],
    lessonKeys: pickedKeys,
  };
}

export const E2E_SCOPE: E2eScope = buildScope();
