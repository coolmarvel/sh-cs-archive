"use client";

// fork, exec 와 close-on-exec: fd 가 살아남을 때와 닫힐 때 (레슨 fork-exec-and-close-on-exec).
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
import { describe, scenarios, type ForkCloexecState } from "./frames";

function actors(s: ForkCloexecState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "fork-share") {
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

    const bw = v.pick(300, 168);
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
          key="z-cmds"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={s.cmdLabel}
          tone={s.verdictTone}
          on
        />
        <Block
          key="b-p1"
          x={xL}
          y={topBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.step === 1 ? "focus" : s.step === 3 ? "danger" : "active"}
          lift={s.step === 1}
          label="echo one"
          sub={s.p1State}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-p2"
          x={xR}
          y={topBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.step === 2 ? "done" : s.step === 3 ? "danger" : "dark"}
          lift={s.step === 2 || s.step === 3}
          label="echo two"
          sub={s.p2State}
          size={v.pick(16, 12)}
        />
        <Zone key="z-file" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="file-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "출력 파일 f 의 내용" : "Contents of output file f"}
        />
        <Block
          key="b-file"
          x={v.cx}
          y={botBoxY}
          w={v.pick(460, 320)}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.verdictTone}
          lift
          label={`f: ${s.fileData}`}
          sub={
            s.step === 3
              ? ko
                ? "O_TRUNC 두 번"
                : "truncated twice"
              : ko
                ? "공유 오프셋 이어쓰기"
                : "shared offset"
          }
          size={v.pick(16, 12)}
        />
        {s.step === 0 ? (
          <>
            <Wire
              key="w-share-1"
              from={{ x: xL, y: topBoxY + bh / 2 + 6 }}
              to={{ x: v.cx - v.pick(36, 18), y: botBoxY - bh / 2 - 6 }}
              tone="active"
              active
              arrow
            />
            <Wire
              key="w-share-2"
              from={{ x: xR, y: topBoxY + bh / 2 + 6 }}
              to={{ x: v.cx + v.pick(36, 18), y: botBoxY - bh / 2 - 6 }}
              tone="active"
              active
              arrow
            />
          </>
        ) : (
          <Wire
            key="w-write"
            from={{ x: s.step === 1 ? xL : xR, y: topBoxY + bh / 2 + 6 }}
            to={{ x: v.cx, y: botBoxY - bh / 2 - 6 }}
            tone={s.verdictTone === "idle" ? "active" : s.verdictTone}
            active
            arrow
          />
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

  // cloexec-dup2
  const zW = v.pick(840, 376);
  const topH = v.pick(164, 148);
  const botH = v.pick(136, 126);
  const g1 = v.pick(44, 28);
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
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  const xs = [0, 1, 2, 3].map((i) => spread(v.cx, 4, sGap, i));
  const items = [
    {
      key: "fd3",
      label: "fd 3",
      sub: s.fd3Open ? "CLOEXEC=1" : "EBADF",
      open: s.fd3Open,
      crossed: s.step >= 2,
      tone: s.fd3Open ? ("active" as const) : ("ghost" as const),
    },
    {
      key: "fd4",
      label: "fd 4",
      sub: "CLOEXEC=0",
      open: s.fd4Open,
      crossed: false,
      tone: s.step >= 2 ? ("violet" as const) : ("dark" as const),
    },
    {
      key: "fd5",
      label: "fd 5",
      sub: s.fd5Open ? s.fd5Sub : "-",
      open: s.fd5Open,
      crossed: false,
      tone: !s.fd5Open
        ? ("ghost" as const)
        : s.step === 1
          ? ("focus" as const)
          : ("violet" as const),
    },
    {
      key: "fd6",
      label: "fd 6",
      sub: s.fd6Open ? "dup3=1" : s.step >= 2 ? "EBADF" : "-",
      open: s.fd6Open,
      crossed: s.step >= 2,
      tone: s.fd6Open ? ("done" as const) : ("ghost" as const),
    },
  ];

  return (
    <>
      <Zone
        key="z-clo"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={s.phaseLabel}
        tone={s.verdictTone}
        on
      />
      {items.map((it, i) => (
        <Block
          key={it.key}
          x={xs[i]}
          y={topBoxY}
          w={sw}
          h={sh}
          depth={v.pick(8, 4)}
          tone={it.tone}
          dim={!it.open}
          lift={it.open && (s.step === 1 || s.step === 2)}
          label={it.label}
          sub={it.sub}
          size={v.pick(16, 12)}
        />
      ))}
      {items.map((it, i) =>
        it.crossed ? (
          <Cross
            key={`x-${it.key}`}
            x={xs[i] + sw / 2 - v.pick(12, 4)}
            y={topBoxY - sh / 2 + v.pick(12, 2)}
            r={v.pick(12, 9)}
          />
        ) : null,
      )}
      <Zone key="z-rule" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="rule-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "execve 경계 규칙" : "execve boundary rule"}
      />
      <Block
        key="b-rule"
        x={v.cx}
        y={botBoxY}
        w={v.pick(520, 330)}
        h={v.pick(64, 54)}
        depth={v.pick(8, 4)}
        tone={s.verdictTone}
        lift
        label={
          s.step < 2
            ? "O_CLOEXEC vs dup2 vs dup3"
            : ko
              ? "표시 켜짐(3, 6): 닫힘 / 4, 5: 유지"
              : "marked 3,6: closed / 4,5: open"
        }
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

export function ForkExecAndCloseOnExecScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "fork 공유 오프셋과 exec 의 FD_CLOEXEC" : "fork shared offsets & FD_CLOEXEC on exec"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
