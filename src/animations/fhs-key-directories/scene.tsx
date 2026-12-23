"use client";

// 주요 디렉터리: /, /etc, /usr, /var, /home, /run (레슨 fhs-key-directories).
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
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type FhsDirsState } from "./frames";

function actors(s: FhsDirsState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "by-role") {
    const zW = v.pick(840, 376);
    const topH = v.pick(142, 126);
    const botH = v.pick(154, 142);
    const g1 = v.pick(52, 34);
    const g2 = v.pick(26, 18);
    const total = topH + g1 + botH + g2 + pillH;
    const startY = (v.h - total) / 2;
    const topY = startY + topH / 2;
    const botY = startY + topH + g1 + botH / 2;
    const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

    const topBoxW = v.pick(320, 220);
    const nh = v.pick(68, 56);
    const topBoxY = topY + v.pick(14, 13);

    const bw = v.pick(172, 82);
    const bGap = v.pick(202, 90);
    const botBoxY = botY - v.pick(12, 12);
    const botLblY = botY + botH / 2 - v.pick(18, 14);

    const dirs: { label: string; sub: string; tone: Tone }[] = [
      { label: "/etc", sub: ko ? "설정" : "config", tone: s.targetIdx === 0 ? "active" : "dark" },
      { label: "/var/log", sub: ko ? "로그" : "logs", tone: s.targetIdx === 1 ? "focus" : "dark" },
      {
        label: "/var/lib",
        sub: ko ? "상태" : "state",
        tone: s.targetIdx === 2 ? "violet" : "dark",
      },
      { label: "/run", sub: ko ? "실행중" : "runtime", tone: s.targetIdx === 3 ? "done" : "dark" },
    ];
    const xs = [0, 1, 2, 3].map((i) => spread(v.cx, 4, bGap, i));

    return (
      <>
        <Zone
          key="z-art"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={ko ? "서비스 프로그램(webd)의 파일" : "Files of a service (webd)"}
          tone={s.verdictTone}
          on
        />
        <Block
          key="b-art"
          x={v.cx}
          y={topBoxY}
          w={topBoxW}
          h={nh}
          depth={v.pick(8, 4)}
          tone={s.verdictTone === "idle" ? "active" : s.verdictTone}
          lift
          label={s.artifactLabel}
          sub={s.artifactSub}
          size={v.pick(16, 12)}
        />
        <Zone key="z-dirs" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="dirs-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "FHS 역할별 표준 디렉터리" : "FHS standard directories by role"}
        />
        {dirs.map((d, i) => (
          <Block
            key={d.label}
            x={xs[i]}
            y={botBoxY}
            w={bw}
            h={nh}
            depth={v.pick(8, 4)}
            tone={s.step === 4 ? "done" : d.tone}
            lift={s.targetIdx === i}
            label={d.label}
            sub={d.sub}
            size={v.pick(16, 12)}
          />
        ))}
        {s.targetIdx !== -1 ? (
          <Wire
            key="w-route"
            from={{ x: v.cx, y: topBoxY + nh / 2 + 6 }}
            to={{ x: xs[s.targetIdx], y: botBoxY - nh / 2 - 6 }}
            tone={s.verdictTone === "idle" ? "active" : s.verdictTone}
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

  // reboot-tmp
  const zW = v.pick(840, 376);
  const topH = v.pick(154, 140);
  const botH = v.pick(138, 128);
  const g1 = v.pick(46, 30);
  const g2 = v.pick(26, 18);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const nw = v.pick(220, 108);
  const nh = v.pick(70, 58);
  const gap = v.pick(266, 120);
  const topBoxY = topY + v.pick(14, 14);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  const xs = [spread(v.cx, 3, gap, 0), spread(v.cx, 3, gap, 1), spread(v.cx, 3, gap, 2)];

  return (
    <>
      <Zone
        key="z-tmp"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={
          s.step === 0
            ? ko
              ? "재부팅 전 임시 파일 상태"
              : "Temp files before reboot"
            : ko
              ? "재부팅 뒤 임시 파일 상태"
              : "Temp files after reboot"
        }
        tone={s.verdictTone}
        on
      />
      <Block
        key="t-run"
        x={xs[0]}
        y={topBoxY}
        w={nw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.runAlive ? "active" : "ghost"}
        dim={!s.runAlive}
        label="/run"
        sub={s.runAlive ? "app.pid" : ko ? "비워짐" : "cleared"}
        size={v.pick(16, 12)}
      />
      {!s.runAlive ? (
        <Cross
          key="x-run"
          x={xs[0] + nw / 2 - v.pick(12, 4)}
          y={topBoxY - nh / 2 + v.pick(12, 2)}
          r={v.pick(12, 9)}
        />
      ) : null}
      <Block
        key="t-tmp"
        x={xs[1]}
        y={topBoxY}
        w={nw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.tmpAlive ? "active" : "ghost"}
        dim={!s.tmpAlive}
        label="/tmp"
        sub={s.tmpAlive ? "work.tmp" : ko ? "비우기 권장" : "may clear"}
        size={v.pick(16, 12)}
      />
      {!s.tmpAlive ? (
        <Cross
          key="x-tmp"
          x={xs[1] + nw / 2 - v.pick(12, 4)}
          y={topBoxY - nh / 2 + v.pick(12, 2)}
          r={v.pick(12, 9)}
        />
      ) : null}
      <Block
        key="t-vartmp"
        x={xs[2]}
        y={topBoxY}
        w={nw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.step === 3 ? "done" : "active"}
        lift={s.step === 3}
        label="/var/tmp"
        sub={s.step === 0 ? "draft.tmp" : ko ? "유지됨" : "kept!"}
        size={v.pick(16, 12)}
      />
      <Zone key="z-rule" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="rule-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "FHS 3.0 부팅 시 보존 규칙" : "FHS 3.0 boot persistence rules"}
      />
      <Block
        key="r-run"
        x={xs[0]}
        y={botBoxY}
        w={nw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.step === 1 ? "danger" : "dark"}
        lift={s.step === 1}
        label={ko ? "반드시 비움" : "Must clear"}
        sub="tmpfs"
        size={v.pick(16, 12)}
      />
      <Block
        key="r-tmp"
        x={xs[1]}
        y={botBoxY}
        w={nw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.step === 2 ? "focus" : "dark"}
        lift={s.step === 2}
        label={ko ? "비우기 권장" : "Rec. clear"}
        sub={ko ? "보존 미보장" : "no promise"}
        size={v.pick(16, 12)}
      />
      <Block
        key="r-vartmp"
        x={xs[2]}
        y={botBoxY}
        w={nw}
        h={nh}
        depth={v.pick(8, 4)}
        tone={s.step === 3 ? "done" : "dark"}
        lift={s.step === 3}
        label={ko ? "삭제 금지" : "Must keep"}
        sub={ko ? "재부팅 보존" : "survives"}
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

export function FhsKeyDirectoriesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "FHS 디렉터리 역할과 재부팅 보존 규칙" : "FHS directory roles & reboot rules"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
