"use client";

// read 와 mmap: 복사하느냐, 붙이느냐 (레슨 read-vs-mmap).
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
import { describe, scenarios, type ReadVsMmapState } from "./frames";

function actors(s: ReadVsMmapState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "copy-vs-map") {
    const zW = v.pick(840, 376);
    const topH = v.pick(154, 138);
    const botH = v.pick(146, 134);
    const g1 = v.pick(52, 34);
    const g2 = v.pick(26, 18);
    const total = topH + g1 + botH + g2 + pillH;
    const startY = (v.h - total) / 2;
    const topY = startY + topH / 2;
    const botY = startY + topH + g1 + botH / 2;
    const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

    const nw = v.pick(220, 108);
    const nh = v.pick(70, 58);
    const topGap = v.pick(266, 120);
    const topBoxY = topY + v.pick(14, 14);

    const bw = v.pick(260, 154);
    const botGap = v.pick(360, 186);
    const botBoxY = botY - v.pick(12, 12);
    const botLblY = botY + botH / 2 - v.pick(18, 14);

    const xFd = spread(v.cx, 3, topGap, 0);
    const xBuf = spread(v.cx, 3, topGap, 1);
    const xPte = spread(v.cx, 3, topGap, 2);
    const xCache = spread(v.cx, 2, botGap, 0);
    const xDisk = spread(v.cx, 2, botGap, 1);

    return (
      <>
        <Zone
          key="z-proc"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={ko ? "프로세스 주소 공간" : "Process address space"}
          tone={s.step === 1 ? "focus" : s.step >= 2 ? "active" : "idle"}
          on={s.step > 0}
        />
        <Block
          key="b-fd"
          x={xFd}
          y={topBoxY}
          w={nw}
          h={nh}
          depth={v.pick(8, 4)}
          tone={s.fdOpen ? "dark" : "ghost"}
          dim={!s.fdOpen}
          label={s.fdOpen ? "fd = 3" : "fd closed"}
          sub={s.fdOpen ? "data.bin" : "close(3)"}
          size={v.pick(16, 12)}
        />
        {!s.fdOpen ? (
          <Cross
            key="x-fd"
            x={xFd + nw / 2 - v.pick(12, 4)}
            y={topBoxY - nh / 2 + v.pick(12, 2)}
            r={v.pick(12, 9)}
          />
        ) : null}
        <Block
          key="b-buf"
          x={xBuf}
          y={topBoxY}
          w={nw}
          h={nh}
          depth={v.pick(8, 4)}
          tone={s.step === 1 ? "focus" : "ghost"}
          lift={s.step === 1}
          label={ko ? "buf (사본)" : "buf (copy)"}
          sub={s.userBuf}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-pte"
          x={xPte}
          y={topBoxY}
          w={nw}
          h={nh}
          depth={v.pick(8, 4)}
          tone={s.step >= 2 ? (s.step >= 3 ? "done" : "active") : "ghost"}
          lift={s.step >= 2}
          label="VMA + PTE"
          sub={s.pteTarget}
          size={v.pick(16, 12)}
        />
        <Zone
          key="z-kern"
          x={v.cx}
          y={botY}
          w={zW}
          h={botH}
          tone={s.step >= 2 ? "active" : "idle"}
          on={s.step > 0}
        />
        <Say
          key="kern-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "커널 페이지 캐시와 디스크" : "Kernel page cache & disk"}
        />
        <Block
          key="b-cache"
          x={xCache}
          y={botBoxY}
          w={bw}
          h={nh}
          depth={v.pick(8, 4)}
          tone={s.step === 1 ? "focus" : s.step >= 2 ? "done" : "active"}
          lift={s.step >= 1}
          label={`F0: '${s.cacheData}'`}
          sub={ko ? "페이지 캐시" : "page cache"}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-disk"
          x={xDisk}
          y={botBoxY}
          w={bw}
          h={nh}
          depth={v.pick(8, 4)}
          tone="dark"
          label={`disk: '${s.diskData}'`}
          sub="data.bin"
          size={v.pick(16, 12)}
        />
        <Wire
          key="w-cd"
          from={{ x: xDisk - bw / 2 - 4, y: botBoxY }}
          to={{ x: xCache + bw / 2 + 4, y: botBoxY }}
          tone="idle"
          arrow
        />
        {s.step === 1 ? (
          <Wire
            key="w-copy"
            from={{ x: xCache, y: botBoxY - nh / 2 - 6 }}
            to={{ x: xBuf, y: topBoxY + nh / 2 + 6 }}
            tone="focus"
            active
            arrow
          />
        ) : null}
        {s.step >= 2 ? (
          <Wire
            key="w-map"
            from={{ x: xPte, y: topBoxY + nh / 2 + 6 }}
            to={{ x: xCache + v.pick(36, 18), y: botBoxY - nh / 2 - 6 }}
            tone={s.step >= 3 ? "done" : "active"}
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

  // eof-signals
  const zW = v.pick(820, 376);
  const topH = v.pick(154, 140);
  const botH = v.pick(136, 126);
  const g1 = v.pick(46, 30);
  const g2 = v.pick(26, 18);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const bw = v.pick(290, 162);
  const bh = v.pick(72, 58);
  const gap = v.pick(350, 186);
  const topBoxY = topY + v.pick(14, 14);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  const xL = spread(v.cx, 2, gap, 0);
  const xR = spread(v.cx, 2, gap, 1);

  return (
    <>
      <Zone
        key="z-map"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={
          s.step <= 1
            ? ko
              ? "100 B 파일의 1페이지 매핑 (4,096 B)"
              : "1-page mapping of a 100 B file (4,096 B)"
            : s.step <= 3
              ? ko
                ? "8,192 B 매핑 뒤 ftruncate(4096)"
                : "8,192 B mapping after ftruncate(4096)"
              : ko
                ? "읽기 전용 매핑 (PROT_READ)"
                : "Read-only mapping (PROT_READ)"
        }
        tone={s.signal !== "none" ? "danger" : "active"}
        on
      />
      <Block
        key="b-left"
        x={xL}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.leftTone}
        lift={s.step === 0 || s.step === 4}
        label={s.leftLabel}
        sub={s.leftSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-right"
        x={xR}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.rightTone}
        lift={s.step === 1 || s.step === 3 || s.step === 4}
        label={s.rightLabel}
        sub={s.rightSub}
        size={v.pick(16, 12)}
      />
      <Zone
        key="z-sig"
        x={v.cx}
        y={botY}
        w={zW}
        h={botH}
        tone={s.signal !== "none" ? "danger" : "idle"}
        on={s.signal !== "none"}
      />
      <Say
        key="sig-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "잘못된 접근이 내는 두 시그널" : "Two signals on invalid access"}
      />
      <Block
        key="b-sigbus"
        x={xL}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.signal === "sigbus" ? "danger" : "dark"}
        lift={s.signal === "sigbus"}
        label="SIGBUS (7)"
        sub={ko ? "파일 끝 너머 페이지" : "page past EOF"}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-sigsegv"
        x={xR}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.signal === "sigsegv" ? "danger" : "dark"}
        lift={s.signal === "sigsegv"}
        label="SIGSEGV (11)"
        sub={ko ? "권한 위반/미매핑" : "prot/unmapped"}
        size={v.pick(16, 12)}
      />
      {s.signal === "sigbus" ? (
        <Wire
          key="w-bus"
          from={{ x: xR, y: topBoxY + bh / 2 + 6 }}
          to={{ x: xL, y: botBoxY - bh / 2 - 6 }}
          tone="danger"
          active
          arrow
        />
      ) : null}
      {s.signal === "sigsegv" ? (
        <Wire
          key="w-segv"
          from={{ x: xR, y: topBoxY + bh / 2 + 6 }}
          to={{ x: xR, y: botBoxY - bh / 2 - 6 }}
          tone="danger"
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

export function ReadVsMmapScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "read 복사와 mmap 매핑, 그리고 시그널" : "read vs mmap and boundary signals"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
