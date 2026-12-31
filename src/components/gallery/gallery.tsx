"use client";

// 애니메이션 모음의 주제 쪽 (/gallery/<주제>/, ADR-0025): 재생기와 그 아래 이어 보기 줄, 지금 장면의 소개, 재생 목록.
// 무엇을 보고 있는지는 주소(?scene=)에만 둔다. 고르면 주소를 바꾸고, 바뀐 주소를 읽어 장면을 갈아 끼운다.
// 그래서 새로 고침, 뒤로 가기, 주소 나누기에 따로 할 일이 없다. 쪽은 다시 받지 않고 장면의 파일 하나만 받는다.
import { useSearchParams } from "next/navigation";
import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { Scene, type SceneName } from "@/animations/registry";
import { Crumbs } from "@/components/pages/crumbs";
import { PlaylistContext, newBaton } from "@/components/player/playlist";
import { QuietLink } from "@/components/quiet-link";
import type { Clip, ClipList } from "@/content/gallery";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import { sceneIn, sceneSearch } from "@/lib/player/step-link";

/**
 * 탭과 방문 기록에 장면의 이름이 남게 한다. 쪽은 주제마다 하나라 HTML 의 제목은 주제의 이름이고, Next 가 그 제목을
 * 화면이 뜬 뒤에 다시 써서 한 번 바꾸는 것으로는 남지 않는다. 떠나는 순간에 그쳐야 다음 쪽의 제목을 건드리지 않는다
 */
function useTabTitle(title: string) {
  useLayoutEffect(() => {
    const put = () => {
      if (document.title !== title) document.title = title;
    };
    put();
    const watch = new MutationObserver(put);
    watch.observe(document.head, { childList: true, characterData: true, subtree: true });
    return () => watch.disconnect();
  }, [title]);
}

export interface GalleryProps {
  /** 주제의 이름과 주소: 이 쪽과, 레슨들이 있는 쪽 */
  topic: { title: string; href: string; learn: string };
  /** 모음의 첫 쪽 */
  home: string;
  lists: readonly ClipList[];
}

/** 주소의 장면이 놓인 자리. 장면이 없거나 이 주제에 없는 이름이면 첫 장면이다 */
const placeOf = (clips: readonly { clip: Clip }[], scene: string | null) =>
  Math.max(
    0,
    clips.findIndex(({ clip }) => clip.slug === scene),
  );

export function Gallery({ topic, home, lists }: GalleryProps) {
  const locale = useLocale();
  const { siteName, gallery: m } = useMessages();
  const clips = useMemo(
    () => lists.flatMap((list) => list.clips.map((clip) => ({ clip, list }))),
    [lists],
  );
  const at = placeOf(clips, useSearchParams().get("scene"));
  const { clip, list } = clips[at];
  const [auto, setAuto] = useState(true);
  const [baton] = useState(newBaton);
  const screenRef = useRef<HTMLDivElement>(null);
  useTabTitle(`${clip.title} | ${siteName}`);

  const hrefOf = useCallback((slug: string) => topic.href + sceneSearch(slug), [topic.href]);
  /** 가고 있는 장면의 자리. 고른 장면의 파일을 받는 동안에는 앞 장면이 남아 있어 주소가 화면보다 앞선다 */
  const heading = useCallback(() => placeOf(clips, sceneIn(window.location.search)), [clips]);
  /** 장면을 고른다. 주소를 기록에 쌓아 뒤로 가기로 앞의 장면에 돌아온다 */
  const open = (slug: string) => {
    if (slug !== clips[heading()].clip.slug) window.history.pushState(null, "", hrefOf(slug));
    // 목록이 재생기 아래에 있는 좁은 화면에서는 재생기가 보이게 올라간다
    screenRef.current?.scrollIntoView({ block: "nearest" });
  };
  /** 이웃한 장면으로. 빨리 두 번 누르면 두 칸을 간다 */
  const move = (step: 1 | -1) => {
    const to = clips[heading() + step];
    if (to) open(to.clip.slug);
  };

  const playlist = useMemo(
    () => ({
      scene: clip.slug,
      baton,
      auto,
      // 재생 목록의 끝에서 멈춘다. 저절로 넘어간 장면은 기록에 쌓지 않는다
      next: () => {
        // 고른 장면의 파일을 받는 동안 앞 장면이 끝났다. 고른 쪽으로 이미 가고 있다
        if (heading() !== at) return true;
        const after = clips[at + 1];
        if (after?.list !== list) return false;
        window.history.replaceState(null, "", hrefOf(after.clip.slug));
        return true;
      },
    }),
    [clip, baton, auto, clips, at, list, hrefOf, heading],
  );

  /** 목록에서 고르면 새 재생기가 초점을 받아 스페이스바와 화살표가 바로 듣는다. 새 탭으로 여는 것은 브라우저에 맡긴다 */
  const onPick = (event: MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    const here = slug === clip.slug;
    if (here) screenRef.current?.querySelector("figure")?.focus({ preventScroll: true });
    baton.write({ focused: !here });
    open(slug);
  };

  /** N 다음, P 이전. 재생기와 이어 보기 줄에 초점이 있을 때만 받고, 입력칸에서는 글자다 */
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const { target } = event;
    if (event.ctrlKey || event.metaKey || event.altKey || target instanceof HTMLSelectElement)
      return;
    if (target instanceof HTMLInputElement && target.type === "text") return;
    const key = event.key.toLowerCase();
    if (key !== "n" && key !== "p") return;
    event.preventDefault();
    move(key === "n" ? 1 : -1);
  };

  const n = list.clips.indexOf(clip) + 1;
  return (
    <>
      <Crumbs
        locale={locale}
        items={[
          { label: m.title, href: home },
          { label: topic.title, href: topic.href },
          ...list.trail.map((label) => ({ label })),
        ]}
        current={list.title}
      />
      <div className="gallery">
        <div className="gallery__layout">
          <div>
            <div ref={screenRef} className="gallery__screen" onKeyDown={onKeyDown}>
              <PlaylistContext value={playlist}>
                <Scene key={clip.slug} of={clip.slug as SceneName} />
              </PlaylistContext>
              <div className="sh-toolbar gallery__bar" role="toolbar" aria-label={m.controls}>
                <button
                  type="button"
                  className="sh-btn"
                  title={m.prevKey}
                  disabled={at === 0}
                  onClick={() => move(-1)}
                >
                  {m.prev}
                </button>
                <button
                  type="button"
                  className="sh-btn"
                  title={m.nextKey}
                  disabled={at === clips.length - 1}
                  onClick={() => move(1)}
                >
                  {m.next}
                </button>
                <span className="gallery__place sh-tnum">{m.place(n, list.clips.length)}</span>
                <label className="sh-check" title={m.autoHint}>
                  <input
                    type="checkbox"
                    checked={auto}
                    onChange={(event) => setAuto(event.target.checked)}
                  />
                  {m.auto}
                </label>
              </div>
            </div>
            <h1 className="gallery__title" aria-live="polite">
              {keepText(clip.title)}
            </h1>
            <p className="gallery__summary">{keepText(clip.summary)}</p>
            <QuietLink className="sh-btn" href={`${topic.learn}${clip.slug}/`}>
              {m.read}
            </QuietLink>
          </div>
          <nav className="sh-panel gallery__list" aria-label={m.list}>
            <div className="sh-panel__title">{m.list}</div>
            <div className="sh-toolbar sh-toolbar--option">
              <select
                className="sh-select gallery__choice"
                aria-label={m.list}
                value={lists.indexOf(list)}
                onChange={(event) => open(lists[Number(event.target.value)].clips[0].slug)}
              >
                <ListOptions lists={lists} />
              </select>
            </div>
            <ol className="gallery__clips">
              {list.clips.map(({ slug, title: name, typed }, i) => (
                <li key={slug}>
                  <a
                    className="gallery__clip"
                    href={hrefOf(slug)}
                    aria-current={slug === clip.slug ? "true" : undefined}
                    onClick={(event) => onPick(event, slug)}
                  >
                    <span className="gallery__number sh-tnum">{i + 1}</span>
                    <span>{keepText(name)}</span>
                    {typed ? <span className="sh-chip">{m.typed}</span> : null}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>
    </>
  );
}

/** 재생 목록 고르기의 선택지. 같은 묶음 아래의 목록이 이어지면 묶음 이름으로 모은다 */
function ListOptions({ lists }: Pick<GalleryProps, "lists">) {
  const runs: { trail: string; from: number; lists: ClipList[] }[] = [];
  lists.forEach((list, from) => {
    const trail = list.trail.join(" > ");
    const run = runs.at(-1);
    if (run?.trail === trail) run.lists.push(list);
    else runs.push({ trail, from, lists: [list] });
  });
  return runs.map((run) => {
    const options = run.lists.map((list, i) => (
      <option key={list.title} value={run.from + i}>
        {list.title}
      </option>
    ));
    return run.trail ? (
      <optgroup key={run.from} label={run.trail}>
        {options}
      </optgroup>
    ) : (
      options
    );
  });
}
