"use client";

// IPv4 헤더 읽기. 첫 장면: 바이트 스무 개의 벽에서 읽을 벽돌만 빠져나와 값이 된다(벽돌은 늘 같은 key).
// 둘째 장면: 패킷 한 줄을 두 겹의 테두리가 감싼다. 안쪽은 IHL, 바깥쪽은 전체 길이가 세는 곳.
import {
  Block,
  Pointer,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type Point,
  type StageView,
} from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/locale-context";
import { BYTES, describe, scenarios, type LengthState, type WallState } from "./frames";
import { hex } from "./model";

function Wall({ s, v, locale }: { s: WallState; v: StageView; locale: Locale }) {
  const reading = s.out.length > 0;
  const cell = v.pick({ w: 84, h: 56, dx: 98, dy: 72 }, { w: 58, h: 34, dx: 68, dy: 45 });
  const center = reading ? v.pick({ x: 250, y: 274 }, { x: 197, y: 128 }) : { x: v.cx, y: v.cy };
  const home = (i: number): Point => {
    if (s.shape === "wall")
      return {
        x: spread(center.x, 4, cell.dx, i % 4),
        y: spread(center.y, 5, cell.dy, Math.floor(i / 4)),
      };
    return v.narrow
      ? { x: spread(v.cx - 2, 10, 38, i % 10), y: v.cy + (i < 10 ? -32 : 32) }
      : { x: spread(v.cx - 2, 20, 44, i), y: v.cy };
  };
  const line = s.shape === "line";
  const tray = v.pick({ x: 690, y: 176 }, { x: 197, y: 298 });
  const value = v.pick({ x: 690, y: 362, h: 124 }, { x: 197, y: 403, h: 72 });
  const two = s.values.length > 1;
  return (
    <>
      {s.out.map((i) => (
        <Block key={`hole${i}`} {...home(i)} w={cell.w} h={cell.h} tone="ghost" depth={0} />
      ))}
      {reading ? (
        <Wire
          key="read"
          from={{ x: tray.x, y: tray.y + cell.h / 2 + v.pick(8, 5) }}
          to={{ x: value.x, y: value.y - value.h / 2 - v.pick(24, 19) }}
          active
          arrow
          after={1}
        />
      ) : null}
      {BYTES.map((b, i) => {
        const pulled = s.out.indexOf(i);
        const at =
          pulled < 0 ? home(i) : { x: spread(tray.x, s.out.length, cell.dx, pulled), y: tray.y };
        return (
          <Block
            key={`b${i}`}
            {...at}
            w={line ? v.pick(37, 33) : cell.w}
            h={line ? v.pick(56, 44) : cell.h}
            depth={line ? v.pick(8, 5) : v.pick(13, 8)}
            label={hex(b, 2)}
            size={line ? v.pick(19, 15) : v.pick(28, 18)}
            tone={pulled >= 0 ? "focus" : s.read.includes(i) ? "done" : "idle"}
            lift={pulled >= 0}
            after={pulled > 0 ? pulled * 0.12 : 0}
          />
        );
      })}
      {s.values.map((f, i) => (
        <Block
          key={`value-${f.name.en}`}
          x={two ? spread(value.x, 2, v.pick(212, 176), i) : value.x}
          y={value.y}
          w={two ? v.pick(192, 160) : v.pick(400, 320)}
          h={value.h}
          tone="active"
          label={f.value}
          sub={f.name[locale]}
          size={v.pick(48, 28)}
          lift
          from={tray}
          after={1}
        />
      ))}
    </>
  );
}

function Lengths({ s, v, ko }: { s: LengthState; v: StageView; ko: boolean }) {
  const gap = v.pick(8, 4);
  /** 헤더와 TCP 사이. 안쪽 테두리가 지나갈 자리다 */
  const part = v.pick(32, 14);
  const word = v.pick(62, 26);
  const widths = { tcp: v.pick(214, 92), data: v.pick(122, 58) };
  const header = s.ihl * (word + gap) - gap;
  const whole = header + part + widths.tcp + gap + widths.data;
  const left = v.cx - whole / 2 - v.pick(5, 3);
  const y = v.pick(288, 244);
  const h = v.pick(104, 72);
  const depth = v.pick(13, 8);
  const pad = v.pick(14, 6);
  const start = left + header + part;
  const headerOn = s.show !== "none" && s.show !== "total";
  const totalOn = s.show === "total" || s.show === "both";
  const bytes = (n: number) => (ko ? `${n}바이트` : `${n} bytes`);
  return (
    <>
      <Zone
        key="total"
        x={left + whole / 2 + v.pick(5, 3)}
        y={y - v.pick(22, 16)}
        w={whole + pad * 3.4}
        h={v.pick(350, 270)}
        tone="teal"
        on={totalOn}
      />
      <Say
        key="total-name"
        x={v.cx}
        y={y - v.pick(170, 130)}
        text={ko ? `전체 길이 = ${bytes(s.total)}` : `Total Length = ${bytes(s.total)}`}
        size={v.pick(28, 18)}
        tone={totalOn ? "teal" : "idle"}
      />
      <Zone
        key="header"
        x={left + header / 2 + v.pick(4, 2)}
        y={y - v.pick(22, 16)}
        w={header + pad * 1.7}
        h={h + v.pick(88, 64)}
        tone="focus"
        on={headerOn}
      />
      <Say
        key="header-name"
        x={left + header / 2 + v.pick(4, 2)}
        y={y - h / 2 - v.pick(38, 27)}
        text={`IHL ${s.ihl} x 4 = ${s.ihl * 4}`}
        size={v.pick(26, 16)}
        tone={headerOn ? "focus" : "idle"}
      />
      {Array.from({ length: s.ihl }, (_, i) => {
        const option = i === 5;
        return (
          <Block
            key={`word${i}`}
            x={left + i * (word + gap) + word / 2}
            y={y}
            w={word}
            h={h}
            depth={depth}
            label="4"
            size={v.pick(26, 16)}
            tone={option ? "violet" : headerOn ? "focus" : s.show === "total" ? "teal" : "active"}
            lift={option && s.show === "option"}
            from={option ? { x: start - v.pick(30, 14), y: y - v.pick(190, 150) } : undefined}
          />
        );
      })}
      <Block
        key="tcp"
        x={start + widths.tcp / 2}
        y={y}
        w={widths.tcp}
        h={h}
        depth={depth}
        mono={false}
        label={v.pick(ko ? "TCP 헤더 20" : "TCP header 20", "TCP 20")}
        size={v.pick(22, 15)}
        tone={totalOn ? "teal" : "idle"}
      />
      <Block
        key="data"
        x={start + widths.tcp + gap + widths.data / 2}
        y={y}
        w={widths.data}
        h={h}
        depth={depth}
        label={v.pick("HELLO 5", ko ? "글자 5" : "data 5")}
        mono={false}
        size={v.pick(22, 14)}
        tone={totalOn ? "teal" : "idle"}
      />
      {s.show === "start" || s.show === "option" || s.show === "both" ? (
        <Pointer
          key="start"
          x={start + v.pick(14, 8)}
          y={y + h / 2 + v.pick(12, 7)}
          label={ko ? `${s.ihl * 4}바이트 뒤가 TCP` : `TCP after ${s.ihl * 4} bytes`}
          mono={!ko}
          size={v.pick(22, 14)}
          after={1}
        />
      ) : null}
    </>
  );
}

export function Ipv4HeaderScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "IPv4 헤더 20바이트 읽기" : "Reading the 20 bytes of an IPv4 header"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "wall" ? Wall({ s, v, locale }) : Lengths({ s, v, ko }))}
    </ScenePlayer>
  );
}
