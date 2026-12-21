// 레슨 목록의 자료형과 조립 함수. catalog.ts 와 레슨 묶음 파일(<주제>/<묶음>.group.ts)이 함께 쓴다.
import type { Localized } from "@/lib/i18n/config";

export type LessonStatus = "published" | "planned";

export interface LessonEntry {
  kind: "lesson";
  /** URL 과 파일 이름에 쓰는 영어 kebab-case. 주제 안에서 겹치지 않는다 */
  slug: string;
  title: Localized;
  summary: Localized;
  keywords: Localized<string[]>;
  /** planned 는 목차에 회색으로만 보이고 페이지를 만들지 않는다 */
  status: LessonStatus;
}

export interface GroupEntry {
  kind: "group";
  /** 같은 부모 안에서 겹치지 않는 영어 kebab-case (목차 펼침 상태의 열쇠) */
  id: string;
  title: Localized;
  /** 묶음 페이지 제목 아래 한 줄 (주제의 summary 와 같은 자리) */
  summary: Localized;
  children: CatalogNode[];
  /**
   * 이 묶음 페이지를 보여 줄 옛 slug 들. 큰 레슨 하나를 이 묶음으로 나누었을 때 그 레슨의 slug(ADR-0016)와,
   * 이 묶음에서 뺀 레슨의 slug(plans/0006, 자바 레슨). 옛 주소 /learn/<주제>/<slug>/ 가 이 묶음 페이지를
   * 보여 주어 걸어 둔 링크가 깨지지 않는다. 자바로 치면 옛 이름을 새 클래스로 넘겨주는 @Deprecated 위임이다.
   */
  legacy?: readonly string[];
}

export type CatalogNode = LessonEntry | GroupEntry;

export interface Topic {
  id: string;
  title: Localized;
  summary: Localized;
  children: CatalogNode[];
}

export const group = (
  id: string,
  title: Localized,
  summary: Localized,
  children: CatalogNode[],
  legacy?: string | readonly string[],
): GroupEntry => ({
  kind: "group",
  id,
  title,
  summary,
  children,
  ...(legacy ? { legacy: typeof legacy === "string" ? [legacy] : legacy } : {}),
});

export const lesson = (entry: Omit<LessonEntry, "kind">): LessonEntry => ({
  kind: "lesson",
  ...entry,
});
