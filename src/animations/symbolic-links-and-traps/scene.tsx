"use client";

// 심볼릭 링크: 경로 파일, 매달린 링크, 끝 슬래시 함정 (레슨 symbolic-links-and-traps).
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
import { describe, scenarios, type SymlinkState } from "./frames";

function actors(s: SymlinkState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "dangling") {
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
            label={ko ? "디렉터리 이름표" : "Directory entries"}
            tone={s.verdictTone}
            on
          />
          <Zone
            key="z-ino"
            x={x1}
            y={colY}
            w={colW}
            h={colH}
            label={ko ? "inode 표" : "Inode table"}
            tone={s.verdictTone}
            on
          />
          <Zone
            key="z-blk"
            x={x2}
            y={colY}
            w={colW}
            h={colH}
            label={ko ? "데이터 블록" : "Data block"}
            tone={s.verdictTone}
            on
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
            lift={s.step === 2 || s.step === 5}
            label={s.dir0.label}
            sub={s.dir0.sub}
            size={16}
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
            lift={s.step >= 1}
            label={s.dir1.label}
            sub={s.dir1.sub}
            size={16}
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
            lift={s.step === 2 || s.step === 5}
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
            lift={s.step >= 1}
            label={s.ino1.label}
            sub={s.ino1.sub}
            size={15}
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
            lift={s.step === 2 || s.step === 5}
            label={s.blk0.label}
            sub={s.blk0.sub}
            size={16}
          />

          {s.wireDir0Ino0 ? (
            <Wire
              key="w-d0"
              from={{ x: x0 + bw / 2 + 6, y: row0Y }}
              to={{ x: x1 - bw / 2 - 6, y: row0Y }}
              tone={s.step === 5 ? "done" : s.step === 2 ? "focus" : "active"}
              active
              arrow
            />
          ) : null}
          {s.wireDir1Ino1 ? (
            <Wire
              key="w-d1"
              from={{ x: x0 + bw / 2 + 6, y: row1Y }}
              to={{ x: x1 - bw / 2 - 6, y: row1Y }}
              tone={s.symLookup === "broken" ? "danger" : s.step === 5 ? "done" : "violet"}
              active
              arrow
            />
          ) : null}
          {s.wireIno0Blk0 ? (
            <Wire
              key="w-ib"
              from={{ x: x1 + bw / 2 + 6, y: row0Y }}
              to={{ x: x2 - bw / 2 - 6, y: row0Y }}
              tone={s.step === 5 ? "done" : s.step === 2 ? "focus" : "active"}
              active
              arrow
            />
          ) : null}
          {s.symLookup !== "none" ? (
            <Wire
              key="w-sym"
              from={{ x: x1 - bw / 2 - 6, y: row1Y - 18 }}
              to={{ x: x0 + bw / 2 + 6, y: row0Y + 18 }}
              tone={s.symLookup === "broken" ? "danger" : s.step === 5 ? "done" : "violet"}
              broken
              active={s.symLookup === "ok"}
              arrow
            />
          ) : null}
          {s.symLookup === "broken" ? (
            <Cross key="x-sym" x={(x0 + x1) / 2} y={(row0Y + row1Y) / 2} r={14} />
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
    const b1Y = y1 - 10;
    const lbl1Y = y1 + zH / 2 - 13;
    const b2Y = y2 - 10;
    const lbl2Y = y2 + zH / 2 - 13;

    return (
      <>
        <Zone
          key="z-dir"
          x={v.cx}
          y={y0}
          w={zW}
          h={zH}
          label={ko ? "디렉터리 이름표" : "Directory entries"}
          tone={s.verdictTone}
          on
        />
        <Zone key="z-ino" x={v.cx} y={y1} w={zW} h={zH} tone={s.verdictTone} on />
        <Say
          key="ino-lbl"
          x={xR}
          y={lbl1Y}
          size={12}
          text={ko ? "inode 표 (#14 경로)" : "Inodes (#14 path)"}
        />
        <Zone key="z-blk" x={v.cx} y={y2} w={zW} h={zH} tone={s.verdictTone} on />
        <Say key="blk-lbl" x={v.cx} y={lbl2Y} size={12} text={ko ? "데이터 블록" : "Data block"} />

        <Block
          key="d0"
          x={xL}
          y={b0Y}
          w={bw}
          h={bh}
          depth={4}
          tone={s.dir0.tone}
          dim={s.dir0.tone === "ghost"}
          lift={s.step === 2 || s.step === 5}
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
          lift={s.step >= 1}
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
          lift={s.step === 2 || s.step === 5}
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
          lift={s.step >= 1}
          label={s.ino1.label}
          sub={s.ino1.sub}
          size={12}
        />

        <Block
          key="b0"
          x={v.cx}
          y={b2Y}
          w={240}
          h={bh}
          depth={4}
          tone={s.blk0.tone}
          dim={s.blk0.tone === "ghost"}
          lift={s.step === 2 || s.step === 5}
          label={s.blk0.label}
          sub={s.blk0.sub}
          size={12}
        />

        {s.wireDir0Ino0 ? (
          <Wire
            key="w-d0"
            from={{ x: xL, y: b0Y + bh / 2 + 2 }}
            to={{ x: xL, y: b1Y - bh / 2 - 2 }}
            tone={s.step === 5 ? "done" : s.step === 2 ? "focus" : "active"}
            active
            arrow
          />
        ) : null}
        {s.wireDir1Ino1 ? (
          <Wire
            key="w-d1"
            from={{ x: xR, y: b0Y + bh / 2 + 2 }}
            to={{ x: xR, y: b1Y - bh / 2 - 2 }}
            tone={s.symLookup === "broken" ? "danger" : s.step === 5 ? "done" : "violet"}
            active
            arrow
          />
        ) : null}
        {s.wireIno0Blk0 ? (
          <Wire
            key="w-ib"
            from={{ x: xL, y: b1Y + bh / 2 + 2 }}
            to={{ x: xL, y: b2Y - bh / 2 - 2 }}
            tone={s.step === 5 ? "done" : s.step === 2 ? "focus" : "active"}
            active
            arrow
          />
        ) : null}
        {s.symLookup !== "none" ? (
          <Wire
            key="w-sym"
            from={{ x: xR - 24, y: b1Y - bh / 2 - 2 }}
            to={{ x: xL + 24, y: b0Y + bh / 2 + 2 }}
            tone={s.symLookup === "broken" ? "danger" : s.step === 5 ? "done" : "violet"}
            broken
            active={s.symLookup === "ok"}
            arrow
          />
        ) : null}
        {s.symLookup === "broken" ? (
          <Cross key="x-sym" x={v.cx} y={(b0Y + b1Y) / 2} r={11} />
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

  // rel-slash mode
  const zW = v.pick(840, 376);
  const topH = v.pick(150, 138);
  const botH = v.pick(154, 142);
  const g1 = v.pick(46, 30);
  const g2 = v.pick(26, 20);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const bw = v.pick(300, 166);
  const bh = v.pick(70, 58);
  const gap = v.pick(360, 184);
  const xL = spread(v.cx, 2, gap, 0);
  const xR = spread(v.cx, 2, gap, 1);
  const topBoxY = topY + v.pick(14, 14);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  return (
    <>
      <Zone
        key="z-top"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={
          s.step < 2
            ? ko
              ? "상대 경로 심볼릭 링크 (/srv 에서 실행)"
              : "Relative symlink (run from /srv)"
            : ko
              ? "디렉터리 심볼릭 링크 지우기 (dl -> real)"
              : "Removing directory symlink (dl -> real)"
        }
        tone={s.verdictTone}
        on
      />
      <Block
        key="tl"
        x={xL}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.topLeft.tone}
        lift={s.step >= 2}
        label={s.topLeft.label}
        sub={s.topLeft.sub}
        size={v.pick(16, 12)}
      />
      <Block
        key="tr"
        x={xR}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.topRight.tone}
        dim={s.topRight.tone === "ghost"}
        lift={s.step < 2 || s.step === 3}
        label={s.topRight.label}
        sub={s.topRight.sub}
        size={v.pick(16, 12)}
      />
      <Wire
        key="w-tr"
        from={{ x: xL + bw / 2 + 4, y: topBoxY }}
        to={{ x: xR - bw / 2 - 4, y: topBoxY }}
        tone={s.relFailed || s.slashDanger ? "danger" : "active"}
        active
        arrow
      />

      <Zone key="z-bot" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="bot-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={
          s.step < 2
            ? ko
              ? "커널이 실제로 찾는 경로"
              : "Path the kernel actually looks up"
            : ko
              ? "대상 디렉터리 real/ 와 안의 파일 f"
              : "Target directory real/ and file real/f"
        }
      />
      <Block
        key="bl"
        x={xL}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.botLeft.tone}
        lift={s.step === 0 || s.step === 1}
        label={s.botLeft.label}
        sub={s.botLeft.sub}
        size={v.pick(15, 12)}
      />
      <Block
        key="br"
        x={xR}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.botRight.tone}
        lift={s.step === 3}
        label={s.botRight.label}
        sub={s.botRight.sub}
        size={v.pick(15, 12)}
      />

      <Wire
        key="w-dn"
        from={{ x: s.step < 2 ? xL : xR, y: topBoxY + bh / 2 + 4 }}
        to={{ x: s.step < 2 ? xL : xR, y: botBoxY - bh / 2 - 4 }}
        tone={s.relFailed || s.slashDanger ? "danger" : "done"}
        broken={s.relFailed || s.step === 2}
        active={!s.relFailed && s.step !== 2}
        arrow
      />
      {s.relFailed ? (
        <Cross key="x-rel" x={xL} y={(topBoxY + botBoxY) / 2} r={v.pick(14, 11)} />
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

export function SymbolicLinksAndTrapsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "심볼릭 링크, 매달린 링크와 끝 슬래시" : "Symbolic links, dangling & trailing slash"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
