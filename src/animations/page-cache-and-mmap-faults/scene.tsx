"use client";

// 페이지 캐시와 첫 접근 부재 (레슨 page-cache-and-mmap-faults).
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
import { describe, scenarios, type MmapFaultsState } from "./frames";

function actors(s: MmapFaultsState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  const zW = v.pick(840, 376);
  const topH = v.pick(142, 124);
  const botH = v.pick(142, 124);
  const statH = v.pick(52, 42);
  const g1 = v.pick(42, 26);
  const g2 = v.pick(22, 14);
  const g3 = v.pick(22, 14);
  const total = topH + g1 + botH + g2 + statH + g3 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const statY = startY + topH + g1 + botH + g2 + statH / 2;
  const pillY = startY + topH + g1 + botH + g2 + statH + g3 + pillH / 2;

  const bw = v.pick(280, 162);
  const bh = v.pick(66, 52);
  const gap = v.pick(360, 186);
  const topBoxY = topY + v.pick(14, 13);
  const botBoxY = botY - v.pick(12, 11);
  const botLblY = botY + botH / 2 - v.pick(16, 13);

  const xL = spread(v.cx, 2, gap, 0);
  const xR = spread(v.cx, 2, gap, 1);

  return (
    <>
      <Zone
        key="z-pte"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={ko ? "프로세스 페이지 표 (MAP_SHARED rw-s)" : "Process page table (MAP_SHARED rw-s)"}
        tone={s.pte0Tone === "ghost" ? "idle" : s.pte0Tone}
        on={s.step > 0}
      />
      <Block
        key="b-pte0"
        x={xL}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.pte0Tone}
        lift={s.step === 1 || s.step === 3}
        label="PTE 0"
        sub={s.pte0}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-pte1"
        x={xR}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.pte1Tone}
        lift={s.mode === "fault-around" && s.step >= 3}
        label="PTE 1"
        sub={s.pte1}
        size={v.pick(16, 12)}
      />
      <Zone key="z-mem" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on={s.step > 0} />
      <Say
        key="mem-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={
          s.mode === "write-notify"
            ? ko
              ? "페이지 캐시 F0 과 디스크 파일"
              : "Page cache F0 & disk file"
            : ko
              ? "페이지 캐시 프레임 (P0, P1)"
              : "Page cache frames (P0, P1)"
        }
      />
      <Block
        key="b-f0"
        x={xL}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.f0Tone}
        lift={s.step === 1 || s.step === 3}
        label={s.f0}
        sub={s.f0Sub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-f1"
        x={xR}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.f1Tone}
        lift={s.mode === "fault-around" && s.step >= 2}
        label={s.f1}
        sub={s.f1Sub}
        size={v.pick(16, 12)}
      />
      {s.pte0Tone !== "ghost" ? (
        <Wire
          key="w-p0"
          from={{ x: xL, y: topBoxY + bh / 2 + 6 }}
          to={{ x: xL, y: botBoxY - bh / 2 - 6 }}
          tone={s.pte0Tone === "dark" ? "active" : s.pte0Tone}
          active={s.step === 1 || s.step === 3}
          arrow
        />
      ) : null}
      {s.pte1Tone !== "ghost" ? (
        <Wire
          key="w-p1"
          from={{ x: xR, y: topBoxY + bh / 2 + 6 }}
          to={{ x: xR, y: botBoxY - bh / 2 - 6 }}
          tone={s.pte1Tone === "dark" ? "active" : s.pte1Tone}
          active={s.step >= 3}
          arrow
        />
      ) : null}
      <Block
        key="st-l"
        x={xL}
        y={statY}
        w={bw}
        h={statH}
        depth={v.pick(6, 4)}
        tone="dark"
        label={s.statLeft}
        size={v.pick(16, 12)}
      />
      <Block
        key="st-r"
        x={xR}
        y={statY}
        w={bw}
        h={statH}
        depth={v.pick(6, 4)}
        tone={s.step >= 3 ? "focus" : "dark"}
        label={s.statRight}
        size={v.pick(16, 12)}
      />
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

export function PageCacheAndMmapFaultsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "페이지 캐시, 첫 접근 부재와 fault-around"
          : "Page cache, first-touch faults & fault-around"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
