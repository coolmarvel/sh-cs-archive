"use client";

// MAP_SHARED 와 MAP_PRIVATE: 공유와 개인 (레슨 shared-and-private-mappings).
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
import { describe, scenarios, type SharedPrivateState } from "./frames";

function actors(s: SharedPrivateState, v: StageView, ko: boolean) {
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

  const xTopL = spread(v.cx, 2, topGap, 0);
  const xTopR = spread(v.cx, 2, topGap, 1);
  const botXs = [
    spread(v.cx, 3, botGap, 0),
    spread(v.cx, 3, botGap, 1),
    spread(v.cx, 3, botGap, 2),
  ] as const;

  const topZoneLabel =
    s.mode === "shared"
      ? ko
        ? "공유 매핑 프로세스 (rw-s)"
        : "Processes with MAP_SHARED (rw-s)"
      : ko
        ? "개인 매핑 페이지 표 (rw-p)"
        : "Private mapping page table (rw-p)";

  const botZoneLabel =
    s.mode === "shared"
      ? ko
        ? "커널 페이지 캐시와 저장 장치"
        : "Kernel page cache & storage"
      : ko
        ? "페이지 캐시와 개인 익명 복사본"
        : "Page cache & private anonymous copy";

  return (
    <>
      <Zone
        key="z-top"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={topZoneLabel}
        tone={s.mode === "shared" ? "active" : "violet"}
        on
      />
      <Block
        key="b-tl"
        x={xTopL}
        y={topBoxY}
        w={topW}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.topLeftTone}
        lift={s.step === 1}
        label={s.topLeftTitle}
        sub={s.topLeftSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-tr"
        x={xTopR}
        y={topBoxY}
        w={topW}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.topRightTone}
        lift={s.step === 2 || s.step === 4}
        label={s.topRightTitle}
        sub={s.topRightSub}
        size={v.pick(16, 12)}
      />
      <Zone key="z-bot" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say key="bot-lbl" x={v.cx} y={botLblY} size={v.pick(16, 13)} text={botZoneLabel} />
      <Block
        key="b-f0"
        x={botXs[0]}
        y={botBoxY}
        w={botW}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.f0Tone}
        lift={s.mode === "shared" && s.step >= 1}
        label={s.f0Label}
        sub={s.f0Sub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-f1"
        x={botXs[1]}
        y={botBoxY}
        w={botW}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.f1Tone}
        lift={(s.mode === "shared" && s.step === 3) || (s.mode === "private" && s.step === 1)}
        label={s.f1Label}
        sub={s.f1Sub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-f2"
        x={botXs[2]}
        y={botBoxY}
        w={botW}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.f2Tone}
        lift={s.mode === "private" && s.step >= 3}
        label={s.f2Label}
        sub={s.f2Sub}
        size={v.pick(16, 12)}
      />
      <Wire
        key="w-left"
        from={{ x: xTopL, y: topBoxY + nh / 2 + 6 }}
        to={{ x: botXs[s.wireLeftTo], y: botBoxY - nh / 2 - 6 }}
        tone={s.topLeftTone === "dark" ? "idle" : s.topLeftTone}
        active={s.step === 1 || s.step === 4}
        arrow
      />
      <Wire
        key="w-right"
        from={{ x: xTopR, y: topBoxY + nh / 2 + 6 }}
        to={{ x: botXs[s.wireRightTo], y: botBoxY - nh / 2 - 6 }}
        tone={s.topRightTone === "dark" ? "idle" : s.topRightTone}
        active={s.step >= 2}
        arrow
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

export function SharedAndPrivateMappingsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "MAP_SHARED 와 MAP_PRIVATE 동작 비교" : "MAP_SHARED vs MAP_PRIVATE behavior"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
