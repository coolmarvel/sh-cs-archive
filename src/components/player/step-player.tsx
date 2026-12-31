"use client";

// 모든 애니메이션이 함께 쓰는 단계 재생기.
// 화면 틀(제목 띠, 도구모음, 상태 줄)은 sh-classic 부품 그대로, 움직임은 무대(.anim__stage) 안에서만 허용한다.
import {
  useContext,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import {
  SPEEDS,
  initPlayer,
  lastIndex,
  playerReducer,
  stepIntervalMs,
  type Frame,
  type PlaybackSpeed,
  type PlayerAction,
} from "@/lib/player/player";
import { useMessages } from "@/lib/i18n/locale-context";
import {
  IconExitFullscreen,
  IconFirst,
  IconFullscreen,
  IconLink,
  IconNext,
  IconPause,
  IconPlay,
  IconPrev,
} from "./icons";
import { keepText } from "@/lib/keep-words";
import { formatStepLink } from "@/lib/player/step-link";
import { PlaylistContext, screenOf } from "./playlist";
import { applyStepLink, currentScenario, figureNumber, registerPlayer } from "./step-link-dom";

export interface StepPlayerProps<S> {
  title: string;
  /** 고른 시나리오의 단계들. 다른 배열이 오면 처음 단계로 간다 */
  frames: readonly Frame<S>[];
  /** 현재 단계의 장면. 무대 안에 그린다 */
  renderStage: (frame: Frame<S>) => ReactNode;
  /** 시나리오 고르기 같은 보조 조작. 제목 띠 아래 옵션 줄에 놓인다 */
  options?: ReactNode;
  /** 직접 입력 (ADR-0024) */
  input?: {
    /** 입력 줄. 옵션 줄 아래에 놓인다. 직접 입력을 고르지 않았으면 null */
    form: ReactNode;
    /** 지금 단계를 만든 글. 단계 주소에 적는다 */
    texts?: readonly string[];
    /** 주소에 적힌 글을 넣는다. 바뀌지 않는 함수여야 한다 */
    fill: (texts: readonly string[]) => void;
  };
  /**
   * 마지막 단계까지 제 시간만큼 보였을 때 (애니메이션 모음, ADR-0025). 이어서 보일 단계나 장면으로 바꾸었으면 true 를
   * 돌려주고, 그때 재생이 이어진다. 넘기지 않으면(레슨 쪽) 마지막 단계에 닿는 대로 멈춘다
   */
  onEnd?: () => boolean;
}

/** 무대가 눈에 보이나. 탭을 떠났거나 스크롤로 벗어나 있으면 false */
function useInSight(ref: RefObject<HTMLElement | null>): boolean {
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let near = true;
    const tell = () => setSeen(near && !document.hidden);
    const watch = new IntersectionObserver((entries) => {
      near = entries[entries.length - 1].isIntersecting;
      tell();
    });
    watch.observe(el);
    document.addEventListener("visibilitychange", tell);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", tell);
    };
  }, [ref]);
  return seen;
}

/** 바뀌지 않는 브라우저 값(요소 전체 화면 지원)을 읽을 때 쓰는 빈 구독. 서버 렌더는 false, 브라우저는 실제 값 */
const noSubscribe = () => () => undefined;
const subscribeFullscreen = (tell: () => void) => {
  document.addEventListener("fullscreenchange", tell);
  return () => document.removeEventListener("fullscreenchange", tell);
};

export function StepPlayer<S>({
  title,
  frames,
  renderStage,
  options,
  input,
  onEnd,
}: StepPlayerProps<S>) {
  const m = useMessages().player;
  const playlist = useContext(PlaylistContext);
  const baton = playlist?.baton;
  /** 모음에서 재생하며 보던 중인가. 그러면 새로 온 단계들도 바로 재생한다. 제 값을 넣어 볼 때는 처음 단계에서 기다린다 */
  const watching = () => baton?.read().playing && !input?.form;
  const [player, dispatch] = useReducer(playerReducer, frames.length, (total) =>
    initPlayer(total, baton?.read().speed, watching()),
  );
  /** 보는 사람이 한 일. 재생하며 보는지와 속도를 다음 장면이 이어받게 적어 둔다. 시간이 되어 넘어가는 것은 적지 않는다 */
  const act = (action: PlayerAction) => {
    dispatch(action);
    const { playing, speed } = playerReducer(player, action);
    // 끝까지 보고 속도만 바꾼 사람은 멈춘 것이 아니다
    baton?.write(action.type === "speed" ? { speed } : { playing });
  };
  // 시나리오를 바꿔도 재생기는 그대로 두고 단계만 갈아 끼운다. 새로 만들면 전체 화면이 풀리고 고른 속도와 초점을 잃는다
  const [loaded, setLoaded] = useState(frames);
  if (loaded !== frames) {
    setLoaded(frames);
    dispatch({ type: "load", total: frames.length, playing: watching() });
  }
  const last = lastIndex(player);
  const frame = frames[Math.min(player.index, frames.length - 1)];
  const dwellMs = stepIntervalMs(player.speed, frame?.caption);
  const figureRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  // 보이지 않는 동안에는 단계를 넘기지 않고 기다렸다가 다시 보이면 이어 간다. 놓치는 단계가 없고 헛일도 하지 않는다
  const inSight = useInSight(sceneRef);
  const running = player.playing && inSight;
  // 복사 단추를 누른 단계. 그 단계에 머무는 동안만 상태 줄에 결과를 보인다
  const [linkNote, setLinkNote] = useState<{ frame: Frame<S>; copied: boolean } | null>(null);
  // 전체 화면: 브라우저가 요소 전체 화면을 지원할 때만 단추를 보인다(아이폰 Safari 는 동영상만 지원)
  const canFullscreen = useSyncExternalStore(
    noSubscribe,
    () => document.fullscreenEnabled === true,
    () => false,
  );
  const fullscreen = useSyncExternalStore(
    subscribeFullscreen,
    () => document.fullscreenElement !== null,
    () => false,
  );

  const fill = input?.fill;
  // 단계 주소 (ADR-0010): 이 재생기의 손잡이를 등록하고 figure 에 id 를 단 뒤, 주소가 가리키면 적용한다
  useEffect(() => {
    const fig = figureRef.current;
    if (!fig) return;
    registerPlayer(fig, {
      seek: (index) => dispatch({ type: "seek", index }),
      // 바로 그려야 다음에 부르는 seek 가 새 단계들 위에서 움직인다
      fill: (texts) => flushSync(() => fill?.(texts)),
    });
    void applyStepLink(fig);
  }, [fill]);

  // 앞 장면의 재생기에 초점이 있었으면 이어받는다 (애니메이션 모음). 사라지기 바로 전에 적어 두어야 해서 layout effect 다
  useLayoutEffect(() => {
    const fig = figureRef.current;
    if (!fig || !baton) return;
    if (baton.read().focused) {
      baton.write({ focused: false });
      fig.focus({ preventScroll: true });
    }
    return () => {
      if (fig.contains(document.activeElement)) baton.write({ focused: true });
    };
  }, [baton]);

  /** 지금 단계를 제 시간만큼 보였다 */
  const onDwellEnd = useEffectEvent(() => {
    if (player.index < last) dispatch({ type: "tick", hold: onEnd !== undefined });
    else if (!onEnd?.()) dispatch({ type: "pause" });
  });
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => onDwellEnd(), dwellMs);
    return () => window.clearTimeout(timer);
  }, [running, player.index, dwellMs]);

  if (!frame) return null;

  // 키보드는 초점이 재생기 안에 있을 때만 받는다 (keydown 이 figure 까지 올라온 경우).
  // 스페이스바: 단추와 선택칸 위에서는 원래 동작(누르기, 펼치기)에 맡기고, 그 밖(무대, 진행 막대,
  // 재생기 자체)에서는 재생/일시정지로 쓰고 페이지 스크롤을 막는다. 재생기 밖에서는 브라우저 기본 스크롤 그대로.
  // 직접 입력의 입력칸에서는 모든 키가 글이다.
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.type !== "range") return;
    if (event.key === " ") {
      if (target instanceof HTMLButtonElement || target instanceof HTMLSelectElement) return;
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      act({ type: "toggle" });
      event.preventDefault();
      return;
    }
    if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) return;
    if (event.key === "ArrowRight") act({ type: "next" });
    else if (event.key === "ArrowLeft") act({ type: "prev" });
    else if (event.key === "Home") act({ type: "reset" });
    else if (
      (event.key === "f" || event.key === "F") &&
      canFullscreen &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    )
      toggleFullscreen();
    else return;
    event.preventDefault();
  };

  const note = linkNote?.frame === frame && !player.playing ? linkNote : null;
  const status = note
    ? note.copied
      ? m.linkCopied
      : m.linkInBar
    : player.playing
      ? m.playing
      : player.index === last
        ? m.end
        : m.stopped;

  // 지금 시나리오와 단계를 주소 표시줄에 넣고(Next 는 replaceState 를 라우터와 맞춘다) 클립보드에 복사한다.
  // 클립보드를 쓸 수 없는 곳(보안 연결이 아닌 주소)에서는 주소 표시줄에서 복사하도록 알린다
  const onCopyLink = async () => {
    const fig = figureRef.current;
    if (!fig) return;
    const tail = formatStepLink({
      figure: figureNumber(fig),
      scenario: currentScenario(fig),
      step: player.index,
      texts: input?.texts,
      scene: playlist?.scene,
    });
    window.history.replaceState(null, "", window.location.pathname + tail);
    let copied = false;
    try {
      await navigator.clipboard.writeText(window.location.href);
      copied = true;
    } catch {
      copied = false;
    }
    setLinkNote({ frame, copied });
  };

  // 재생기 하나를 전체 화면으로. 끝낼 때는 Esc, 단추, F. 들어간 뒤 초점을 재생기에 두어 키가 그대로 듣는다
  const toggleFullscreen = () => {
    const fig = figureRef.current;
    if (!fig) return;
    if (fullscreen) {
      void document.exitFullscreen().catch(() => undefined);
      return;
    }
    void screenOf(fig)
      .requestFullscreen()
      .then(() => fig.focus({ preventScroll: true }))
      .catch(() => undefined);
  };

  // 무대를 누르면 재생기에 초점을 준다. 그 뒤 스페이스바, 화살표가 재생기로 간다 (동영상 플레이어처럼)
  const onStagePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const figure = event.currentTarget.closest("figure");
    if (figure instanceof HTMLElement) figure.focus({ preventScroll: true });
  };

  return (
    <figure
      ref={figureRef}
      className="anim sh-panel"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      <figcaption className="sh-panel__title">{keepText(title)}</figcaption>
      {options ? (
        <div className="sh-toolbar sh-toolbar--option anim__options">{options}</div>
      ) : null}
      {input?.form}
      <div className="anim__body">
        <div className="anim__stage" onPointerDown={onStagePointerDown}>
          {/* 느리게 볼수록 장면의 움직임도 느려진다 (stage.css 의 --pace) */}
          <div
            ref={sceneRef}
            className="anim__scene"
            style={{ "--pace": 1 / player.speed } as CSSProperties}
          >
            {renderStage(frame)}
            {/* 재생 중에 이 단계가 얼마나 남았는지 보이는 가는 띠 */}
            {running ? (
              <span
                key={player.index}
                className="anim__dwell"
                style={{ animationDuration: `${dwellMs}ms` }}
                aria-hidden="true"
              />
            ) : null}
          </div>
          <p className="anim__caption" aria-live="polite">
            {keepText(frame.caption)}
          </p>
        </div>
      </div>
      <div className="sh-toolbar anim__toolbar" role="toolbar" aria-label={m.controls}>
        <button
          type="button"
          className="sh-tool"
          aria-label={m.first}
          title={m.firstKey}
          onClick={() => act({ type: "reset" })}
        >
          <IconFirst />
        </button>
        <button
          type="button"
          className="sh-tool"
          aria-label={m.prev}
          title={m.prevKey}
          disabled={player.index === 0}
          onClick={() => act({ type: "prev" })}
        >
          <IconPrev />
        </button>
        <button
          type="button"
          className="sh-tool"
          aria-label={player.playing ? m.pause : m.play}
          title={player.playing ? m.pauseKey : m.playKey}
          aria-pressed={player.playing}
          disabled={player.total <= 1}
          onClick={() => act({ type: "toggle" })}
        >
          {player.playing ? <IconPause /> : <IconPlay />}
        </button>
        <button
          type="button"
          className="sh-tool"
          aria-label={m.next}
          title={m.nextKey}
          disabled={player.index >= last}
          onClick={() => act({ type: "next" })}
        >
          <IconNext />
        </button>
        <span className="sh-separator" aria-hidden="true" />
        <input
          type="range"
          className="anim__seek"
          aria-label={m.seek}
          aria-valuetext={m.step(player.index, last)}
          min={0}
          max={last}
          step={1}
          value={player.index}
          onChange={(event) => act({ type: "seek", index: Number(event.target.value) })}
        />
        <select
          className="sh-select anim__speed"
          aria-label={m.speed}
          value={player.speed}
          onChange={(event) =>
            act({ type: "speed", speed: Number(event.target.value) as PlaybackSpeed })
          }
        >
          {SPEEDS.map((speed) => (
            <option key={speed} value={speed}>
              {m.speedOption(speed)}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="sh-tool anim__link"
          aria-label={m.copyLink}
          title={m.copyLink}
          onClick={() => void onCopyLink()}
        >
          <IconLink />
        </button>
        {canFullscreen ? (
          <button
            type="button"
            className="sh-tool anim__fullscreen"
            aria-label={fullscreen ? m.exitFullscreen : m.fullscreen}
            title={fullscreen ? m.exitFullscreenKey : m.fullscreenKey}
            aria-pressed={fullscreen}
            onClick={toggleFullscreen}
          >
            {fullscreen ? <IconExitFullscreen /> : <IconFullscreen />}
          </button>
        ) : null}
      </div>
      <div className="sh-statusbar">
        {/* 재생, 정지, 끝, 주소 복사 결과를 읽기 프로그램에 알린다 (단계마다 바뀌는 글은 단계 설명 쪽 aria-live) */}
        <span className="sh-pane sh-pane--grow" aria-live="polite">
          {status}
        </span>
        {/* 초점이 재생기 안에 있을 때만 보이는 키 안내 (터치 화면에서는 숨김, globals.css). 단추 이름에 키가 있어 읽기 프로그램에는 감춘다 */}
        <span className="sh-pane anim__keys" aria-hidden="true">
          {m.keys}
        </span>
        <span className="sh-pane sh-tnum" data-testid="step-counter">
          {m.step(player.index, last)}
        </span>
      </div>
    </figure>
  );
}
