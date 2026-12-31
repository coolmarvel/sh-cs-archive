// 애니메이션 모음의 재생 목록 (ADR-0025). 목록은 레슨 목록에서 뽑으므로, 그럴 수 있게 하는 약속을 여기서 지킨다.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { allSections, findSection, publishedLessons, sectionLessons } from "./catalog";
import {
  TYPED_SCENES,
  clipLists,
  galleryHref,
  galleryTopics,
  playlists,
  sectionGalleryHref,
} from "./gallery";

const SRC = join(process.cwd(), "src");
const read = (...path: string[]) => readFileSync(join(SRC, ...path), "utf8");

describe("재생 목록", () => {
  it("시작하기를 뺀 모든 공개 레슨이 목차 순서로 한 번씩 들어 있다", () => {
    const listed = playlists().flatMap(({ topic, lessons }) =>
      lessons.map(({ slug }) => `${topic.id}/${slug}`),
    );
    const published = publishedLessons()
      .filter(({ topic }) => topic.id !== "start")
      .map(({ topic, lesson }) => `${topic.id}/${lesson.slug}`);
    expect(listed).toEqual(published);
    expect(galleryTopics().map(({ id }) => id)).toEqual(["os", "network", "dsa", "db"]);
  });

  it("레슨마다 장면이 하나이고 그 이름이 레슨의 slug 다", () => {
    const wrong = playlists().flatMap(({ topic, lessons }) =>
      lessons.filter(({ slug }) => {
        const scenes = [
          ...read("content", topic.id, `${slug}.ko.mdx`).matchAll(/<Scene of="(.+?)"/g),
        ];
        return scenes.length !== 1 || scenes[0][1] !== slug;
      }),
    );
    expect(wrong.map(({ slug }) => slug)).toEqual([]);
  });

  it("직접 입력 표시가 붙은 장면은 값을 받는 장면과 같다", () => {
    const listed = new Set(publishedLessons().map(({ lesson }) => lesson.slug));
    const typed = readdirSync(join(SRC, "animations"), { withFileTypes: true })
      .filter((d) => d.isDirectory() && listed.has(d.name))
      .map(({ name }) => name)
      .filter((name) => /^export const input\b/m.test(read("animations", name, "frames.ts")));
    expect([...TYPED_SCENES].sort()).toEqual(typed.sort());
  });

  it("한 주제 안에서 재생 목록은 위 묶음까지 적으면 이름이 겹치지 않고, 빈 목록이 없다", () => {
    for (const { id } of galleryTopics())
      for (const locale of ["ko", "en"] as const) {
        const lists = clipLists(locale, id);
        const full = lists.map(({ trail, title }) => [...trail, title].join(" > "));
        expect(new Set(full).size, `${locale} ${id}`).toBe(lists.length);
        expect(lists.every(({ clips }) => clips.length > 0)).toBe(true);
      }
  });

  it("브라우저에 넘기는 목록은 그 언어의 이름과 요약, 위 묶음의 이름만 담는다", () => {
    const lists = clipLists("en", "dsa");
    const sorting = lists.find(({ title }) => title === "Sorting")!;
    expect(sorting.trail).toEqual([]);
    expect(sorting.clips[0]).toEqual({
      slug: "insertion-sort",
      title: "Insertion sort: slotting cards into your hand",
      summary: expect.any(String),
      typed: true,
    });
    expect(sorting.clips[1]).not.toHaveProperty("typed");
    const inodes = clipLists("ko", "os").find(({ title }) => title === "inode 와 링크")!;
    expect(inodes.trail).toEqual(["리눅스", "파일 시스템"]);
  });
});

describe("모음의 주소", () => {
  it("첫 쪽, 주제, 장면", () => {
    expect(galleryHref("ko")).toBe("/gallery/");
    expect(galleryHref("en", "dsa")).toBe("/en/gallery/dsa/");
    expect(galleryHref("en", "dsa", "heapify")).toBe("/en/gallery/dsa/?scene=heapify");
  });

  it("주제나 묶음에서 가면 그 안의 첫 애니메이션이고, 시작하기에는 없다", () => {
    expect(sectionGalleryHref("ko", findSection("dsa", ["sorting"])!)).toBe(
      "/gallery/dsa/?scene=insertion-sort",
    );
    for (const section of allSections()) {
      const first = sectionLessons(section).find(({ lesson }) => lesson.status === "published");
      const href = sectionGalleryHref("en", section);
      if (section.topic.id === "start") expect(href).toBeNull();
      else expect(href).toBe(`/en/gallery/${section.topic.id}/?scene=${first!.lesson.slug}`);
    }
  });
});
