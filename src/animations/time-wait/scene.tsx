"use client";

// TIME-WAIT (NET-001): 위의 막대가 클라이언트가 기록을 더 들고 있을 시간이다. 아래 길에서 조각이 오간다.
import { Block, Cross, Device, Gauge, Pill, ScenePlayer, Wire } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios } from "./frames";

export function TimeWaitScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "마지막 답이 사라졌을 때" : "When the last answer is lost"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const y = v.pick(312, 258);
        const client = { x: v.pick(150, 66), y };
        const server = { x: v.pick(810, 334), y };
        const reach = v.pick(66, 42);
        const box = v.pick({ w: 150, h: 70 }, { w: 84, h: 46 });
        const p = s.packet;
        const right = p?.from === "client";
        const start = { x: right ? client.x + reach : server.x - reach, y };
        const stop = p?.lost
          ? { x: v.cx, y }
          : {
              x: right
                ? server.x - reach - box.w / 2 - v.pick(22, 8)
                : client.x + reach + box.w / 2 + v.pick(18, 5),
              y,
            };
        const gone = s.client === "CLOSED";
        return (
          <>
            <Gauge
              key="left"
              x={v.cx}
              y={v.pick(122, 96)}
              w={v.pick(700, 336)}
              h={v.pick(40, 28)}
              value={s.left}
              tone="focus"
              label={
                ko
                  ? "클라이언트가 기록을 더 들고 있을 시간"
                  : "Time the client still keeps its record"
              }
              size={v.pick(21, 14)}
            />
            <Wire
              key="road"
              from={{ x: client.x + reach, y }}
              to={{ x: server.x - reach, y }}
              active={p !== null}
              tone={p?.text === "RST" ? "danger" : right ? "done" : "active"}
            />
            <Device
              key="client"
              kind="pc"
              x={client.x}
              y={y}
              size={v.pick(116, 66)}
              label={ko ? "클라이언트" : "Client"}
              labelSize={v.pick(20, 14)}
              tone={gone ? "idle" : "focus"}
            />
            <Device
              key="server"
              kind="server"
              x={server.x}
              y={y}
              size={v.pick(116, 66)}
              label={ko ? "서버" : "Server"}
              labelSize={v.pick(20, 14)}
              tone={s.broken ? "danger" : s.server === "CLOSED" ? "done" : "active"}
            />
            <Pill
              key="state-client"
              x={client.x}
              y={y + v.pick(122, 78)}
              text={s.client}
              tone={gone ? "idle" : "focus"}
              size={v.pick(20, 13.5)}
            />
            <Pill
              key="state-server"
              x={server.x}
              y={y + v.pick(122, 78)}
              text={s.server}
              tone={s.broken ? "danger" : s.server === "CLOSED" ? "done" : "active"}
              size={v.pick(20, 13.5)}
            />
            {gone ? (
              <Pill
                key="no-record"
                x={client.x}
                y={y + v.pick(160, 108)}
                text={ko ? "기록 없음" : "no record"}
                tone="idle"
                size={v.pick(18, 13)}
              />
            ) : null}
            {s.broken ? (
              <Pill
                key="reset"
                x={server.x}
                y={y + v.pick(160, 108)}
                text={ko ? "리셋으로 끝남" : "reset"}
                tone="danger"
                size={v.pick(18, 13)}
                after={2}
              />
            ) : null}
            {p ? (
              <Block
                key={`${p.from}-${p.text}-${s.left}-${s.client}`}
                x={stop.x}
                y={y}
                w={box.w}
                h={box.h}
                depth={v.pick(13, 8)}
                tone={p.text === "RST" ? "danger" : p.lost ? "idle" : right ? "done" : "active"}
                label={p.text}
                size={v.pick(26, 15.5)}
                lift={!p.lost}
                from={start}
              />
            ) : null}
            {p?.lost ? (
              <Cross
                key="lost"
                x={stop.x + box.w / 2}
                y={y - box.h / 2}
                r={v.pick(19, 13)}
                after={1.6}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
