"use client";

// TTL: 장비 다섯이 한 줄로 서 있고 그 위로 큰 숫자를 단 패킷이 지나간다. 아래 눈금이 남은 수명이다.
import { Block, Cross, Device, Gauge, ScenePlayer, Wire, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { NODES, describe, scenarios, type Node, type TtlState } from "./frames";

function draw(s: TtlState, v: StageView, ko: boolean) {
  const x = (n: Node) => v.cx + (NODES.indexOf(n) - 2) * v.pick(186, 80);
  const deviceY = v.pick(308, 252);
  const size = v.pick(108, 58);
  const packet = { y: v.pick(128, 112), w: v.pick(124, 74), h: v.pick(104, 76) };
  const dropped = s.fate === "dropped";
  const low = s.ttl / s.start <= 0.05 || s.ttl === 0;
  const tone = dropped ? "danger" : s.fate === "arrived" ? "done" : low ? "focus" : "active";
  const at = (n: Node) => ({
    x: Math.max(v.pick(0, 52), Math.min(v.pick(v.w, 342), x(n) - v.pick(6, 3))),
    y: packet.y,
  });
  const path = s.path.map(at);
  const notice = s.notice;
  const noticeY = v.pick(132, 114);
  const half = v.pick(62, 32);
  const on = (a: Node, b: Node) => s.path.length > 1 && s.path.includes(a) && s.path.includes(b);
  return (
    <>
      {NODES.slice(1).map((n, i) => {
        const prev = NODES[i];
        const from = { x: x(prev) + half, y: deviceY + v.pick(8, 5) };
        const to = { x: x(n) - half, y: deviceY + v.pick(8, 5) };
        return (
          <Wire
            key={`${prev}${n}`}
            from={from}
            to={to}
            // 꼬인 길에서 R2 와 R3 사이는 위아래로 굽은 선이 대신 보여 준다
            active={
              (on(prev, n) && !(s.loop && n === "R3")) ||
              (notice?.at === "A" && (n === "R1" || n === "R2"))
            }
            tone={notice ? "violet" : "active"}
            broken={s.loop && n === "B"}
          />
        );
      })}
      {s.loop ? (
        <>
          {/* 위로는 R2 가 R3 에게, 아래로는 R3 이 R2 에게 미룬다 */}
          <Wire
            key="over"
            from={{ x: x("R2"), y: deviceY - v.pick(50, 28) }}
            bend={[
              { x: x("R2"), y: deviceY - v.pick(86, 52) },
              { x: x("R3"), y: deviceY - v.pick(86, 52) },
            ]}
            to={{ x: x("R3"), y: deviceY - v.pick(46, 25) }}
            tone="danger"
            active={s.at === "R3"}
            arrow
          />
          <Wire
            key="under"
            from={{ x: x("R3"), y: deviceY + v.pick(80, 52) }}
            bend={[
              { x: x("R3"), y: deviceY + v.pick(106, 76) },
              { x: x("R2"), y: deviceY + v.pick(106, 76) },
            ]}
            to={{ x: x("R2"), y: deviceY + v.pick(76, 49) }}
            tone="danger"
            active={s.at === "R2" && s.path[0] === "R3"}
            arrow
          />
        </>
      ) : null}
      {NODES.map((n) => (
        <Device
          key={n}
          kind={n === "A" || n === "B" ? "pc" : "router"}
          x={x(n)}
          y={deviceY}
          size={size}
          label={n}
          labelSize={v.pick(21, 15)}
          tone={
            s.at === n
              ? tone
              : notice?.at === n
                ? "violet"
                : n === "A" || n === "B"
                  ? "active"
                  : "idle"
          }
          lift={s.at === n && n !== "A"}
          dim={s.loop && n === "B"}
        />
      ))}
      <Gauge
        key="life"
        x={v.cx}
        y={v.pick(480, 396)}
        w={v.pick(620, 332)}
        h={v.pick(38, 28)}
        value={s.ttl / s.start}
        tone={tone}
        label={ko ? `남은 수명 ${s.ttl} / ${s.start}` : `Life left: ${s.ttl} / ${s.start}`}
        size={v.pick(20, 15)}
      />
      {notice && dropped ? null : (
        <Block
          key="packet"
          x={at(s.at).x}
          y={packet.y}
          w={packet.w}
          h={packet.h}
          depth={v.pick(16, 10)}
          tone={tone}
          label={String(s.ttl)}
          sub="TTL"
          size={v.pick(54, 32)}
          lift
          via={path.length > 1 ? path : undefined}
        />
      )}
      {dropped && !notice ? (
        <Cross
          key="dead"
          x={at(s.at).x + v.pick(66, 38)}
          y={packet.y - v.pick(50, 36)}
          r={v.pick(22, 14)}
          after={2}
        />
      ) : null}
      {notice ? (
        <Block
          key="notice"
          x={v.pick(Math.max(x(notice.at), 130), Math.max(x(notice.at), 74))}
          y={noticeY}
          w={v.pick(176, 118)}
          h={v.pick(70, 50)}
          tone="violet"
          label={ko ? "시간 초과" : "Time Exceeded"}
          mono={false}
          size={v.pick(25, 16)}
          lift
          from={{ x: x("R2"), y: deviceY - v.pick(20, 12) }}
          via={
            notice.path.length > 1
              ? notice.path.map((n) => ({
                  x: v.pick(Math.max(x(n), 130), Math.max(x(n), 74)),
                  y: noticeY,
                }))
              : undefined
          }
        />
      ) : null}
    </>
  );
}

export function TtlScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "TTL: 라우터마다 하나씩 줄어드는 수명" : "TTL: a life that shrinks at every router"
      }
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
