"use client";

// TCP 헤더 (NET-003): 왼쪽은 4바이트 줄을 쌓은 벽, 오른쪽은 지금 칸이 하는 일을 보여 주는 작은 그림.
// UDP 에서 온 칸은 같은 key 라 새 자리로 미끄러져 가고, 길이 칸만 사라진다.
import {
  Block,
  Gauge,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type Point,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { TCP, describe, isShared, scenarios, size, type FieldId } from "./frames";

/** 지금 칸이 하는 일 한 장면. 가운데는 at */
function job(id: FieldId | null, at: Point, v: StageView) {
  const big = v.pick(30, 20);
  const cell = v.pick(58, 38);
  const row = (n: number, i: number) => spread(at.x, n, v.pick(n > 3 ? 62 : 72, 46), i);
  switch (id) {
    case "seq":
      return [1, 2, 3].map((n, i) => (
        <Block
          key={`seq-${n}`}
          x={row(3, i)}
          y={at.y}
          w={cell}
          h={cell}
          tone="focus"
          label={String(n)}
          size={big}
          from={{ x: row(3, 2 - i), y: at.y - v.pick(60, 30) }}
          after={i * 0.4}
        />
      ));
    case "ack":
      return [1, 2, 3, 4].map((n, i) => (
        <Block
          key={`ack-${n}`}
          x={row(4, i)}
          y={at.y}
          w={v.pick(50, 38)}
          h={cell}
          tone={n < 4 ? "done" : "ghost"}
          label={String(n)}
          size={big}
          after={n < 4 ? 0 : 1}
        />
      ));
    case "flags":
      return ["SYN", "ACK", "FIN"].map((name, i) => (
        <Pill
          key={name}
          x={v.pick(at.x, spread(at.x, 3, 74, i))}
          y={v.pick(spread(at.y, 3, 50, i), at.y)}
          text={name}
          tone="focus"
          size={v.pick(24, 16)}
          after={i * 0.5}
          mono
        />
      ));
    case "window":
      return (
        <Gauge
          key="window"
          x={at.x}
          y={at.y + v.pick(8, 4)}
          w={v.pick(240, 220)}
          h={v.pick(46, 28)}
          value={0.6}
          tone="focus"
        />
      );
    case "offset":
      return [0, 1, 2, 3, 4].map((i) => (
        <Block
          key={`row-${i}`}
          x={v.pick(at.x, spread(at.x, 5, 50, i))}
          y={v.pick(spread(at.y, 5, 32, i), at.y)}
          w={v.pick(200, 42)}
          h={v.pick(22, 26)}
          depth={v.pick(9, 6)}
          tone="focus"
          label="4"
          size={v.pick(17, 15)}
          after={i * 0.25}
        />
      ));
    case "urgent":
      return [0, 1, 2, 3].map((i) => (
        <Block
          key={`urgent-${i}`}
          x={row(4, i)}
          y={at.y}
          w={v.pick(50, 38)}
          h={cell}
          tone={i < 2 ? "danger" : "idle"}
          lift={i < 2}
        />
      ));
    default:
      return null;
  }
}

export function TcpHeaderScene() {
  const ko = useLocale() === "ko";
  const NAME: Record<FieldId, string> = {
    src: ko ? "출발 포트" : "Source port",
    dst: ko ? "도착 포트" : "Dest. port",
    length: ko ? "길이" : "Length",
    checksum: ko ? "체크섬" : "Checksum",
    seq: ko ? "순서 번호" : "Sequence number",
    ack: ko ? "확인 번호" : "Acknowledgment number",
    offset: ko ? "헤더 길이" : "Data offset",
    flags: ko ? "깃발" : "Flags",
    window: ko ? "창(Window)" : "Window",
    urgent: ko ? "긴급 포인터" : "Urgent pointer",
  };
  const JOB: Partial<Record<FieldId, string>> = {
    seq: ko ? "차례 맞추기" : "keeps the order",
    ack: ko ? "4번부터 주세요" : "4 next, please",
    flags: ko ? "열기, 확인, 닫기" : "open, confirm, close",
    window: ko ? "더 받을 수 있는 양" : "room left to receive",
    offset: ko ? "5 x 4 = 20바이트" : "5 x 4 = 20 bytes",
    urgent: ko ? "급한 것은 여기까지" : "urgent up to here",
  };
  return (
    <ScenePlayer
      title={ko ? "TCP 헤더: 8바이트에서 20바이트로" : "The TCP header: from 8 bytes to 20"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const unit = v.pick(134, 88);
        const pitch = v.pick(84, 54);
        const wall = v.pick({ x: 48, y: 106 }, { x: 22, y: 52 });
        const at = v.pick({ x: 772, y: 262 }, { x: 200, y: 372 });
        const total = size(s.cells);
        const hero = s.cells.find((c) => c.id === s.hero);
        const centre = (c: { row: number; col: number; bytes: number }): Point => ({
          x: wall.x + (c.col + c.bytes / 2) * unit,
          y: wall.y + c.row * pitch,
        });
        return (
          <>
            <Zone
              key="job"
              x={at.x}
              y={at.y + v.pick(6, 2)}
              w={v.pick(292, 356)}
              h={v.pick(268, 112)}
              tone="focus"
              on={hero !== undefined}
            />
            {hero && !v.narrow ? (
              <Wire
                key={`to-${hero.id}`}
                from={{ x: wall.x + 4 * unit + 4, y: centre(hero).y }}
                to={{ x: at.x - 146, y: Math.min(386, Math.max(142, centre(hero).y)) }}
                tone="focus"
                active
                after={1}
              />
            ) : null}
            {/* 아직 비어 있는 TCP 의 자리 */}
            {s.hero || total === 6
              ? TCP.filter((c) => !s.cells.some((d) => d.id === c.id)).map((c) => (
                  <Block
                    key={`empty-${c.id}`}
                    x={centre(c).x}
                    y={centre(c).y}
                    w={c.bytes * unit - v.pick(10, 8)}
                    h={v.pick(62, 37)}
                    tone="ghost"
                  />
                ))
              : null}
            {s.cells.map((c) => {
              const to = centre(c);
              const on = s.hero === c.id;
              return (
                <Block
                  key={c.id}
                  x={to.x}
                  y={to.y}
                  w={c.bytes * unit - 4}
                  h={v.pick(72, 45)}
                  depth={v.pick(12, 7)}
                  tone={on ? "focus" : isShared(c.id) ? "active" : s.compare ? "violet" : "dark"}
                  lift={on || (s.compare && !isShared(c.id))}
                  label={NAME[c.id]}
                  sub={ko ? `${c.bytes}바이트` : c.bytes === 1 ? "1 byte" : `${c.bytes} bytes`}
                  mono={false}
                  size={v.pick(23, 15)}
                  from={isShared(c.id) ? undefined : { x: at.x, y: to.y }}
                />
              );
            })}
            {job(s.hero, { x: at.x, y: at.y - v.pick(14, 16) }, v)}
            {s.hero ? (
              <Say
                key="job-name"
                x={at.x}
                y={at.y + v.pick(104, 36)}
                text={JOB[s.hero] ?? ""}
                size={v.pick(22, 15)}
                tone="focus"
              />
            ) : (
              <>
                <Say
                  key="total"
                  x={at.x}
                  y={at.y - v.pick(16, 10)}
                  text={String(total)}
                  size={v.pick(92, 48)}
                  tone={s.compare ? "violet" : "active"}
                />
                <Say
                  key="unit"
                  x={at.x}
                  y={at.y + v.pick(70, 34)}
                  text={ko ? "바이트" : "bytes"}
                  size={v.pick(24, 16)}
                  dim
                />
              </>
            )}
          </>
        );
      }}
    </ScenePlayer>
  );
}
