"use client";

// 모든 애니메이션이 함께 쓰는 단계 재생기.
// 화면 틀(제목 띠, 도구모음, 상태 줄)은 sh-classic 부품 그대로, 움직임은 무대(.anim__stage) 안에서만 허용한다.
import {
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { MotionConfig, useReducedMotion } from "motion/react";
import { CalmContext } from "@/components/stage/motion";
import {
  SPEEDS,
  initPlayer,
  lastIndex,
  playerReducer,
  stepIntervalMs,
  type Frame,
  type PlaybackSpeed,
} from "@/lib/player/player";
import { useMessages } from "@/lib/i18n/locale-context";
import { StepLink } from "@/components/mdx/step-link";
import { CodePanel } from "./code-panel";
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
import {
  applyStepLink,
  currentChoices,
  figureNumber,
  markApplied,
  registerSeeker,
} from "./step-link-dom";
import { StillContext, type Still } from "./still-context";

export interface StepPlayerProps<S> {
  title: string;
  frames: readonly Frame<S>[];
  /** 현재 단계의 장면. 무대 안에 그린다 */
  renderStage: (frame: Frame<S>) => ReactNode;
  /** 코드 패널 줄 목록. 주면 Frame.line 을 강조한다 */
  code?: readonly string[];
  /** 입력 선택 같은 보조 조작. 제목 띠 아래 옵션 줄에 놓인다 */
  options?: ReactNode;
}

/** 바뀌지 않는 브라우저 값(요소 전체 화면 지원)을 읽을 때 쓰는 빈 구독. 서버 렌더는 false, 브라우저는 실제 값 */
const noSubscribe = () => () => undefined;

export function StepPlayer<S>(props: StepPlayerProps<S>) {
  const still = useContext(StillContext);
  return still ? <StillFigure still={still} {...props} /> : <LivePlayer {...props} />;
}

/** 레슨 글 옆의 정지 장면 (step-still.tsx): 조작 줄 없이 그 단계의 장면과 설명, 재생기로 가는 링크만 */
function StillFigure<S>({
  still,
  frames,
  renderStage,
  code,
}: StepPlayerProps<S> & { still: Still }) {
  const m = useMessages().player;
  const frame = frames[still.step];
  if (!frame) throw new Error(`정지 장면의 단계가 범위를 넘는다: ${still.href}`);
  return (
    <figure className={code ? "still still--code" : "still"} aria-label={still.caption}>
      <div className="anim__body anim__body--single">
        <div className="anim__stage">
          <div className="anim__scene">
            <CalmContext.Provider value={true}>
              <MotionConfig reducedMotion="always">{renderStage(frame)}</MotionConfig>
            </CalmContext.Provider>
          </div>
        </div>
      </div>
      <figcaption className="still__caption">
        {keepText(still.caption)} <StepLink href={still.href}>{m.openStep(still.step)}</StepLink>
      </figcaption>
    </figure>
  );
}

function LivePlayer<S>({ title, frames, renderStage, code, options }: StepPlayerProps<S>) {
  const m = useMessages().player;
  const [player, dispatch] = useReducer(playerReducer, frames.length, initPlayer);
  const last = lastIndex(player);
  const frame = frames[Math.min(player.index, frames.length - 1)];
  const calm = useReducedMotion() === true;
  const dwellMs = stepIntervalMs(player.speed, frame?.caption);
  const figureRef = useRef<HTMLElement>(null);
  // 복사 단추를 누른 단계. 그 단계에 머무는 동안만 상태 줄에 결과를 보인다
  const [linkNote, setLinkNote] = useState<{ index: number; copied: boolean } | null>(null);
  // 전체 화면: 브라우저가 요소 전체 화면을 지원할 때만 단추를 보인다(아이폰 Safari 는 동영상만 지원)
  const canFullscreen = useSyncExternalStore(
    noSubscribe,
    () => document.fullscreenEnabled === true,
    () => false,
  );
  const [fullscreen, setFullscreen] = useState(false);

  // 단계 주소 (ADR-0010): 이 재생기의 seek 를 등록하고 figure 에 id 를 단 뒤, 주소가 가리키면 적용한다
  useEffect(() => {
    const fig = figureRef.current;
    if (!fig) return;
    const unregister = registerSeeker(fig, (index) => dispatch({ type: "seek", index }));
    void applyStepLink(fig);
    return unregister;
  }, []);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === figureRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!player.playing) return;
    const timer = window.setTimeout(() => dispatch({ type: "tick" }), dwellMs);
    return () => window.clearTimeout(timer);
  }, [player.playing, player.index, dwellMs]);

  if (!frame) return null;

  // 키보드는 초점이 재생기 안에 있을 때만 받는다 (keydown 이 figure 까지 올라온 경우).
  // 스페이스바: 단추와 선택칸 위에서는 원래 동작(누르기, 펼치기)에 맡기고, 그 밖(무대, 진행 막대,
  // 재생기 자체)에서는 재생/일시정지로 쓰고 페이지 스크롤을 막는다. 재생기 밖에서는 브라우저 기본 스크롤 그대로.
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target;
    if (event.key === " ") {
      if (target instanceof HTMLButtonElement || target instanceof HTMLSelectElement) return;
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      dispatch({ type: "toggle" });
      event.preventDefault();
      return;
    }
    if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) return;
    if (event.key === "ArrowRight") dispatch({ type: "next" });
    else if (event.key === "ArrowLeft") dispatch({ type: "prev" });
    else if (event.key === "Home") dispatch({ type: "reset" });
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

  const note = linkNote && linkNote.index === player.index && !player.playing ? linkNote : null;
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
    const index = player.index;
    const tail = formatStepLink({
      figure: figureNumber(fig),
      choices: currentChoices(fig),
      step: index,
    });
    window.history.replaceState(null, "", window.location.pathname + tail);
    markApplied(fig);
    let copied = false;
    try {
      await navigator.clipboard.writeText(window.location.href);
      copied = true;
    } catch {
      copied = false;
    }
    setLinkNote({ index, copied });
  };

  // 재생기 figure 하나를 전체 화면으로. 끝낼 때는 Esc, 단추, F. 들어간 뒤 초점을 재생기에 두어 키가 그대로 듣는다
  const toggleFullscreen = () => {
    const fig = figureRef.current;
    if (!fig) return;
    if (document.fullscreenElement === fig) {
      void document.exitFullscreen().catch(() => undefined);
      return;
    }
    void fig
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
      <div className={code ? "anim__body" : "anim__body anim__body--single"}>
        {code ? <CodePanel lines={code} active={frame.line} /> : null}
        <div className="anim__stage" onPointerDown={onStagePointerDown}>
          {/* 장면 칸: 좁은 화면에서 그림이 너무 작아지지 않게 이 칸만 가로로 스크롤한다 */}
          <div className="anim__scene">
            <CalmContext.Provider value={calm}>
              <MotionConfig reducedMotion="user">{renderStage(frame)}</MotionConfig>
            </CalmContext.Provider>
            {/* 재생 중에 이 단계가 얼마나 남았는지 보이는 가는 띠 */}
            {player.playing ? (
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
          onClick={() => dispatch({ type: "reset" })}
        >
          <IconFirst />
        </button>
        <button
          type="button"
          className="sh-tool"
          aria-label={m.prev}
          title={m.prevKey}
          disabled={player.index === 0}
          onClick={() => dispatch({ type: "prev" })}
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
          onClick={() => dispatch({ type: "toggle" })}
        >
          {player.playing ? <IconPause /> : <IconPlay />}
        </button>
        <button
          type="button"
          className="sh-tool"
          aria-label={m.next}
          title={m.nextKey}
          disabled={player.index >= last}
          onClick={() => dispatch({ type: "next" })}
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
          onChange={(event) => dispatch({ type: "seek", index: Number(event.target.value) })}
        />
        <select
          className="sh-select anim__speed"
          aria-label={m.speed}
          value={player.speed}
          onChange={(event) =>
            dispatch({ type: "speed", speed: Number(event.target.value) as PlaybackSpeed })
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
