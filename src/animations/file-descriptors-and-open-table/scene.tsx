"use client";

// 파일 서술자: 번호표와 열린 파일 설명 (레슨 file-descriptors-and-open-table).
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
import { describe, scenarios, type FdTableState } from "./frames";

function actors(s: FdTableState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "three-layers") {
    const zW = v.pick(840, 376);
    const topH = v.pick(136, 124);
    const midH = v.pick(138, 126);
    const g1 = v.pick(42, 26);
    const g2 = v.pick(22, 16);
    const g3 = v.pick(24, 16);
    const fileH = v.pick(62, 52);
    const total = topH + g1 + midH + g2 + fileH + g3 + pillH;
    const startY = (v.h - total) / 2;
    const topY = startY + topH / 2;
    const midY = startY + topH + g1 + midH / 2;
    const fileY = startY + topH + g1 + midH + g2 + fileH / 2;
    const pillY = startY + topH + g1 + midH + g2 + fileH + g3 + pillH / 2;

    const bw = v.pick(280, 164);
    const bh = v.pick(64, 54);
    const gap = v.pick(360, 184);
    const topBoxY = topY + v.pick(14, 13);
    const midBoxY = midY - v.pick(10, 10);
    const midLblY = midY + midH / 2 - v.pick(16, 13);

    const xL = spread(v.cx, 2, gap, 0);
    const xR = spread(v.cx, 2, gap, 1);

    return (
      <>
        <Zone
          key="z-fd"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={ko ? "프로세스 fd 표 (번호 -> 참조)" : "Per-process fd table (slot -> ref)"}
          tone={s.verdictTone}
          on
        />
        <Block
          key="b-fd3"
          x={xL}
          y={topBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.step === 1 ? "focus" : s.sharedLink ? "violet" : "active"}
          lift={s.step === 1 || s.step === 3}
          label={s.fd3Label}
          sub="write AAAA"
          size={v.pick(16, 12)}
        />
        <Block
          key="b-fd4"
          x={xR}
          y={topBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={
            s.step === 2 ? "danger" : s.step === 4 ? "done" : s.sharedLink ? "violet" : "active"
          }
          lift={s.step === 2 || s.step === 4}
          label={s.fd4Label}
          sub="write BB"
          size={v.pick(16, 12)}
        />
        <Zone key="z-ofd" x={v.cx} y={midY} w={zW} h={midH} tone={s.verdictTone} on />
        <Say
          key="ofd-lbl"
          x={v.cx}
          y={midLblY}
          size={v.pick(16, 13)}
          text={ko ? "커널 열린 파일 설명 (오프셋 보유)" : "Kernel open file description (offset)"}
        />
        <Block
          key="b-ofda"
          x={xL}
          y={midBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.step === 4 ? "done" : s.sharedLink ? "violet" : s.step === 1 ? "focus" : "active"}
          lift={s.step === 1 || s.sharedLink}
          label={s.ofdALabel}
          sub={
            s.sharedLink
              ? ko
                ? "공유 책갈피"
                : "shared bookmark"
              : ko
                ? "독립 오프셋"
                : "own offset"
          }
          size={v.pick(16, 12)}
        />
        <Block
          key="b-ofdb"
          x={xR}
          y={midBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.ofdBVisible ? (s.step === 2 ? "danger" : "active") : "ghost"}
          dim={!s.ofdBVisible}
          lift={s.step === 2}
          label={s.ofdBLabel}
          sub={s.ofdBVisible ? (ko ? "별도 오프셋" : "own offset") : "-"}
          size={v.pick(16, 12)}
        />
        <Wire
          key="w-fd3"
          from={{ x: xL, y: topBoxY + bh / 2 + 4 }}
          to={{ x: xL, y: midBoxY - bh / 2 - 4 }}
          tone={s.sharedLink ? "violet" : "active"}
          active
          arrow
        />
        <Wire
          key="w-fd4"
          from={{ x: xR, y: topBoxY + bh / 2 + 4 }}
          to={{ x: s.sharedLink ? xL + v.pick(36, 16) : xR, y: midBoxY - bh / 2 - 4 }}
          tone={
            s.step === 2 ? "danger" : s.step === 4 ? "done" : s.sharedLink ? "violet" : "active"
          }
          active
          arrow
        />
        <Block
          key="b-file"
          x={v.cx}
          y={fileY}
          w={v.pick(460, 320)}
          h={fileH}
          depth={v.pick(8, 4)}
          tone={s.step === 2 ? "danger" : s.step === 4 ? "done" : "dark"}
          lift={s.step === 2 || s.step === 4}
          label={`inode data: ${s.fileBytes}`}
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

  // lowest-emfile
  const zW = v.pick(840, 376);
  const topH = v.pick(154, 140);
  const botH = v.pick(144, 134);
  const g1 = v.pick(46, 30);
  const g2 = v.pick(26, 18);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const sw = v.pick(172, 82);
  const sh = v.pick(70, 58);
  const sGap = v.pick(202, 90);
  const topBoxY = topY + v.pick(14, 14);

  const bw = v.pick(300, 164);
  const bh = v.pick(68, 56);
  const bGap = v.pick(360, 184);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  const xBL = spread(v.cx, 2, bGap, 0);
  const xBR = spread(v.cx, 2, bGap, 1);

  return (
    <>
      <Zone
        key="z-slots"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={
          ko ? "프로세스 fd 표 (0 ~ 3, 예시 한도 4)" : "Process fd table (0..3, example limit 4)"
        }
        tone={s.verdictTone}
        on
      />
      {s.slots.map((sl, i) => (
        <Block
          key={`slot-${sl.fd}`}
          x={spread(v.cx, 4, sGap, i)}
          y={topBoxY}
          w={sw}
          h={sh}
          depth={v.pick(8, 4)}
          tone={sl.tone}
          dim={sl.tone === "ghost"}
          lift={sl.tone === "active" || sl.tone === "danger"}
          label={`fd ${sl.fd}`}
          sub={sl.target}
          size={v.pick(16, 12)}
        />
      ))}
      <Zone key="z-call" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="call-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "시스템 호출과 커널 반환" : "System call & kernel result"}
      />
      <Block
        key="b-call"
        x={xBL}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone="dark"
        label={s.callText}
        sub={ko ? "호출" : "syscall"}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-ret"
        x={xBR}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.verdictTone}
        lift={s.step > 0}
        label={s.returnText}
        sub={ko ? "결과" : "result"}
        size={v.pick(16, 12)}
      />
      <Wire
        key="w-cr"
        from={{ x: xBL + bw / 2 + 4, y: botBoxY }}
        to={{ x: xBR - bw / 2 - 4, y: botBoxY }}
        tone={s.verdictTone === "idle" ? "active" : s.verdictTone}
        active={s.step > 0}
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

export function FileDescriptorsAndOpenTableScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "fd 3계층 오프셋 공유와 최소 빈 번호" : "FD 3-layer offset sharing & lowest free fd"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
