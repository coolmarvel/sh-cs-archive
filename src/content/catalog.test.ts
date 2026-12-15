import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import {
  TOPICS,
  adjacentLessons,
  allLessons,
  findLesson,
  lessonHref,
  publishedLessons,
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
});
