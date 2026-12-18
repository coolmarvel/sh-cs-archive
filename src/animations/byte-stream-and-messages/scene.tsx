"use client";

// 바이트 흐름과 메시지 (NET-003): 보내기, 길, 읽기 세 자리를 글자가 지나간다. 넓은 화면은 왼쪽에서 오른쪽,
// 좁은 화면은 위에서 아래. TCP 는 관 안에서 글자가 맞붙고, UDP 는 봉투가 통째로 움직인다.
import {
  Block,
  Gauge,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  type Point,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  TAGGED,
  WORD,
  WRITES,
  describe,
  scenarios,
  type CompareState,
  type FramedState,
} from "./frames";

/** 칸 묶음들을 gap 만큼 띄워 가운데에 놓을 때 i 번째 칸의 x */
function cellX(cx: number, groups: readonly number[], cell: number, gap: number, i: number) {
  const total = groups.reduce((a, b) => a + b, 0) * cell + (groups.length - 1) * gap;
  let before = 0;
  let g = 0;
  while (i >= before + groups[g]) before += groups[g++];
  return cx - total / 2 + (i + 0.5) * cell + g * gap;
}

/** 묶음 하나의 가운데 x */
function groupX(cx: number, groups: readonly number[], cell: number, gap: number, g: number) {
  const first = groups.slice(0, g).reduce((a, b) => a + b, 0);
  const last = first + groups[g] - 1;
  return (cellX(cx, groups, cell, gap, first) + cellX(cx, groups, cell, gap, last)) / 2;
}

const CUT = WRITES.map((w) => w.length);

function Compare({ s, v, ko }: { s: CompareState; v: StageView; ko: boolean }) {
  const cell = v.pick(44, 33);
  const gap = v.pick(16, 12);
  const h = v.pick(72, 50);
  const size = v.pick(28, 21);
  const row = { tcp: v.pick(186, 104), udp: v.pick(392, 296) };
  const spot = (which: "tcp" | "udp", stage: 0 | 1 | 2): Point =>
    v.pick(
      { x: [168, 480, 790][stage], y: row[which] },
      { x: row[which], y: [108, 226, 346][stage] },
    );
  const names = ko ? ["보내기", "가는 길", "읽기"] : ["Write", "On the way", "Read"];
  const nth = (i: number) => (ko ? `${i + 1}번째` : ["1st", "2nd"][i]);
  const reads = s.tcp.map((r) => r.length);
  const pipe = spot("tcp", 1);
  const road = spot("udp", 1);
  const written = CUT.slice(0, s.writes).reduce((a, b) => a + b, 0);
  return (
    <>
      {names.map((name, i) => (
        <Say
          key={`name-${i}`}
          x={v.pick(spot("tcp", i as 0 | 1 | 2).x, 200)}
          y={v.pick(76, spot("tcp", i as 0 | 1 | 2).y - 50)}
          text={name}
          size={v.pick(20, 14)}
          dim
        />
      ))}
      <Say
        key="tcp"
        x={pipe.x}
        y={v.pick(row.tcp - 66, 34)}
        text="TCP"
        size={v.pick(24, 22)}
        tone="active"
      />
      <Say
        key="udp"
        x={road.x}
        y={v.pick(row.udp - 66, 34)}
        text="UDP"
        size={v.pick(24, 22)}
        tone="violet"
      />
      <Gauge key="pipe" x={pipe.x} y={pipe.y} w={v.pick(272, 180)} h={v.pick(90, 62)} value={0} />
      <Wire
        key="road"
        from={{ x: road.x - v.pick(136, 90), y: road.y + h / 2 + v.pick(12, 9) }}
        to={{ x: road.x + v.pick(136, 90), y: road.y + h / 2 + v.pick(12, 9) }}
        tone="violet"
        active={s.writes > s.udp.length}
      />
      {[...WORD].map((ch, i) => {
        const done = s.tcp.length > 0;
        const at = done ? spot("tcp", 2) : i < written ? pipe : spot("tcp", 0);
        const x = done
          ? cellX(at.x, reads, cell, gap, i)
          : i < written
            ? cellX(at.x, [WORD.length], cell, 0, i)
            : cellX(at.x, CUT, cell, gap, i);
        return (
          <Block
            key={`tcp-${i}`}
            x={x}
            y={at.y}
            w={cell - 2}
            h={h}
            depth={v.pick(10, 7)}
            tone={done ? "done" : "active"}
            label={ch}
            size={size}
            lift={s.done}
          />
        );
      })}
      {WRITES.map((m, i) => {
        const done = i < s.udp.length;
        const at = spot("udp", done ? 2 : i < s.writes ? 1 : 0);
        return (
          <Block
            key={`udp-${i}`}
            x={groupX(at.x, CUT, cell, gap, i)}
            y={at.y}
            w={m.length * cell - 2}
            h={h}
            depth={v.pick(10, 7)}
            tone={done ? "done" : "violet"}
            label={m}
            size={size}
            lift={s.done}
          />
        );
      })}
      {reads.map((_, i) => (
        <Pill
          key={`read-${reads.length}-${i}`}
          x={groupX(spot("tcp", 2).x, reads, cell, gap, i)}
          y={spot("tcp", 2).y + v.pick(64, 48)}
          text={nth(i)}
          tone="done"
          size={v.pick(17, 13)}
          after={1}
        />
      ))}
      {s.udp.map((_, i) => (
        <Pill
          key={`receive-${i}`}
          x={groupX(spot("udp", 2).x, CUT, cell, gap, i)}
          y={spot("udp", 2).y + v.pick(64, 48)}
          text={nth(i)}
          tone="done"
          size={v.pick(17, 13)}
          after={1}
        />
      ))}
    </>
  );
}

function Framed({ s, v, ko }: { s: FramedState; v: StageView; ko: boolean }) {
  const cell = v.pick(84, 49);
  const gap = v.pick(40, 18);
  const h = v.pick(74, 52);
  const y = v.pick([118, 274, 430], [92, 224, 356]);
  const sizes = WRITES.map((w) => w.length + 1);
  const all = sizes.reduce((a, b) => a + b, 0);
  const names = ko
    ? ["보내는 앱", "TCP 흐름", "받는 앱"]
    : ["Sending app", "TCP stream", "Receiving app"];
  const current = s.taken < all ? TAGGED[s.taken] : null;
  return (
    <>
      {names.map((name, i) => (
        <Say
          key={`name-${i}`}
          x={v.cx}
          y={y[i] - h / 2 - v.pick(28, 24)}
          text={name}
          size={v.pick(19, 14)}
          dim
        />
      ))}
      <Gauge key="pipe" x={v.cx} y={y[1]} w={v.pick(640, 372)} h={v.pick(92, 66)} value={0} />
      {TAGGED.map((c, i) => {
        const taken = i < s.taken;
        // 길이를 읽고 나면 글자가 들어올 빈자리가 열린다
        const wanted =
          !taken && s.taken > 0 && current?.message === c.message && !c.length && !current.length;
        return wanted ? (
          <Block
            key={`want-${i}`}
            x={cellX(v.cx, sizes, cell, gap, i)}
            y={y[2]}
            w={cell - 6}
            h={h}
            tone="ghost"
            label="?"
            size={v.pick(26, 19)}
            after={1}
          />
        ) : null;
      })}
      {TAGGED.map((c, i) => {
        if (c.length && s.stage === "plain") return null;
        const taken = i < s.taken;
        const inPipe = s.stage === "pipe" && !taken;
        const at: Point = inPipe
          ? { x: cellX(v.cx, [all], cell, 0, i), y: y[1] }
          : { x: cellX(v.cx, sizes, cell, gap, i), y: taken ? y[2] : y[0] };
        return (
          <Block
            key={`cell-${i}`}
            x={at.x}
            y={at.y}
            w={cell - 4}
            h={h}
            depth={v.pick(12, 8)}
            tone={c.length ? "focus" : taken ? "done" : "active"}
            label={c.text}
            size={v.pick(32, 22)}
            lift={c.length && i === s.taken - 1}
            from={c.length ? { x: at.x, y: at.y - v.pick(50, 34) } : undefined}
          />
        );
      })}
    </>
  );
}

export function ByteStreamAndMessagesScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "TCP 는 이어진 바이트, UDP 는 낱개 봉투"
          : "TCP: a line of bytes. UDP: separate envelopes"
      }
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) =>
        s.kind === "compare" ? <Compare s={s} v={v} ko={ko} /> : <Framed s={s} v={v} ko={ko} />
      }
    </ScenePlayer>
  );
}
