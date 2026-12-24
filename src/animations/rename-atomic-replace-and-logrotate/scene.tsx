"use client";

// 이름 바꾸기와 바꿔치기: rename, current 배포, 로그 교체 (레슨 rename-atomic-replace-and-logrotate).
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
import { describe, scenarios, type RenameReplaceState } from "./frames";

function actors(s: RenameReplaceState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "logrotate") {
    const zW = v.pick(840, 376);
    const topH = v.pick(154, 140);
    const botH = v.pick(154, 140);
    const g1 = v.pick(46, 30);
    const g2 = v.pick(26, 20);
    const total = topH + g1 + botH + g2 + pillH;
    const startY = (v.h - total) / 2;
    const topY = startY + topH / 2;
    const botY = startY + topH + g1 + botH / 2;
    const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

    const tw = v.pick(230, 108);
    const th = v.pick(70, 58);
    const tGap = v.pick(264, 120);
    const topBoxY = topY + v.pick(14, 14);
    const xT0 = spread(v.cx, 3, tGap, 0);
    const xT1 = spread(v.cx, 3, tGap, 1);
    const xT2 = spread(v.cx, 3, tGap, 2);

    const bw = v.pick(300, 166);
    const bh = v.pick(70, 58);
    const bGap = v.pick(360, 184);
    const botBoxY = botY - v.pick(12, 12);
    const botLblY = botY + botH / 2 - v.pick(18, 14);
    const xB0 = spread(v.cx, 2, bGap, 0);
    const xB1 = spread(v.cx, 2, bGap, 1);

    const targetX = (t: 13 | 14) => (t === 13 ? xB0 : xB1);

    return (
      <>
        <Zone
          key="z-top"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={ko ? "디렉터리 이름표와 서버의 열린 fd 3" : "Directory entries & server open fd 3"}
          tone={s.verdictTone}
          on
        />
        <Block
          key="d0"
          x={xT0}
          y={topBoxY}
          w={tw}
          h={th}
          depth={v.pick(8, 4)}
          tone={s.dir0.tone}
          dim={s.dir0.tone === "ghost"}
          lift={s.step === 1 || s.step === 3}
          label={s.dir0.label}
          sub={s.dir0.sub}
          size={v.pick(16, 12)}
        />
        <Block
          key="d1"
          x={xT1}
          y={topBoxY}
          w={tw}
          h={th}
          depth={v.pick(8, 4)}
          tone={s.dir1.tone}
          dim={s.dir1.tone === "ghost"}
          lift={s.step === 2 || s.step === 4}
          label={s.dir1.label}
          sub={s.dir1.sub}
          size={v.pick(16, 12)}
        />
        <Block
          key="fd"
          x={xT2}
          y={topBoxY}
          w={tw}
          h={th}
          depth={v.pick(8, 4)}
          tone={s.procFd.tone}
          lift={s.step === 3 || s.step === 4}
          label={s.procFd.label}
          sub={s.procFd.sub}
          size={v.pick(16, 12)}
        />

        <Zone key="z-bot" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="bot-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "실제 inode 와 쌓이는 로그 내용" : "Inodes & log lines written"}
        />
        <Block
          key="i13"
          x={xB0}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.ino13.tone}
          lift={s.step === 1 || s.step === 3}
          label={s.ino13.label}
          sub={s.ino13.sub}
          size={v.pick(16, 12)}
        />
        <Block
          key="i14"
          x={xB1}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.ino14.tone}
          dim={s.ino14.tone === "ghost"}
          lift={s.step === 2 || s.step === 4}
          label={s.ino14.label}
          sub={s.ino14.sub}
          size={v.pick(16, 12)}
        />

        {s.dir0Target ? (
          <Wire
            key="w-d0"
            from={{ x: xT0, y: topBoxY + th / 2 + 4 }}
            to={{ x: targetX(s.dir0Target) - v.pick(36, 16), y: botBoxY - bh / 2 - 4 }}
            tone={s.step === 3 ? "danger" : s.step === 1 ? "focus" : "active"}
            active
            arrow
          />
        ) : null}
        {s.dir1Target ? (
          <Wire
            key="w-d1"
            from={{ x: xT1, y: topBoxY + th / 2 + 4 }}
            to={{ x: targetX(s.dir1Target) - v.pick(36, 16), y: botBoxY - bh / 2 - 4 }}
            tone={s.step === 4 ? "done" : "active"}
            active
            arrow
          />
        ) : null}
        <Wire
          key="w-fd"
          from={{ x: xT2, y: topBoxY + th / 2 + 4 }}
          to={{ x: targetX(s.fdTarget) + v.pick(36, 16), y: botBoxY - bh / 2 - 4 }}
          tone={s.step === 3 ? "danger" : s.step === 4 ? "done" : "active"}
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

  // atomic-deploy mode
  const zW = v.pick(840, 376);
  const topH = v.pick(154, 140);
  const botH = v.pick(154, 140);
  const g1 = v.pick(46, 30);
  const g2 = v.pick(26, 20);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const tw = v.pick(230, 108);
  const th = v.pick(70, 58);
  const tGap = v.pick(264, 120);
  const topBoxY = topY + v.pick(14, 14);

  const bw = v.pick(300, 166);
  const bh = v.pick(70, 58);
  const bGap = v.pick(360, 184);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  const topXs = [0, 1, 2].map((i) => spread(v.cx, 3, tGap, i));
  const botXs = [0, 1].map((i) => spread(v.cx, 2, bGap, i));

  return (
    <>
      <Zone
        key="z-top"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={
          s.step < 3
            ? ko
              ? "디렉터리 이름표 (임시 파일 -> rename)"
              : "Directory entries (temp file -> rename)"
            : ko
              ? "배포 current 링크 전환"
              : "Deploy current symlink switch"
        }
        tone={s.verdictTone}
        on
      />
      {s.slotsTop.map((sl, i) => (
        <Block
          key={sl.id}
          x={topXs[i]}
          y={topBoxY}
          w={tw}
          h={th}
          depth={v.pick(8, 4)}
          tone={sl.tone}
          dim={sl.tone === "ghost"}
          lift={sl.tone === "focus" || sl.tone === "done" || sl.tone === "danger"}
          label={sl.label}
          sub={sl.sub}
          size={v.pick(16, 12)}
        />
      ))}

      <Zone key="z-bot" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="bot-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={
          s.step < 3
            ? ko
              ? "inode: 바꿔치기하면 새 inode 가 됨"
              : "Inodes: atomic replace creates a new inode"
            : ko
              ? "릴리스 디렉터리 rel/1 과 rel/2"
              : "Release directories rel/1 and rel/2"
        }
      />
      {s.slotsBot.map((sl, i) => (
        <Block
          key={sl.id}
          x={botXs[i]}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={sl.tone}
          dim={sl.tone === "ghost"}
          lift={sl.tone === "focus" || sl.tone === "done" || sl.tone === "danger"}
          label={sl.label}
          sub={sl.sub}
          size={v.pick(16, 12)}
        />
      ))}

      {s.links.map((lk, idx) => (
        <Wire
          key={`lk-${idx}-${lk.fromIdx}-${lk.toIdx}`}
          from={{ x: topXs[lk.fromIdx], y: topBoxY + th / 2 + 4 }}
          to={{
            x: botXs[lk.toIdx] + (lk.fromIdx - 1) * v.pick(36, 16),
            y: botBoxY - bh / 2 - 4,
          }}
          tone={lk.tone}
          broken={lk.broken}
          active
          arrow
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

export function RenameAtomicReplaceAndLogrotateScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "로그 교체와 원자적 바꿔치기" : "Log rotation & atomic replace"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
