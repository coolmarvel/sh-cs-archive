// 애니메이션 모음(/gallery/)의 재생 목록 (ADR-0025). 레슨마다 장면이 하나이고 그 이름이 레슨의 slug 라서(gallery.test.ts)
// 레슨 목록에서 그대로 뽑는다. 레슨이 바로 달린 묶음(정렬, 파일 서술자와 파이프) 하나가 재생 목록 하나다.
import { withLocale, type Locale } from "@/lib/i18n/config";
import { sceneSearch } from "@/lib/player/step-link";
import {
  TOPICS,
  publishedLessons,
  type GroupEntry,
  type LessonEntry,
  type SectionRef,
  type Topic,
} from "./catalog";

/** 값을 직접 넣어 돌려 볼 수 있는 장면 (ADR-0024). gallery.test.ts 가 장면과 견준다 */
export const TYPED_SCENES: ReadonlySet<string> = new Set([
  "adding-and-multiplying-loops",
  "best-worst-average",
  "big-o-notation",
  "binary-search-halving",
  "bst-find-and-insert",
  "counting-steps",
  "growth-when-doubled",
  "heap-pop",
  "heap-push",
  "heapify",
  "hidden-loops",
  "how-big-can-n-be",
  "insertion-sort",
  "logarithm-by-halving",
  "merge-sort",
  "quick-partition",
  "quick-sort",
  "space-for-time",
  "tree-height",
  "work-per-layer",
]);

/** 재생 목록 하나. groups 는 이 목록이 되는 묶음(unit)의 위에 있는 묶음들이다 */
export interface PlaylistRef extends SectionRef {
  unit: GroupEntry;
  lessons: readonly LessonEntry[];
}

/** 모든 재생 목록 (목차 순서). 묶음 없이 주제에 바로 달린 레슨(사용법)은 넣지 않는다 */
export function playlists(topicId?: string): PlaylistRef[] {
  const found = new Map<GroupEntry, PlaylistRef & { lessons: LessonEntry[] }>();
  for (const { topic, lesson, groups } of publishedLessons()) {
    const unit = groups.at(-1);
    if (!unit || (topicId !== undefined && topic.id !== topicId)) continue;
    const list = found.get(unit) ?? { topic, groups: groups.slice(0, -1), unit, lessons: [] };
    list.lessons.push(lesson);
    found.set(unit, list);
  }
  return [...found.values()];
}

/** 재생 목록이 있는 주제 */
export const galleryTopics = (): Topic[] => TOPICS.filter(({ id }) => playlists(id).length > 0);

/** 모음의 첫 쪽, 주제 쪽, 또는 주제 쪽에서 장면 하나를 고른 주소 */
export function galleryHref(locale: Locale, topicId?: string, scene?: string): string {
  const path = topicId ? `/gallery/${topicId}/` : "/gallery/";
  return withLocale(locale, path) + (scene ? sceneSearch(scene) : "");
}

/** 이 주제나 묶음의 첫 장면을 고른 주소. 장면이 없는 주제(시작하기)는 null */
export function sectionGalleryHref(locale: Locale, { topic, groups }: SectionRef): string | null {
  const first = playlists(topic.id).find((list) =>
    groups.every((group, i) => [...list.groups, list.unit][i] === group),
  );
  return first ? galleryHref(locale, topic.id, first.lessons[0].slug) : null;
}

/** 주제 쪽이 브라우저에 넘기는 장면 하나 */
export interface Clip {
  /** 레슨의 slug 이자 장면의 이름 */
  slug: string;
  title: string;
  summary: string;
  /** 값을 직접 넣을 수 있다 */
  typed?: true;
}

/** 주제 쪽이 브라우저에 넘기는 재생 목록 하나 */
export interface ClipList {
  title: string;
  /** 위 묶음들의 이름 (리눅스, 파일 시스템). 주제에 바로 달린 묶음은 비어 있다 */
  trail: readonly string[];
  clips: readonly Clip[];
}

export const clipLists = (locale: Locale, topicId: string): ClipList[] =>
  playlists(topicId).map(({ groups, unit, lessons }) => ({
    title: unit.title[locale],
    trail: groups.map((group) => group.title[locale]),
    clips: lessons.map(({ slug, title, summary }) => ({
      slug,
      title: title[locale],
      summary: summary[locale],
      ...(TYPED_SCENES.has(slug) && { typed: true as const }),
    })),
  }));
