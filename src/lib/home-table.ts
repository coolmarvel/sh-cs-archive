// 레슨 표(홈, 주제 페이지, 묶음 페이지)의 줄 계산: 주제 칸과 단원 칸을 몇 줄에 걸쳐 합칠지(rowspan) 정한다.
// 단원 = 표가 보이는 단계 바로 아래 묶음(홈과 주제 페이지는 리눅스, 리눅스 페이지는 파일 시스템).
// 그보다 아래 묶음은 레슨 위 작은 글자로 남는다.
// 자바로 치면 정렬된 목록을 한 번 훑으며 같은 키가 이어지는 구간 길이를 세는 group-by 다.
import { lessonHref, sectionHref, type GroupEntry, type LessonRef } from "@/content/catalog";
import type { Locale } from "./i18n/config";

export interface HomeRow {
  ref: LessonRef;
  /** 이 줄에서 주제 칸을 그리면 합칠 줄 수, 그리지 않으면 0 */
  topicSpan: number;
  /** 이 줄에서 단원 칸을 그리면 합칠 줄 수, 그리지 않으면 0 */
  unitSpan: number;
  /** 표 단계 바로 아래 묶음. 묶음 없이 바로 달린 레슨은 null */
  unit: GroupEntry | null;
  /** 단원 아래의 묶음들 (바깥부터) */
  rest: readonly GroupEntry[];
}

const unitKey = (ref: LessonRef, depth: number) => `${ref.topic.id}/${ref.groups[depth]?.id ?? ""}`;

/** 같은 키가 i 번째부터 몇 줄 이어지는지 */
function runLength(refs: readonly LessonRef[], i: number, key: (r: LessonRef) => string): number {
  let n = 1;
  while (i + n < refs.length && key(refs[i + n]) === key(refs[i])) n += 1;
  return n;
}

/** depth: 표가 보이는 단계의 깊이 (홈과 주제 페이지 0, 첫 단계 묶음 페이지 1) */
export function homeRows(refs: readonly LessonRef[], depth = 0): HomeRow[] {
  const key = (r: LessonRef) => unitKey(r, depth);
  return refs.map((ref, i) => {
    const prev = refs[i - 1];
    const firstOfTopic = !prev || prev.topic.id !== ref.topic.id;
    const firstOfUnit = !prev || key(prev) !== key(ref);
    return {
      ref,
      topicSpan: firstOfTopic ? runLength(refs, i, (r) => r.topic.id) : 0,
      unitSpan: firstOfUnit ? runLength(refs, i, key) : 0,
      unit: ref.groups[depth] ?? null,
      rest: ref.groups.slice(depth + 1),
    };
  });
}

/** 주제마다 한 묶음으로 나눈다 (표의 tbody 단위) */
export function topicGroups(rows: readonly HomeRow[]): HomeRow[][] {
  const out: HomeRow[][] = [];
  for (const row of rows) {
    if (row.topicSpan > 0) out.push([]);
    out[out.length - 1].push(row);
  }
  return out;
}

/** 여러 줄에 걸쳐 합친 칸: 주제나 단원의 이름과 그 페이지. 묶음 없이 바로 달린 레슨의 단원 칸은 이름이 없다 */
export interface SpanCell {
  title: string;
  href: string;
  rows: number;
}

/** 표 한 줄을 그리는 데 쓰는 것만. 목록의 두 언어 글과 검색어까지 브라우저로 보내지 않는다 */
export interface TableRow {
  title: string;
  summary: string;
  /** 준비 중인 레슨은 주소가 없다 */
  href: string | null;
  /** 합친 칸은 첫 줄에만 있다 */
  topic?: SpanCell;
  unitCell?: SpanCell;
  /** 레슨 위 작은 글자: 단원 이름(좁은 화면에서만 보인다)과 그 아래 묶음들 */
  unit?: string;
  rest?: string;
}

/** 표를 그릴 줄. 주제마다 한 묶음(tbody)이다 */
export function tableRows(refs: readonly LessonRef[], depth: number, locale: Locale): TableRow[][] {
  return topicGroups(homeRows(refs, depth)).map((group) =>
    group.map(({ ref, topicSpan, unitSpan, unit, rest }): TableRow => {
      const { topic, lesson } = ref;
      const cell = (title: string, groups: readonly GroupEntry[], rows: number): SpanCell => ({
        title,
        href: sectionHref(locale, { topic, groups }),
        rows,
      });
      return {
        title: lesson.title[locale],
        summary: lesson.summary[locale],
        href: lesson.status === "published" ? lessonHref(locale, topic.id, lesson.slug) : null,
        ...(topicSpan > 0 && { topic: cell(topic.title[locale], [], topicSpan) }),
        ...(unitSpan > 0 && {
          unitCell: unit
            ? cell(unit.title[locale], ref.groups.slice(0, depth + 1), unitSpan)
            : { title: "", href: "", rows: unitSpan },
        }),
        ...(unit && { unit: unit.title[locale] }),
        ...(rest.length > 0 && { rest: rest.map((g) => g.title[locale]).join(" > ") }),
      };
    }),
  );
}
