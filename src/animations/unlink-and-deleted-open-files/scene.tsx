"use client";

// rm 이 지우는 것: unlink 와 열린 채 지운 파일 (레슨 unlink-and-deleted-open-files).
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
import { describe, scenarios, type UnlinkOpenState } from "./frames";

function actors(s: UnlinkOpenState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "df-vs-du") {
    const zW = v.pick(840, 376);
    const h0 = v.pick(118, 104);
    const h1 = v.pick(122, 108);
    const h2 = v.pick(104, 96);
    const g1 = v.pick(30, 22);
    const g2 = v.pick(22, 16);
    const g3 = v.pick(20, 14);
    const total = h0 + g1 + h1 + g2 + h2 + g3 + pillH;
    const startY = (v.h - total) / 2;
    const y0 = startY + h0 / 2;
    const y1 = startY + h0 + g1 + h1 / 2;
    const y2 = startY + h0 + g1 + h1 + g2 + h2 / 2;
    const pillY = startY + h0 + g1 + h1 + g2 + h2 + g3 + pillH / 2;

    const bw = v.pick(300, 166);
    const bh = v.pick(64, 54);
    const gap = v.pick(360, 184);
    const xL = spread(v.cx, 2, gap, 0);
    const xR = spread(v.cx, 2, gap, 1);

    const b0Y = y0 + v.pick(14, 14);
    const b1Y = y1 - v.pick(12, 10);
    const lbl1Y = y1 + h1 / 2 - v.pick(16, 13);
    const b2Y = y2 + v.pick(14, 14);

    return (
      <>
        <Zone
          key="z-ref"
          x={v.cx}
          y={y0}
          w={zW}
          h={h0}
          label={ko ? "참조: 디렉터리 이름표와 열린 서술자" : "References: dir entry & open fd"}
          tone={s.verdictTone}
          on
        />
        <Block
          key="b-dir"
          x={xL}
          y={b0Y}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.dirEntry.tone}
          dim={s.dirEntry.tone === "ghost"}
          lift={s.step === 0 || s.step === 3}
          label={s.dirEntry.label}
          sub={s.dirEntry.sub}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-fd"
          x={xR}
          y={b0Y}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.procFd.tone}
          dim={s.procFd.tone === "ghost"}
          lift={s.step === 1 || s.step === 2}
          label={s.procFd.label}
          sub={s.procFd.sub}
          size={v.pick(16, 12)}
        />

        <Zone key="z-ino" x={v.cx} y={y1} w={zW} h={h1} tone={s.verdictTone} on />
        <Say
          key="ino-lbl"
          x={v.cx}
          y={lbl1Y}
          size={v.pick(15, 12)}
          text={
            ko
              ? "해제 조건: links = 0 이고 opens = 0 일 때만 반환"
              : "Free rule: only when links = 0 AND opens = 0"
          }
        />
        <Block
          key="b-i13"
          x={xL}
          y={b1Y}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.ino13.tone}
          dim={s.ino13.tone === "ghost"}
          lift={s.step === 1 || s.step === 2}
          label={s.ino13.label}
          sub={s.ino13.sub}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-i14"
          x={xR}
          y={b1Y}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.ino14.tone}
          dim={s.ino14.tone === "ghost"}
          lift={s.step === 3 || s.step === 4}
          label={s.ino14.label}
          sub={s.ino14.sub}
          size={v.pick(16, 12)}
        />

        {s.wireDir13 ? (
          <Wire
            key="w-d13"
            from={{ x: xL, y: b0Y + bh / 2 + 2 }}
            to={{ x: xL, y: b1Y - bh / 2 - 2 }}
            tone="active"
            active
            arrow
          />
        ) : null}
        {s.wireFd13 ? (
          <Wire
            key="w-f13"
            from={{ x: xR, y: b0Y + bh / 2 + 2 }}
            to={{ x: xL + v.pick(40, 20), y: b1Y - bh / 2 - 2 }}
            tone={s.step === 1 || s.step === 2 ? "danger" : "active"}
            active
            arrow
          />
        ) : null}
        {s.wireDir14 ? (
          <Wire
            key="w-d14"
            from={{ x: xL + v.pick(40, 20), y: b0Y + bh / 2 + 2 }}
            to={{ x: xR, y: b1Y - bh / 2 - 2 }}
            tone={s.step === 4 ? "done" : "active"}
            active
            arrow
          />
        ) : null}

        <Zone
          key="z-stat"
          x={v.cx}
          y={y2}
          w={zW}
          h={h2}
          label={ko ? "사용량 계산 비교: df 대 du" : "Disk usage view: df vs du"}
          tone={s.verdictTone}
          on
        />
        <Block
          key="b-df"
          x={xL}
          y={b2Y}
          w={bw}
          h={v.pick(56, 48)}
          depth={v.pick(6, 4)}
          tone={s.dfTone}
          lift={s.dfBlocks !== s.duBlocks}
          label={`df: ${s.dfBlocks} blk`}
          sub={ko ? "FS 할당 블록" : "allocated blocks"}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-du"
          x={xR}
          y={b2Y}
          w={bw}
          h={v.pick(56, 48)}
          depth={v.pick(6, 4)}
          tone={s.duTone}
          lift={s.dfBlocks !== s.duBlocks}
          label={`du: ${s.duBlocks} blk`}
          sub={ko ? "이름표 블록" : "named blocks"}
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

  // truncate-win mode
  const zW = v.pick(840, 376);
  const topH = v.pick(154, 140);
  const botH = v.pick(154, 140);
  const g1 = v.pick(42, 28);
  const g2 = v.pick(26, 20);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const bw = v.pick(300, 166);
  const bh = v.pick(72, 60);
  const gap = v.pick(360, 184);
  const xL = spread(v.cx, 2, gap, 0);
  const xR = spread(v.cx, 2, gap, 1);
  const topBoxY = topY + v.pick(14, 14);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  return (
    <>
      <Zone
        key="z-act"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={
          s.blocked
            ? ko
              ? "윈도우 NTFS: 열린 파일 삭제 시도"
              : "Windows NTFS: delete while open"
            : ko
              ? "리눅스: 재시작 없이 공간 회수"
              : "Linux: reclaim space without restart"
        }
        tone={s.verdictTone}
        on
      />
      <Block
        key="b-act"
        x={xL}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.actionTone}
        lift={s.step > 0}
        label={s.actionLabel}
        sub={s.actionSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-tgt"
        x={xR}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.targetTone}
        dim={s.targetTone === "ghost"}
        lift={s.step > 0}
        label={s.targetLabel}
        sub={s.targetSub}
        size={v.pick(16, 12)}
      />
      <Wire
        key="w-at"
        from={{ x: xL + bw / 2 + 4, y: topBoxY }}
        to={{ x: xR - bw / 2 - 4, y: topBoxY }}
        tone={s.blocked ? "danger" : s.step === 1 ? "focus" : "active"}
        broken={s.blocked}
        active={!s.blocked}
        arrow
      />
      {s.blocked ? <Cross key="x-win" x={v.cx} y={topBoxY} r={v.pick(15, 11)} /> : null}

      <Zone key="z-disk" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="disk-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "디스크 및 파일 이름 결과" : "Result on disk & file name"}
      />
      <Block
        key="b-disk"
        x={v.cx}
        y={botBoxY}
        w={v.pick(420, 280)}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.diskTone}
        lift={s.step === 1 || s.step === 3}
        label={s.diskLabel}
        sub={s.diskSub}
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

export function UnlinkAndDeletedOpenFilesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "열린 채 지운 파일: df 대 du 와 회수" : "Deleted open files: df vs du & reclaim"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
