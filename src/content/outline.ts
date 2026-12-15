// 빌드할 때 레슨 MDX 에서 절 제목(##, ###)을 뽑는다. 검색 색인과 레슨 쪽 목차가 쓴다.
// 서버(빌드)에서만 부른다: 파일 시스템을 읽는다.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "@/lib/i18n/config";
import { headingId, headingText } from "@/lib/heading";

export interface OutlineItem {
  id: string;
  text: string;
  depth: 2 | 3;
}

export function parseOutline(source: string): OutlineItem[] {
  const items: OutlineItem[] = [];
  let inFence = false;
  for (const line of source.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(##|###)\s+(.+?)\s*$/.exec(line);
    if (!m) continue;
    const text = headingText(m[2]);
    items.push({ id: headingId(text), text, depth: m[1].length as 2 | 3 });
  }
  return items;
}

export function lessonOutline(topicId: string, slug: string, locale: Locale): OutlineItem[] {
  const file = join(process.cwd(), "src", "content", topicId, `${slug}.${locale}.mdx`);
  try {
    return parseOutline(readFileSync(file, "utf8"));
  } catch {
    return [];
  }
}
