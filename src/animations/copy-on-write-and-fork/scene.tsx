"use client";

// 쓰기 시 복사, 0 페이지, 그리고 fork (레슨 copy-on-write-and-fork).
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type CowForkState } from "./frames";

function actors(s: CowForkState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  const zW = v.pick(840, 376);
  const topH = v.pick(150, 136);
  const botH = v.pick(150, 138);
  const g1 = v.pick(52, 34);
  const g2 = v.pick(26, 18);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const topW = v.pick(280, 162);
  const nh = v.pick(70, 58);
  const topGap = v.pick(360, 186);
  const topBoxY = topY + v.pick(14, 14);

  const botW = v.pick(220, 108);
  const botGap = v.pick(266, 120);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  const xP = spread(v.cx, 2, topGap, 0);
  const xC = spread(v.cx, 2, topGap, 1);
  const frameXs = [
    spread(v.cx, 3, botGap, 0),
    spread(v.cx, 3, botGap, 1),
    spread(v.cx, 3, botGap, 2),
  ] as const;

  return (
    <>
      <Zone
        key="z-procs"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={ko ? "부모와 자식 페이지 표 (익명 rw-p)" : "Parent & child page tables (anon rw-p)"}
        tone={s.verdictTone}
        on={s.step > 0}
      />
      <Block
        key="b-parent"
        x={xP}
        y={topBoxY}
        w={topW}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.parentTone}
        lift={s.parentTone === "done" || s.parentTone === "focus"}
        label={ko ? "부모 PTE 0" : "Parent PTE 0"}
        sub={s.parentSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-child"
        x={xC}
        y={topBoxY}
        w={topW}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.childTone}
        dim={!s.childExists}
        lift={s.childTone === "violet" || (s.mode === "parent-first" && s.step === 3)}
        label={ko ? "자식 PTE 0" : "Child PTE 0"}
        sub={s.childSub}
        size={v.pick(16, 12)}
      />
      <Zone key="z-frames" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on={s.step > 0} />
      <Say
        key="frames-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={
          ko
            ? "물리 프레임: 0 페이지 Z 와 익명 F0, F1"
            : "Physical frames: Zero page Z & anon F0, F1"
        }
      />
      <Block
        key="b-z"
        x={frameXs[0]}
        y={botBoxY}
        w={botW}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.zTone}
        lift={s.zTone === "active"}
        label={s.zLabel}
        sub={s.zSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-f0"
        x={frameXs[1]}
        y={botBoxY}
        w={botW}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.f0Tone}
        lift={s.f0Tone === "focus" || s.f0Tone === "done"}
        label={s.f0Label}
        sub={s.f0Sub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-f1"
        x={frameXs[2]}
        y={botBoxY}
        w={botW}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.f1Tone}
        lift={s.f1Tone === "violet"}
        label={s.f1Label}
        sub={s.f1Sub}
        size={v.pick(16, 12)}
      />
      {s.parentWire !== -1 ? (
        <Wire
          key="w-p"
          from={{ x: xP, y: topBoxY + nh / 2 + 6 }}
          to={{ x: frameXs[s.parentWire], y: botBoxY - nh / 2 - 6 }}
          tone={s.parentTone === "ghost" || s.parentTone === "dark" ? "idle" : s.parentTone}
          active
          arrow
        />
      ) : null}
      {s.childExists && s.childWire !== -1 ? (
        <Wire
          key="w-c"
          from={{ x: xC, y: topBoxY + nh / 2 + 6 }}
          to={{ x: frameXs[s.childWire], y: botBoxY - nh / 2 - 6 }}
          tone={s.childTone === "ghost" || s.childTone === "dark" ? "idle" : s.childTone}
          active
          arrow
        />
      ) : null}
      <Pill
        key="verdict"
        x={v.cx}
        y={pillY}
        size={pillSize}
        tone={s.verdictTone}
        text={s.verdict}
      />
    </>
  );
}

export function CopyOnWriteAndForkScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "0 페이지, fork, 그리고 쓰기 시 복사" : "Zero page, fork, and copy-on-write"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
