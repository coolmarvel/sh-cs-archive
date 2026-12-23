"use client";

// 디스크가 아닌 곳: /proc, /sys, /dev, tmpfs (레슨 virtual-filesystems).
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type VirtualFsState } from "./frames";

function actors(s: VirtualFsState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "proc-read") {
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

    const bw = v.pick(290, 162);
    const bh = v.pick(70, 58);
    const gap = v.pick(360, 186);
    const topBoxY = topY + v.pick(14, 14);
    const botBoxY = botY - v.pick(12, 12);
    const botLblY = botY + botH / 2 - v.pick(18, 14);

    const xL = spread(v.cx, 2, gap, 0);
    const xR = spread(v.cx, 2, gap, 1);

    return (
      <>
        <Zone
          key="z-user"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={ko ? "사용자 프로세스" : "User process"}
          tone={s.verdictTone}
          on={s.step > 0}
        />
        <Block
          key="b-caller"
          x={xL}
          y={topBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.step === 1 ? "active" : "dark"}
          lift={s.step === 1}
          label={s.procCaller}
          sub={ko ? "호출자" : "caller"}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-out"
          x={xR}
          y={topBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.step === 3 ? "done" : s.step === 0 ? "idle" : "active"}
          lift={s.step === 3}
          label={s.procOutput}
          sub="/proc/self/status"
          size={v.pick(16, 12)}
        />
        <Zone key="z-kern" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="kern-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "커널 메모리 (디스크 I/O 없음)" : "Kernel memory (0 disk I/O)"}
        />
        <Block
          key="b-self"
          x={xL}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.step === 1 ? "active" : s.step >= 2 ? "violet" : "dark"}
          lift={s.step === 1}
          label={s.selfTarget}
          sub={ko ? "동적 심볼릭 링크" : "dynamic symlink"}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-task"
          x={xR}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.step === 2 ? "violet" : s.step === 3 ? "done" : "dark"}
          lift={s.step >= 2}
          label={s.kernState}
          sub="procfs"
          size={v.pick(16, 12)}
        />
        {s.step >= 1 ? (
          <Wire
            key="w-req"
            from={{ x: xL, y: topBoxY + bh / 2 + 6 }}
            to={{ x: xL, y: botBoxY - bh / 2 - 6 }}
            tone="active"
            active={s.step === 1}
            arrow
          />
        ) : null}
        {s.step >= 2 ? (
          <Wire
            key="w-gen"
            from={{ x: xR, y: botBoxY - bh / 2 - 6 }}
            to={{ x: xR, y: topBoxY + bh / 2 + 6 }}
            tone={s.step === 3 ? "done" : "violet"}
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

  // four-stores
  const zW = v.pick(840, 376);
  const topH = v.pick(146, 134);
  const botH = v.pick(154, 142);
  const g1 = v.pick(46, 30);
  const g2 = v.pick(26, 18);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const pw = v.pick(172, 82);
  const ph = v.pick(68, 56);
  const pGap = v.pick(202, 90);
  const topBoxY = topY + v.pick(14, 14);

  const bw = v.pick(310, 166);
  const bh = v.pick(72, 58);
  const bGap = v.pick(370, 186);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  const items: { label: string; sub: string; tone: Tone }[] = [
    { label: "/proc", sub: "proc", tone: s.activeIdx === 0 ? "violet" : "dark" },
    { label: "/sys", sub: "sysfs", tone: s.activeIdx === 1 ? "active" : "dark" },
    { label: "/dev", sub: "devtmpfs", tone: s.activeIdx === 2 ? "focus" : "dark" },
    { label: "/run", sub: "tmpfs", tone: s.activeIdx === 3 ? "done" : "dark" },
  ];
  const topXs = [0, 1, 2, 3].map((i) => spread(v.cx, 4, pGap, i));
  const xBL = spread(v.cx, 2, bGap, 0);
  const xBR = spread(v.cx, 2, bGap, 1);

  return (
    <>
      <Zone
        key="z-paths"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={ko ? "디스크에 없는 네 가지 경로" : "Four non-disk paths in the tree"}
        tone={s.verdictTone}
        on
      />
      {items.map((it, i) => (
        <Block
          key={it.label}
          x={topXs[i]}
          y={topBoxY}
          w={pw}
          h={ph}
          depth={v.pick(8, 4)}
          tone={it.tone}
          lift={s.activeIdx === i}
          label={it.label}
          sub={it.sub}
          size={v.pick(16, 12)}
        />
      ))}
      <Zone key="z-detail" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="det-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "선택한 경로의 실체와 예시" : "Backing store & example of selected path"}
      />
      <Block
        key="b-where"
        x={xBL}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.verdictTone}
        lift
        label={s.fsType}
        sub={s.fsWhere}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-ex"
        x={xBR}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone="dark"
        label={s.fsExample}
        sub={s.fsBehavior}
        size={v.pick(16, 12)}
      />
      <Wire
        key="w-sel"
        from={{ x: topXs[s.activeIdx], y: topBoxY + ph / 2 + 6 }}
        to={{ x: xBL, y: botBoxY - bh / 2 - 6 }}
        tone={s.verdictTone === "idle" ? "active" : s.verdictTone}
        active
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

export function VirtualFilesystemsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "가상 파일 시스템과 메모리 파일 시스템" : "Virtual & memory-backed filesystems"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
