// 왼쪽 목차의 트리를 레슨 목록에서 뽑는다. 제목과 주소만 남기므로 레슨 목록보다 훨씬 작다.
// nav-ko.static.ts, nav-en.static.ts 가 빌드할 때 불러 언어마다 파일 하나로 만든다 (ADR-0023).
import {
  TOPICS,
  lessonHref,
  sectionHref,
  type CatalogNode,
  type GroupEntry,
  type Topic,
} from "@/content/catalog";
import type { Locale } from "@/lib/i18n/config";

/** 목차 트리 마디. 주제와 묶음은 group(이름은 그 페이지 링크), 레슨은 lesson. 묶음은 몇 단계든 중첩된다 */
export type NavNode =
  | { kind: "group"; key: string; title: string; href: string; children: NavNode[] }
  | { kind: "lesson"; title: string; href: string; planned?: boolean };

export function navNodes(locale: Locale): NavNode[] {
  // 묶음 열쇠는 부모 경로를 이어 붙여 전체에서 겹치지 않게 한다 ("os/linux/filesystem")
  const toNav = (topic: Topic, node: CatalogNode, groups: GroupEntry[]): NavNode => {
    const parent = [topic.id, ...groups.map((g) => g.id)].join("/");
    if (node.kind === "lesson")
      return {
        kind: "lesson",
        title: node.title[locale],
        href: lessonHref(locale, topic.id, node.slug),
        ...(node.status === "planned" ? { planned: true } : null),
      };
    const path = [...groups, node];
    return {
      kind: "group",
      key: `${parent}/${node.id}`,
      title: node.title[locale],
      href: sectionHref(locale, { topic, groups: path }),
      children: node.children.map((c) => toNav(topic, c, path)),
    };
  };
  return TOPICS.map((topic) => ({
    kind: "group",
    key: topic.id,
    title: topic.title[locale],
    href: sectionHref(locale, { topic, groups: [] }),
    children: topic.children.map((c) => toNav(topic, c, [])),
  }));
}
