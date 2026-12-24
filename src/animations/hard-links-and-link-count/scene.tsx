"use client";

// 하드 링크: 같은 inode 에 이름 하나 더 (레슨 hard-links-and-link-count).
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
import { describe, scenarios, type HardLinkState } from "./frames";

function actors(s: HardLinkState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "hard-link") {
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
            lift={s.step === 0 || s.step === 4}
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
            lift={s.step === 1 || s.step === 2 || s.step === 3}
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
            lift={s.step === 1 || s.step === 2 || s.step === 3}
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
            lift={s.step === 4}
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
            lift={s.step === 2}
            label={s.blk0.label}
            sub={s.blk0.sub}
            size={16}
          />

          {s.wire0 ? (
            <Wire
              key="w-0"
              from={{ x: x0 + bw / 2 + 6, y: row0Y }}
              to={{ x: x1 - bw / 2 - 6, y: row0Y }}
              tone={s.wire0Broken ? "danger" : s.step === 2 ? "done" : "active"}
              broken={s.wire0Broken}
              active={!s.wire0Broken}
              arrow
            />
          ) : null}
          {s.wire0Broken ? <Cross key="x-exdev" x={(x0 + x1) / 2} y={row0Y} r={14} /> : null}
          {s.wire1 ? (
            <Wire
              key="w-1"
              from={{ x: x0 + bw / 2 + 6, y: row1Y }}
              to={{ x: x1 - bw / 2 - 6, y: row0Y + 18 }}
              tone={s.step === 1 ? "focus" : s.step === 2 ? "done" : "active"}
              active
              arrow
            />
          ) : null}
          {s.wireBlk ? (
            <Wire
              key="w-b"
              from={{ x: x1 + bw / 2 + 6, y: row0Y }}
              to={{ x: x2 - bw / 2 - 6, y: row0Y }}
              tone={s.step === 2 ? "done" : "active"}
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
        <Say key="ino-lbl" x={xR} y={lbl1Y} size={12} text={ko ? "inode 표" : "Inode table"} />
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
          lift={s.step === 0 || s.step === 4}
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
          lift={s.step === 1 || s.step === 2 || s.step === 3}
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
          lift={s.step === 1 || s.step === 2 || s.step === 3}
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
          lift={s.step === 4}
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
          lift={s.step === 2}
          label={s.blk0.label}
          sub={s.blk0.sub}
          size={12}
        />

        {s.wire0 ? (
          <Wire
            key="w-0"
            from={{ x: xL, y: b0Y + bh / 2 + 2 }}
            to={{ x: xL, y: b1Y - bh / 2 - 2 }}
            tone={s.wire0Broken ? "danger" : s.step === 2 ? "done" : "active"}
            broken={s.wire0Broken}
            active={!s.wire0Broken}
            arrow
          />
        ) : null}
        {s.wire0Broken ? <Cross key="x-exdev" x={xL} y={(b0Y + b1Y) / 2} r={11} /> : null}
        {s.wire1 ? (
          <Wire
            key="w-1"
            from={{ x: xR, y: b0Y + bh / 2 + 2 }}
            to={{ x: xL + 36, y: b1Y - bh / 2 - 2 }}
            tone={s.step === 1 ? "focus" : s.step === 2 ? "done" : "active"}
            active
            arrow
          />
        ) : null}
        {s.wireBlk ? (
          <Wire
            key="w-b"
            from={{ x: xL, y: b1Y + bh / 2 + 2 }}
            to={{ x: xL, y: b2Y - bh / 2 - 2 }}
            tone={s.step === 2 ? "done" : "active"}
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

  // dir-links mode
  const zW = v.pick(840, 376);
  const topH = v.pick(154, 140);
  const botH = v.pick(150, 138);
  const g1 = v.pick(46, 30);
  const g2 = v.pick(26, 20);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const rw = v.pick(172, 82);
  const rh = v.pick(70, 58);
  const rGap = v.pick(202, 90);
  const topBoxY = topY + v.pick(14, 14);

  const bw = v.pick(300, 164);
  const bh = v.pick(70, 58);
  const bGap = v.pick(360, 184);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);
  const xDir = spread(v.cx, 2, bGap, 0);
  const xFile = spread(v.cx, 2, bGap, 1);

  return (
    <>
      <Zone
        key="z-refs"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={ko ? "디렉터리 d (#13) 를 가리키는 이름들" : "Entries pointing to directory d (#13)"}
        tone={s.verdictTone}
        on
      />
      {s.refs.map((r, i) => {
        const rx = spread(v.cx, 4, rGap, i);
        return (
          <Block
            key={r.id}
            x={rx}
            y={topBoxY}
            w={rw}
            h={rh}
            depth={v.pick(8, 4)}
            tone={r.tone}
            dim={r.tone === "ghost"}
            lift={r.tone === "focus" || r.tone === "active"}
            label={r.label}
            sub={r.sub}
            size={v.pick(16, 12)}
          />
        );
      })}

      <Zone key="z-inodes" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="ino-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={
          ko
            ? "inode 상태: 일반 파일은 d 를 가리키지 않음"
            : "Inodes: regular file does not point to d"
        }
      />

      <Block
        key="b-dir"
        x={xDir}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.step === 3 ? "done" : s.step === 2 ? "focus" : "active"}
        lift={s.step === 0 || s.step === 2 || s.step === 3}
        label={`d (#13): links=${s.dirInoLinks}`}
        sub={ko ? `2 + 하위 ${s.dirInoLinks - 2}개` : `2 + ${s.dirInoLinks - 2} subdirs`}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-file"
        x={xFile}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.fileVisible ? (s.step === 1 ? "focus" : "dark") : "ghost"}
        dim={!s.fileVisible}
        lift={s.step === 1}
        label={s.fileVisible ? "d/f (#14)" : "-"}
        sub={
          s.fileVisible ? (ko ? "일반 파일 (.. 없음)" : "regular (no ..)") : ko ? "없음" : "none"
        }
        size={v.pick(16, 12)}
      />

      {s.refs.map((r, i) =>
        r.connected ? (
          <Wire
            key={`w-${r.id}`}
            from={{ x: spread(v.cx, 4, rGap, i), y: topBoxY + rh / 2 + 4 }}
            to={{ x: xDir + (i - 1.5) * v.pick(36, 16), y: botBoxY - bh / 2 - 4 }}
            tone={r.tone === "focus" ? "focus" : r.tone === "done" ? "done" : "active"}
            active
            arrow
          />
        ) : null,
      )}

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

export function HardLinksAndLinkCountScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "하드 링크 공유와 디렉터리 링크 수" : "Hard link sharing & directory link count"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
