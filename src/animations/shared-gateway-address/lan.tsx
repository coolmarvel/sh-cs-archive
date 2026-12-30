// PC 와 스위치와 라우터 둘. 게이트웨이의 두 장면이 함께 쓴다.
import {
  Block,
  Cross,
  Device,
  Gauge,
  Wire,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import type { Router } from "./frames";

export interface LanProps {
  v: StageView;
  ko: boolean;
  /** 라우터 이름 아래에 적는 것 */
  notes: Record<Router, string>;
  active: readonly Router[];
  down?: Router | null;
  /** 끊긴 선: 라우터의 바깥쪽, 두 스위치 사이 */
  cut?: "uplink" | "between" | null;
  /** 스위치가 둘인가. R1 은 다른 스위치에 붙는다 */
  split?: boolean;
  /** PC 의 패킷과 돌아오는 답 */
  packet?: { by: Router; end: "out" | "lost" } | null;
  reply?: { by: Router } | null;
  /** 라우터끼리의 말 */
  word?: { from: Router; text: string; tone: Tone; blocked?: boolean } | null;
  /** 알림을 못 들은 시간 */
  wait?: { who: Router; text: string; value: number } | null;
}

export function lanSpots(v: StageView, split = false) {
  const top = v.pick(92, 52);
  const low = v.pick(292, 192);
  const mid = (top + low) / 2;
  return {
    pc: { x: v.pick(88, 36), y: split ? low : mid },
    sw: { x: v.pick(292, 134), y: split ? low : mid },
    far: { x: v.pick(292, 134), y: top },
    R1: { x: v.pick(550, 248), y: top },
    R2: { x: v.pick(550, 248), y: low },
    net: { x: v.pick(850, 358), y: mid },
  };
}

export function Lan({
  v,
  ko,
  notes,
  active,
  down = null,
  cut = null,
  split = false,
  packet = null,
  reply = null,
  word = null,
  wait = null,
}: LanProps) {
  const at = lanSpots(v, split);
  const size = v.pick(82, 44);
  const text = v.pick(17, 12.5);
  const foot = (p: Point, extra = 0): Point => ({ x: p.x, y: p.y + v.pick(76, 43) + extra });
  const routers = ["R1", "R2"] as const;
  // 스위치에서 라우터로, 라우터에서 바깥으로 가는 선이 지나는 자리들
  const inner: Record<Router, Point[]> = split
    ? { R1: [at.far, at.R1], R2: [at.sw, at.R2] }
    : {
        R1: [at.sw, { x: at.sw.x, y: at.R1.y }, at.R1],
        R2: [foot(at.sw), { x: at.sw.x, y: at.R2.y }, at.R2],
      };
  const outer: Record<Router, Point[]> = {
    R1: [at.R1, { x: at.net.x, y: at.R1.y }, at.net],
    R2: [at.R2, { x: at.net.x, y: at.R2.y }, foot(at.net)],
  };
  const chip = { w: v.pick(78, 44), h: v.pick(38, 25), size: v.pick(17, 12) };
  const spot = {
    in: (r: Router): Point => ({ x: (at.sw.x + at[r].x) / 2 + v.pick(4, 2), y: at[r].y }),
    out: (r: Router): Point => ({ x: (at[r].x + at.net.x) / 2, y: at[r].y }),
  };
  const talk = v.pick(132, 66);
  const other = (r: Router): Router => (r === "R1" ? "R2" : "R1");
  /** 스위치를 지나 라우터로 가는 길 */
  const toRouter = (r: Router): Point[] =>
    split && r === "R1"
      ? [at.sw, at.far, spot.in(r)]
      : [at.sw, ...inner[r].slice(1, -1), spot.in(r)];
  const wordWay = word
    ? [
        ...[...toRouter(word.from)].reverse().slice(1),
        ...toRouter(other(word.from)).slice(split ? 0 : 1),
      ]
    : [];
  const uplink = cut === "uplink";
  return (
    <>
      <Wire key="pc-sw" from={at.pc} to={at.sw} tone="focus" active={Boolean(packet)} />
      {split ? (
        <Wire
          key="sw-sw"
          from={at.far.y < at.sw.y ? foot(at.far) : at.far}
          to={at.sw}
          tone={
            cut === "between" ? "danger" : packet?.by === "R1" ? "focus" : (word?.tone ?? "violet")
          }
          broken={cut === "between"}
          active={cut !== "between" && (Boolean(word) || packet?.by === "R1")}
        />
      ) : null}
      {routers.map((r) => (
        <Wire
          key={`in-${r}`}
          from={inner[r][0]}
          bend={inner[r].slice(1, -1)}
          to={inner[r][inner[r].length - 1]}
          tone={packet?.by === r ? "focus" : (word?.tone ?? "violet")}
          active={packet?.by === r || (Boolean(word) && !word?.blocked)}
        />
      ))}
      {routers.map((r) => {
        const broken = uplink && r === "R1";
        const goes = packet?.by === r && packet.end === "out";
        const line = reply?.by === r ? [...outer[r]].reverse() : outer[r];
        return (
          <Wire
            key={`out-${r}`}
            from={line[0]}
            bend={line.slice(1, -1)}
            to={line[line.length - 1]}
            tone={broken ? "danger" : reply?.by === r ? "teal" : "focus"}
            broken={broken}
            active={!broken && (goes || reply?.by === r)}
            arrow={!broken && (goes || reply?.by === r)}
          />
        );
      })}
      <Device key="pc" kind="pc" {...at.pc} size={size} label="PC" labelSize={text} tone="idle" />
      <Device
        key="sw"
        kind="switch"
        {...at.sw}
        size={size}
        label={ko ? "스위치" : "switch"}
        labelSize={text}
        tone="idle"
      />
      {split ? (
        <Device
          key="far"
          kind="switch"
          {...at.far}
          size={size}
          label={ko ? "스위치" : "switch"}
          labelSize={text}
          tone="idle"
        />
      ) : null}
      {routers.map((r) => (
        <Device
          key={r}
          kind="router"
          {...at[r]}
          size={size}
          label={r}
          labelSize={v.pick(19, 14.5)}
          sub={notes[r]}
          mono={false}
          tone={down === r ? "idle" : active.includes(r) ? "done" : "idle"}
          lift={active.includes(r)}
          dim={down === r}
        />
      ))}
      <Device
        key="net"
        kind="cloud"
        {...at.net}
        size={size}
        label={ko ? "바깥" : "outside"}
        labelSize={text}
        tone="idle"
      />
      {down ? (
        <Cross
          key="down"
          x={at[down].x + size * 0.46}
          y={at[down].y - size * 0.4}
          r={v.pick(14, 9)}
        />
      ) : null}
      {uplink ? <Cross key="cut-up" {...spot.out("R1")} r={v.pick(15, 9)} /> : null}
      {cut === "between" ? (
        <Cross
          key="cut-mid"
          x={at.sw.x}
          y={(at.far.y + v.pick(72, 42) + at.sw.y - size * 0.3) / 2}
          r={v.pick(15, 9)}
        />
      ) : null}
      {word ? (
        <Block
          key={`word-${word.from}-${word.text}-${word.blocked ? "stop" : "go"}`}
          {...(word.blocked ? spot.in(word.from) : spot.in(other(word.from)))}
          w={talk}
          h={chip.h}
          size={chip.size}
          mono={false}
          label={word.text}
          tone={word.tone}
          from={at[word.from]}
          via={word.blocked ? [spot.in(word.from)] : [spot.in(word.from), ...wordWay]}
        />
      ) : null}
      {packet ? (
        <Block
          key={`packet-${packet.by}-${packet.end}`}
          {...(packet.end === "out" ? spot.out(packet.by) : spot.in(packet.by))}
          {...chip}
          mono={false}
          label={ko ? "패킷" : "packet"}
          tone={packet.end === "out" ? "focus" : "danger"}
          from={at.pc}
          via={
            packet.end === "out"
              ? [...toRouter(packet.by), at[packet.by], spot.out(packet.by)]
              : toRouter(packet.by)
          }
        />
      ) : null}
      {reply ? (
        <Block
          key={`reply-${reply.by}`}
          {...spot.in(reply.by)}
          {...chip}
          mono={false}
          label={ko ? "답" : "reply"}
          tone="danger"
          from={at.net}
          via={[{ x: at.net.x, y: at[reply.by].y }, at[reply.by], spot.in(reply.by)]}
        />
      ) : null}
      {wait ? (
        <Gauge
          key="wait"
          x={at.R1.x}
          y={(at.R1.y + at.R2.y) / 2 + v.pick(26, 24)}
          w={v.pick(250, 150)}
          h={v.pick(18, 12)}
          value={wait.value}
          tone={wait.value >= 1 ? "danger" : "focus"}
          size={v.pick(16, 12)}
          label={wait.text}
        />
      ) : null}
    </>
  );
}
