"use client";

// kill: 대상 지정(PID, -PGID, 0, -1)과 보낼 권한 (레슨 kill-targets-and-permissions).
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
import { describe, scenarios, type KillState } from "./frames";

function actors(s: KillState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const zW = v.pick(840, 376);
  const topH = v.pick(150, 138);
  const botH = v.pick(154, 140);
  const g1 = v.pick(46, 30);
  const g2 = v.pick(26, 20);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;
  const topBoxY = topY + v.pick(14, 14);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  if (s.mode === "targets") {
    const bw = v.pick(220, 108);
    const bh = v.pick(70, 58);
    const gap = v.pick(260, 120);

    return (
      <>
        <Zone
          key="z-cmd"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={ko ? "kill 호출과 pid 인자" : "kill call & pid argument"}
          tone={s.verdictTone}
          on
        />
        <Block
          key="b-cmd"
          x={v.cx}
          y={topBoxY}
          w={v.pick(420, 310)}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.verdictTone === "danger" ? "danger" : "active"}
          lift
          label={s.cmdLabel}
          sub={s.cmdSub}
          size={v.pick(18, 13)}
        />

        <Zone key="z-tgts" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="tgts-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "시그널을 받는 대상과 결과" : "Target processes & outcome"}
        />
        {s.cells.map((c, i) => (
          <Block
            key={c.id}
            x={spread(v.cx, 3, gap, i)}
            y={botBoxY}
            w={bw}
            h={bh}
            depth={v.pick(8, 4)}
            tone={c.tone}
            dim={c.tone === "ghost"}
            lift={c.hit}
            label={c.label}
            sub={c.sub}
            size={v.pick(16, 12)}
          />
        ))}
        {s.cells.map((c, i) => {
          const x = spread(v.cx, 3, gap, i);
          if (!c.hit) return null;
          return (
            <Wire
              key={`w-${c.id}`}
              from={{ x: v.cx, y: topBoxY + bh / 2 + 4 }}
              to={{ x, y: botBoxY - bh / 2 - 4 }}
              tone={c.tone === "danger" ? "danger" : c.tone === "focus" ? "focus" : "done"}
              active
              arrow
            />
          );
        })}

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

  // perms mode: generous narrow gap for horizontal wire + Cross
  const bw = v.pick(300, 148);
  const bh = v.pick(72, 60);
  const gap = v.pick(360, 204);
  const xL = spread(v.cx, 2, gap, 0);
  const xR = spread(v.cx, 2, gap, 1);

  return (
    <>
      <Zone
        key="z-req"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={ko ? "보내는 쪽과 받는 쪽 자격 비교" : "Sender vs target credentials"}
        tone={s.verdictTone}
        on
      />
      <Block
        key="b-send"
        x={xL}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.senderTone}
        lift
        label={s.senderLabel}
        sub={s.senderSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-recv"
        x={xR}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.targetTone}
        lift={!s.blocked}
        label={s.targetLabel}
        sub={s.targetSub}
        size={v.pick(16, 12)}
      />
      <Wire
        key="w-sr"
        from={{ x: xL + bw / 2 + 4, y: topBoxY }}
        to={{ x: xR - bw / 2 - 4, y: topBoxY }}
        tone={s.blocked ? "danger" : s.verdictTone === "focus" ? "focus" : "done"}
        broken={s.blocked}
        active={!s.blocked}
        arrow
      />
      {s.blocked ? <Cross key="x-perm" x={v.cx} y={topBoxY} r={v.pick(15, 11)} /> : null}

      <Zone key="z-res" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="res-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "커널 권한 판정 결과" : "Kernel permission verdict"}
      />
      <Block
        key="b-res"
        x={v.cx}
        y={botBoxY}
        w={v.pick(420, 290)}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.resultTone}
        lift
        label={s.resultLabel}
        sub={s.resultSub}
        size={v.pick(17, 13)}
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

export function KillTargetsAndPermissionsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "kill 대상 지정과 권한 검사" : "kill targets & permission rules"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
