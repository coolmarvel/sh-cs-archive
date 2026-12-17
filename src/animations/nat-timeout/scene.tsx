"use client";

// NAT 표의 수명 (NET-008): 위는 연결이 지나는 길(가운데가 표의 한 줄), 아래는 그 줄의 남은 시간.
import {
  Block,
  Card,
  Cross,
  Device,
  Gauge,
  Say,
  ScenePlayer,
  Wire,
  cardHeight,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { LIMIT, describe, scenarios } from "./frames";

export function NatTimeoutScene() {
  const ko = useLocale() === "ko";
  const minutes = (n: number) => (ko ? `${n}분` : `${n} min`);
  const KIND = {
    data: ko ? "데이터" : "data",
    probe: ko ? "확인" : "probe",
    answer: ko ? "응답" : "answer",
  };
  return (
    <ScenePlayer
      title={ko ? "NAT 표의 한 줄은 얼마나 사나" : "How long does a line in the NAT table live?"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const p = s.packet;
        const y = v.pick(196, 138);
        const pc = { x: v.pick(150, 56), y };
        const server = { x: v.pick(810, 344), y };
        const row = { x: v.cx, y };
        const rowW = v.pick(330, 166);
        const size = v.pick(19, 12);
        const rowH = cardHeight(2, size, true);
        const tone = !s.alive ? "danger" : s.left > 30 ? "done" : "focus";
        const high = y - v.pick(98, 56);
        const start = p?.from === "pc" ? pc : server;
        const end = p?.from === "pc" ? server : pc;
        const stop = p?.delivered ? { x: end.x, y: high } : { x: row.x, y: high };
        const inset = v.pick(58, 29);
        return (
          <>
            <Wire
              key="w-pc"
              from={{ x: pc.x + inset, y }}
              to={{ x: row.x - rowW / 2, y }}
              active={p?.delivered === true}
              broken={!s.alive}
            />
            <Wire
              key="w-server"
              from={{ x: row.x + rowW / 2, y }}
              to={{ x: server.x - v.pick(42, 23), y }}
              active={p !== null}
              broken={!s.alive}
            />
            <Device
              key="pc"
              kind="pc"
              x={pc.x}
              y={pc.y}
              size={v.pick(106, 58)}
              label="PC"
              labelSize={v.pick(20, 14)}
              tone={p?.delivered && p.from === "server" ? "done" : "active"}
              lift={p?.delivered === true && p.from === "server"}
            />
            <Device
              key="server"
              kind="server"
              x={server.x}
              y={server.y}
              size={v.pick(106, 58)}
              label={ko ? "서버" : "Server"}
              labelSize={v.pick(20, 14)}
              tone="active"
            />
            {s.alive ? (
              <Card
                key="row"
                x={row.x}
                y={row.y}
                w={rowW}
                size={size}
                tone={p?.delivered ? "done" : "dark"}
                lift={p?.delivered === true}
                title={ko ? "NAT 표의 한 줄" : "NAT table line"}
                rows={[
                  { name: ko ? "안쪽" : "In", value: "192.168.0.10" },
                  { name: ko ? "바깥" : "Out", value: "198.51.100.40" },
                ]}
              />
            ) : (
              <Block
                key="gone"
                x={row.x}
                y={row.y}
                w={rowW}
                h={rowH}
                tone="ghost"
                label={ko ? "지워짐" : "removed"}
                mono={false}
                size={v.pick(24, 15)}
              />
            )}
            <Gauge
              key="left"
              x={v.cx}
              y={v.pick(398, 296)}
              w={v.pick(560, 336)}
              h={v.pick(44, 30)}
              value={s.left / LIMIT}
              tone={tone}
              label={ko ? "이 줄의 남은 시간" : "Time left on this line"}
              size={v.pick(19, 14)}
            />
            <Device
              key="clock"
              kind="clock"
              minutes={s.now}
              x={v.pick(122, 96)}
              y={v.pick(390, 366)}
              size={v.pick(84, 56)}
              tone="active"
              label={ko ? `${minutes(s.now)} 지남` : `${minutes(s.now)} later`}
              labelSize={v.pick(18, 13)}
            />
            <Say
              key="value"
              x={v.pick(840, 270)}
              y={v.pick(398, 370)}
              text={s.alive ? minutes(s.left) : ko ? "없음" : "none"}
              size={v.pick(34, 28)}
              tone={tone}
            />
            {p ? (
              <Block
                key={`${p.kind}-${p.from}-${s.now}`}
                x={stop.x}
                y={stop.y}
                w={v.pick(96, 58)}
                h={v.pick(44, 28)}
                tone={!p.delivered ? "danger" : p.kind === "data" ? "active" : "teal"}
                label={KIND[p.kind]}
                mono={false}
                size={v.pick(20, 13)}
                from={{ x: start.x, y: high }}
                via={[{ x: start.x, y: high }, { x: row.x, y: high }, stop]}
              />
            ) : null}
            {p && !p.delivered ? (
              <Cross x={row.x + v.pick(54, 34)} y={high - v.pick(22, 14)} r={v.pick(17, 12)} />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
