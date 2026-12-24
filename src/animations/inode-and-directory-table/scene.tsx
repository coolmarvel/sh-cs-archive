"use client";

// 이름은 파일 밖에: 디렉터리 표와 inode (레슨 inode-and-directory-table).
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
import { describe, scenarios, type DirInodeState } from "./frames";

function actors(s: DirInodeState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "lookup-reuse") {
    if (!v.narrow) {
      const colW = 240;
      const colH = 310;
      const colGap = 290;
      const gapP = 28;
      const total = colH + gapP + pillH;
      const startY = (v.h - total) / 2;
      const colY = startY + colH / 2;
      const pillY = startY + colH + gapP + pillH / 2;

      const x0 = spread(v.cx, 3, colGap, 0);
      const x1 = spread(v.cx, 3, colGap, 1);
      const x2 = spread(v.cx, 3, colGap, 2);
      const bw = 196;
      const bh = 86;
      const row0Y = colY - 34;
      const row1Y = colY + 76;

      return (
        <>
          <Zone
            key="z-dir"
            x={x0}
            y={colY}
            w={colW}
            h={colH}
            label={ko ? "디렉터리 표 (/work)" : "Directory (/work)"}
            tone={s.verdictTone}
            on={s.step > 0}
          />
          <Zone
            key="z-ino"
            x={x1}
            y={colY}
            w={colW}
            h={colH}
            label={ko ? "inode 표 (이름 없음)" : "Inode table (no name)"}
            tone={s.verdictTone}
            on={s.step > 0}
          />
          <Zone
            key="z-blk"
            x={x2}
            y={colY}
            w={colW}
            h={colH}
            label={ko ? "데이터 블록" : "Data blocks"}
            tone={s.verdictTone}
            on={s.step > 0}
          />

          <Block
            key="d0"
            x={x0}
            y={row0Y}
            w={bw}
            h={bh}
            depth={8}
            tone={s.dir0.tone}
            dim={s.dir0.tone === "ghost"}
            lift={s.step === 1 || s.step === 2 || s.step === 4}
            label={s.dir0.label}
            sub={s.dir0.sub}
            size={17}
          />
          <Block
            key="d1"
            x={x0}
            y={row1Y}
            w={bw}
            h={bh}
            depth={8}
            tone={s.dir1.tone}
            dim={s.dir1.tone === "ghost"}
            label={s.dir1.label}
            sub={s.dir1.sub}
            size={17}
          />

          <Block
            key="i0"
            x={x1}
            y={row0Y}
            w={bw}
            h={bh}
            depth={8}
            tone={s.ino0.tone}
            dim={s.ino0.tone === "ghost"}
            lift={s.step === 1 || s.step === 2 || s.step === 4}
            label={s.ino0.label}
            sub={s.ino0.sub}
            size={16}
          />
          <Block
            key="i1"
            x={x1}
            y={row1Y}
            w={bw}
            h={bh}
            depth={8}
            tone={s.ino1.tone}
            dim={s.ino1.tone === "ghost"}
            label={s.ino1.label}
            sub={s.ino1.sub}
            size={16}
          />

          <Block
            key="b0"
            x={x2}
            y={row0Y}
            w={bw}
            h={bh}
            depth={8}
            tone={s.blk0.tone}
            dim={s.blk0.tone === "ghost"}
            lift={s.step === 2 || s.step === 4}
            label={s.blk0.label}
            sub={s.blk0.sub}
            size={17}
          />
          <Block
            key="b1"
            x={x2}
            y={row1Y}
            w={bw}
            h={bh}
            depth={8}
            tone={s.blk1.tone}
            dim={s.blk1.tone === "ghost"}
            label={s.blk1.label}
            sub={s.blk1.sub}
            size={17}
          />

          {s.wireDirIno ? (
            <Wire
              key="w-di"
              from={{ x: x0 + bw / 2 + 6, y: row0Y }}
              to={{ x: x1 - bw / 2 - 6, y: row0Y }}
              tone={s.wireTone}
              active
              arrow
            />
          ) : null}
          {s.wireInoBlk ? (
            <Wire
              key="w-ib"
              from={{ x: x1 + bw / 2 + 6, y: row0Y }}
              to={{ x: x2 - bw / 2 - 6, y: row0Y }}
              tone={s.wireTone}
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

    // narrow (400x460): 3 stacked zones
    const zW = 376;
    const zH = 104;
    const g1 = 22;
    const g2 = 22;
    const gP = 16;
    const total = zH * 3 + g1 + g2 + gP + pillH;
    const startY = (v.h - total) / 2;
    const y0 = startY + zH / 2;
    const y1 = startY + zH + g1 + zH / 2;
    const y2 = startY + zH * 2 + g1 + g2 + zH / 2;
    const pillY = startY + zH * 3 + g1 + g2 + gP + pillH / 2;

    const bw = 166;
    const bh = 54;
    const gapX = 184;
    const xL = spread(v.cx, 2, gapX, 0);
    const xR = spread(v.cx, 2, gapX, 1);
    const b0Y = y0 + 14;
    const b1Y = y1 + 14;
    const b2Y = y2 + 14;

    return (
      <>
        <Zone
          key="z-dir"
          x={v.cx}
          y={y0}
          w={zW}
          h={zH}
          label={ko ? "디렉터리 표 (/work)" : "Directory (/work)"}
          tone={s.verdictTone}
          on={s.step > 0}
        />
        <Zone
          key="z-ino"
          x={v.cx}
          y={y1}
          w={zW}
          h={zH}
          label={ko ? "inode 표 (이름 없음)" : "Inode table (no name)"}
          tone={s.verdictTone}
          on={s.step > 0}
        />
        <Zone
          key="z-blk"
          x={v.cx}
          y={y2}
          w={zW}
          h={zH}
          label={ko ? "데이터 블록" : "Data blocks"}
          tone={s.verdictTone}
          on={s.step > 0}
        />

        <Block
          key="d0"
          x={xL}
          y={b0Y}
          w={bw}
          h={bh}
          depth={4}
          tone={s.dir0.tone}
          dim={s.dir0.tone === "ghost"}
          lift={s.step === 1 || s.step === 2 || s.step === 4}
          label={s.dir0.label}
          sub={s.dir0.sub}
          size={12}
        />
        <Block
          key="d1"
          x={xR}
          y={b0Y}
          w={bw}
          h={bh}
          depth={4}
          tone={s.dir1.tone}
          dim={s.dir1.tone === "ghost"}
          label={s.dir1.label}
          sub={s.dir1.sub}
          size={12}
        />

        <Block
          key="i0"
          x={xL}
          y={b1Y}
          w={bw}
          h={bh}
          depth={4}
          tone={s.ino0.tone}
          dim={s.ino0.tone === "ghost"}
          lift={s.step === 1 || s.step === 2 || s.step === 4}
          label={s.ino0.label}
          sub={s.ino0.sub}
          size={12}
        />
        <Block
          key="i1"
          x={xR}
          y={b1Y}
          w={bw}
          h={bh}
          depth={4}
          tone={s.ino1.tone}
          dim={s.ino1.tone === "ghost"}
          label={s.ino1.label}
          sub={s.ino1.sub}
          size={12}
        />

        <Block
          key="b0"
          x={xL}
          y={b2Y}
          w={bw}
          h={bh}
          depth={4}
          tone={s.blk0.tone}
          dim={s.blk0.tone === "ghost"}
          lift={s.step === 2 || s.step === 4}
          label={s.blk0.label}
          sub={s.blk0.sub}
          size={12}
        />
        <Block
          key="b1"
          x={xR}
          y={b2Y}
          w={bw}
          h={bh}
          depth={4}
          tone={s.blk1.tone}
          dim={s.blk1.tone === "ghost"}
          label={s.blk1.label}
          sub={s.blk1.sub}
          size={12}
        />

        {s.wireDirIno ? (
          <Wire
            key="w-di"
            from={{ x: xL, y: b0Y + bh / 2 + 2 }}
            to={{ x: xL, y: b1Y - bh / 2 - 2 }}
            tone={s.wireTone}
            active
            arrow
          />
        ) : null}
        {s.wireInoBlk ? (
          <Wire
            key="w-ib"
            from={{ x: xL, y: b1Y + bh / 2 + 2 }}
            to={{ x: xL, y: b2Y - bh / 2 - 2 }}
            tone={s.wireTone}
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

  // enospc mode
  const zW = v.pick(840, 376);
  const topH = v.pick(154, 140);
  const botH = v.pick(154, 140);
  const g1 = v.pick(36, 26);
  const g2 = v.pick(26, 20);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const iw = v.pick(230, 108);
  const ih = v.pick(70, 58);
  const iGap = v.pick(264, 120);
  const topBoxY = topY + v.pick(14, 14);

  const bw = v.pick(172, 80);
  const bh = v.pick(70, 58);
  const bGap = v.pick(202, 88);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  return (
    <>
      <Zone
        key="z-inos"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={ko ? "inode 표: df -i (예시 한도 3칸)" : "Inode table: df -i (example limit 3)"}
        tone={s.enospcHit ? "danger" : s.verdictTone}
        on
      />
      {s.inoSlots.map((sl, i) => (
        <Block
          key={`ino-${sl.id}`}
          x={spread(v.cx, 3, iGap, i)}
          y={topBoxY}
          w={iw}
          h={ih}
          depth={v.pick(8, 4)}
          tone={sl.tone}
          dim={sl.tone === "ghost"}
          lift={sl.tone === "focus" || sl.tone === "danger"}
          label={sl.id}
          sub={sl.owner}
          size={v.pick(16, 12)}
        />
      ))}

      <Zone
        key="z-blks"
        x={v.cx}
        y={botY}
        w={zW}
        h={botH}
        tone={s.enospcHit ? "done" : s.verdictTone}
        on
      />
      <Say
        key="blk-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={
          ko
            ? "데이터 블록: df -h (예시 4칸, 빈 자리 남음)"
            : "Data blocks: df -h (example 4 slots, space left)"
        }
      />
      {s.blkSlots.map((sl, i) => (
        <Block
          key={`blk-${sl.id}`}
          x={spread(v.cx, 4, bGap, i)}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={sl.tone}
          dim={sl.tone === "ghost"}
          lift={sl.tone === "done"}
          label={sl.id}
          sub={sl.owner}
          size={v.pick(16, 12)}
        />
      ))}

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

export function InodeAndDirectoryTableScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "디렉터리 표, inode 분리와 inode 고갈"
          : "Directory table, inode separation & exhaustion"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
