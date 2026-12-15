import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TOPICS, allLessons, findLesson, lessonHref, publishedLessons } from "./catalog";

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

  it("공개 레슨마다 MDX 본문 파일이 있다", () => {
    for (const { topic, lesson } of publishedLessons()) {
      expect(existsSync(join(CONTENT_DIR, topic.id, `${lesson.slug}.mdx`)), lesson.slug).toBe(true);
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
        expect(published.has(`${dir.name}/${file.replace(/\.mdx$/, "")}`), file).toBe(true);
      }
    }
  });

  it("주소와 조회가 서로 맞는다", () => {
    expect(lessonHref("start", "how-to-read")).toBe("/learn/start/how-to-read/");
    expect(findLesson("start", "how-to-read")?.lesson.status).toBe("published");
    expect(findLesson("start", "missing")).toBeUndefined();
  });
});
