"use client";

// TTL 로 길 찾기: 줄마다 탐침이 한 칸씩 더 가서 계단이 되고, 돌아온 주소가 왼쪽에 쌓여 tracert 의 출력이 된다.
import { Block, Cross, Device, Say, ScenePlayer, Wire, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { PATH, describe, scenarios, type TraceState } from "./frames";

function draw(s: TraceState, v: StageView, ko: boolean) {
  const x = (hop: number) => v.pick([184, 384, 538, 692, 846], [84, 180, 240, 300, 362])[hop];
  const rowY = (i: number) => v.pick(224, 176) + i * v.pick(76, 70);
  const deviceY = v.pick(106, 88);
  const size = v.pick(92, 50);
  const slot = { w: v.pick(192, 100), h: v.pick(50, 40) };
  const probe = { w: v.pick(74, 44), h: v.pick(46, 36) };
  const last = s.rows.length - 1;
  const heard = (hop: number) => s.rows.some((r) => r.hop === hop && r.answer && r.answer !== "*");
  const starred = (hop: number) => s.rows.some((r) => r.hop === hop && r.answer === "*");
  return (
    <>
      <Device
        key="pc"
        kind="pc"
        x={x(0)}
        y={deviceY}
        size={size}
        tone="active"
        label="A"
        labelSize={v.pick(20, 15)}
        lift={s.now === "send"}
      />
      {PATH.map(({ name }, i) => {
        const hop = i + 1;
        const goal = name === "B";
        return (
          <Device
            key={name}
            kind={goal ? "pc" : "router"}
            x={x(hop)}
            y={deviceY}
            size={size}
            tone={heard(hop) ? "done" : goal ? "active" : "idle"}
            label={goal ? "B" : heard(hop) ? String(hop) : starred(hop) ? "*" : "?"}
            labelSize={v.pick(20, 15)}
            lift={s.now === "answer" && s.rows[last].hop === hop && heard(hop)}
          />
        );
      })}
      {s.rows.map((r, i) => {
        const now = i === last;
        return (
          <Wire
            key={`way${r.ttl}`}
            from={{ x: x(0) + slot.w / 2 + v.pick(12, 7), y: rowY(i) }}
            to={{ x: x(r.hop) - probe.w / 2, y: rowY(i) }}
            active={now && s.now !== "idle"}
            tone={now && s.now === "answer" && r.answer !== "*" ? "violet" : "active"}
            dim={!now}
          />
        );
      })}
      {PATH.map((_, i) => (
        <Say
          key={`n${i}`}
          x={x(0) - slot.w / 2 - v.pick(26, 14)}
          y={rowY(i)}
          text={String(i + 1)}
          size={v.pick(26, 18)}
          tone={i === last && s.now !== "idle" ? "focus" : i > last ? "idle" : undefined}
          dim={i > last}
        />
      ))}
      {PATH.map((_, i) =>
        s.rows[i]?.answer ? null : (
          <Block
            key={`slot${i}`}
            x={x(0)}
            y={rowY(i)}
            w={slot.w}
            h={slot.h}
            tone="ghost"
            depth={0}
          />
        ),
      )}
      {s.rows.map((r, i) => {
        const at = { x: x(0), y: rowY(i) };
        const star = r.answer === "*";
        return r.answer === null ? null : (
          <Block
            key={`answer${r.ttl}`}
            {...at}
            w={slot.w}
            h={slot.h}
            depth={v.pick(11, 7)}
            label={r.answer}
            size={star ? v.pick(32, 24) : v.pick(21, 13)}
            tone={star ? "idle" : "done"}
            lift={i === last && s.now === "answer"}
            from={star ? at : { x: x(r.hop), y: rowY(i) }}
          />
        );
      })}
      {s.rows.map((r, i) => {
        const now = i === last && s.now === "send";
        const reached = r.left > 0;
        return (
          <Block
            key={`probe${r.ttl}`}
            x={x(r.hop)}
            y={rowY(i)}
            w={probe.w}
            h={probe.h}
            depth={v.pick(11, 7)}
            label={reached ? v.pick(ko ? "도착" : "here", "B") : "0"}
            mono={!reached}
            size={reached ? v.pick(20, 17) : v.pick(25, 18)}
            tone={reached ? "done" : "danger"}
            lift={now}
            dim={!now}
            from={{ x: x(0) + slot.w / 2, y: rowY(i) }}
            via={
              now
                ? [
                    { x: x(0) + slot.w / 2, y: rowY(i) },
                    { x: x(r.hop), y: rowY(i) },
                  ]
                : undefined
            }
          />
        );
      })}
      {s.now === "send" && s.rows[last].left === 0 ? (
        <Cross
          key={`dead${last}`}
          x={x(s.rows[last].hop) + v.pick(42, 24)}
          y={rowY(last) - v.pick(26, 20)}
          r={v.pick(16, 11)}
          after={2}
        />
      ) : null}
    </>
  );
}

export function TracertWithTtlScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "TTL 을 하나씩 늘려 길을 알아낸다" : "Raise the TTL one by one to map the path"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
