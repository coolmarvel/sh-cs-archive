"use client";

// msync, munmap, 그리고 윈도우의 파일 매핑 (레슨 msync-munmap-and-windows).
import {
  Block,
  Cross,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type MsyncWindowsState } from "./frames";

function actors(s: MsyncWindowsState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "msync-munmap") {
    const zW = v.pick(840, 376);
    const topH = v.pick(136, 122);
    const botH = v.pick(154, 140);
    const g1 = v.pick(46, 30);
    const g2 = v.pick(26, 18);
    const total = topH + g1 + botH + g2 + pillH;
    const startY = (v.h - total) / 2;
    const topY = startY + topH / 2;
    const botY = startY + topH + g1 + botH / 2;
    const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

    const tw = v.pick(280, 162);
    const th = v.pick(60, 50);
    const tGap = v.pick(360, 186);
    const topBoxY = topY + v.pick(14, 13);

    const bw = v.pick(220, 108);
    const bh = v.pick(72, 58);
    const bGap = v.pick(266, 120);
    const botBoxY = botY - v.pick(12, 12);
    const botLblY = botY + botH / 2 - v.pick(18, 14);

    const xTL = spread(v.cx, 2, tGap, 0);
    const xTR = spread(v.cx, 2, tGap, 1);
    const xB0 = spread(v.cx, 3, bGap, 0);
    const xB1 = spread(v.cx, 3, bGap, 1);
    const xB2 = spread(v.cx, 3, bGap, 2);

    return (
      <>
        <Zone
          key="z-vma"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={ko ? "프로세스 VMA 와 PTE" : "Process VMA & PTEs"}
          tone={s.vmaAlive ? "active" : s.step === 4 ? "danger" : "idle"}
          on={s.vmaAlive || s.step === 4}
        />
        <Block
          key="b-vma-s"
          x={xTL}
          y={topBoxY}
          w={tw}
          h={th}
          depth={v.pick(8, 4)}
          tone={s.vmaAlive ? "active" : s.step === 4 ? "danger" : "ghost"}
          label={s.vmaAlive ? "MAP_SHARED (rw-s)" : ko ? "VMA 해제됨" : "VMA unmapped"}
          sub={s.vmaAlive ? "-> F0" : "munmap()"}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-vma-p"
          x={xTR}
          y={topBoxY}
          w={tw}
          h={th}
          depth={v.pick(8, 4)}
          tone={s.vmaAlive ? "violet" : "ghost"}
          label={s.vmaAlive ? "MAP_PRIVATE (rw-p)" : ko ? "VMA 해제됨" : "VMA unmapped"}
          sub={s.vmaAlive ? "-> F1" : "munmap()"}
          size={v.pick(16, 12)}
        />
        {!s.vmaAlive ? (
          <>
            <Cross key="x-vma-s" x={xTL + tw / 2 - 12} y={topBoxY - th / 2 + 12} r={12} />
            <Cross key="x-vma-p" x={xTR + tw / 2 - 12} y={topBoxY - th / 2 + 12} r={12} />
          </>
        ) : null}
        <Zone key="z-life" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="life-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "물리 프레임과 디스크의 운명" : "Fate of physical frames & disk"}
        />
        <Block
          key="b-f0"
          x={xB0}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.f0Tone}
          lift={s.step === 2 || s.step === 3}
          label={s.f0Label}
          sub={s.f0Sub}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-f1"
          x={xB1}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.f1Tone}
          lift={s.step === 3 || s.step === 4}
          label={s.f1Label}
          sub={s.f1Sub}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-disk"
          x={xB2}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.diskTone}
          lift={s.step === 2}
          label={s.diskLabel}
          sub={s.diskSub}
          size={v.pick(16, 12)}
        />
        {s.vmaAlive ? (
          <>
            <Wire
              key="w-s"
              from={{ x: xTL, y: topBoxY + th / 2 + 6 }}
              to={{ x: xB0, y: botBoxY - bh / 2 - 6 }}
              tone={s.step === 2 ? "done" : "focus"}
              active={s.step === 2}
              arrow
            />
            <Wire
              key="w-p"
              from={{ x: xTR, y: topBoxY + th / 2 + 6 }}
              to={{ x: xB1, y: botBoxY - bh / 2 - 6 }}
              tone="violet"
              arrow
            />
          </>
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

  // windows-two-step: 넓은 화면은 가로 3칸, 좁은 화면은 세로 3칸으로 전체 API 이름을 넉넉히 표시
  if (v.narrow) {
    const zW = 368;
    const zH = 324;
    const g1 = 18;
    const total = zH + g1 + pillH;
    const startY = (v.h - total) / 2;
    const zY = startY + zH / 2;
    const pillY = startY + zH + g1 + pillH / 2;

    const bw = 290;
    const bh = 62;
    const y0 = zY - 82;
    const y1 = zY + 14;
    const y2 = zY + 110;

    return (
      <>
        <Zone
          key="z-win"
          x={v.cx}
          y={zY}
          w={zW}
          h={zH}
          label={ko ? "윈도우 2단계 파일 매핑 흐름" : "Windows 2-step file mapping"}
          tone={s.verdictTone}
          on
        />
        <Block
          key="w-b0"
          x={v.cx}
          y={y0}
          w={bw}
          h={bh}
          depth={4}
          tone={s.f0Tone}
          lift={s.step === 0 || s.step === 3}
          label={s.f0Label}
          sub={s.f0Sub}
          size={13}
        />
        <Block
          key="w-b1"
          x={v.cx}
          y={y1}
          w={bw}
          h={bh}
          depth={4}
          tone={s.f1Tone}
          lift={s.step === 1}
          label={s.f1Label}
          sub={s.f1Sub}
          size={13}
        />
        <Block
          key="w-b2"
          x={v.cx}
          y={y2}
          w={bw}
          h={bh}
          depth={4}
          tone={s.diskTone}
          lift={s.step === 2 || s.step === 3}
          label={s.diskLabel}
          sub={s.diskSub}
          size={13}
        />
        {s.step >= 1 && s.step < 3 ? (
          <Wire
            key="w-01"
            from={{ x: v.cx, y: y0 + bh / 2 + 4 }}
            to={{ x: v.cx, y: y1 - bh / 2 - 4 }}
            tone="active"
            active={s.step === 1}
            arrow
          />
        ) : null}
        {s.step === 2 ? (
          <Wire
            key="w-12"
            from={{ x: v.cx, y: y1 + bh / 2 + 4 }}
            to={{ x: v.cx, y: y2 - bh / 2 - 4 }}
            tone="violet"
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

  const zW = 860;
  const topH = 200;
  const g1 = 38;
  const total = topH + g1 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const pillY = startY + topH + g1 + pillH / 2;

  const bw = 236;
  const bh = 86;
  const gap = 282;
  const boxY = topY + 16;

  const x0 = spread(v.cx, 3, gap, 0);
  const x1 = spread(v.cx, 3, gap, 1);
  const x2 = spread(v.cx, 3, gap, 2);

  return (
    <>
      <Zone
        key="z-win"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={ko ? "윈도우 2단계 파일 매핑 흐름" : "Windows 2-step file mapping pipeline"}
        tone={s.verdictTone}
        on
      />
      <Block
        key="w-b0"
        x={x0}
        y={boxY}
        w={bw}
        h={bh}
        depth={8}
        tone={s.f0Tone}
        lift={s.step === 0 || s.step === 3}
        label={s.f0Label}
        sub={s.f0Sub}
        size={16}
      />
      <Block
        key="w-b1"
        x={x1}
        y={boxY}
        w={bw}
        h={bh}
        depth={8}
        tone={s.f1Tone}
        lift={s.step === 1}
        label={s.f1Label}
        sub={s.f1Sub}
        size={16}
      />
      <Block
        key="w-b2"
        x={x2}
        y={boxY}
        w={bw}
        h={bh}
        depth={8}
        tone={s.diskTone}
        lift={s.step === 2 || s.step === 3}
        label={s.diskLabel}
        sub={s.diskSub}
        size={16}
      />
      {s.step >= 1 && s.step < 3 ? (
        <Wire
          key="w-01"
          from={{ x: x0 + bw / 2 + 4, y: boxY }}
          to={{ x: x1 - bw / 2 - 4, y: boxY }}
          tone="active"
          active={s.step === 1}
          arrow
        />
      ) : null}
      {s.step === 2 ? (
        <Wire
          key="w-12"
          from={{ x: x1 + bw / 2 + 4, y: boxY }}
          to={{ x: x2 - bw / 2 - 4, y: boxY }}
          tone="violet"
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

export function MsyncMunmapAndWindowsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "msync, munmap 과 윈도우 파일 매핑" : "msync, munmap & Windows file mapping"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
