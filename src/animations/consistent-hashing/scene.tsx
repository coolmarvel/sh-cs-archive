"use client";

// 서버가 빠져도 자리를 지키는 셈 (NET-023): 색은 지금 맡은 서버다. 파랑 s1, 보라 s2, 청록 s3, 주황 s4. 흰 테는 방금 옮긴 그림과 따라가 보는 그림, 어두운 상자는 고리 위의 서버다.
import {
  Block,
  Board,
  Device,
  Pill,
  Wire,
  Zone,
  scene,
  spread,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  ITEMS,
  RING,
  SERVERS,
  countOf,
  describe,
  marksOf,
  onRing,
  scenarios,
  type HashState,
  type ServerId,
} from "./frames";

const TONE: Record<ServerId, Tone> = { s1: "active", s2: "violet", s3: "teal", s4: "focus" };

const note = (s: HashState, ko: boolean): { text: string; tone: Tone } | null => {
  const n = s.moved.length;
  if (s.fetch)
    return {
      text: ko ? `다시 가져올 그림 ${n}장` : `${n} pictures to fetch again`,
      tone: "danger",
    };
  if (n) return { text: ko ? `옮긴 그림 ${n}장` : `${n} pictures moved`, tone: "idle" };
  return null;
};

function Boxes({ s, v, ko }: { s: HashState; v: StageView; ko: boolean }) {
  const chip = { w: v.pick(74, 40), h: v.pick(54, 38), size: v.pick(22, 15) };
  const near = v.pick(10, 7);
  const room = { w: chip.w * 2 + near + v.pick(36, 26), h: chip.h * 2 + near + v.pick(136, 94) };
  const gap = v.pick(18, 14);
  const at = (i: number) =>
    v.narrow
      ? {
          x: spread(v.cx, 2, room.w + gap, i % 2),
          y: v.cy - 24 + (Math.floor(i / 2) - 0.5) * (room.h + gap),
        }
      : { x: spread(v.cx, 4, room.w + gap, i), y: v.cy - 26 };
  const most = v.narrow ? v.cy - 24 + room.h + gap / 2 : v.cy - 26 + room.h / 2;
  const seen: Partial<Record<ServerId, number>> = {};
  const said = note(s, ko);
  return (
    <>
      {SERVERS.map((id, i) => {
        const on = s.servers.includes(id);
        return (
          <Zone
            key={`room-${id}`}
            {...at(i)}
            {...room}
            label={
              on
                ? ko
                  ? `나머지 ${s.servers.indexOf(id)}`
                  : `remainder ${s.servers.indexOf(id)}`
                : ko
                  ? "빠짐"
                  : "gone"
            }
            size={v.pick(17, 13)}
            tone={on ? undefined : "ghost"}
          />
        );
      })}
      {SERVERS.map((id, i) =>
        s.servers.includes(id) ? (
          <Device
            key={`server-${id}`}
            kind="server"
            x={at(i).x}
            y={at(i).y + room.h / 2 - v.pick(66, 43)}
            size={v.pick(48, 32)}
            label={id}
            labelSize={v.pick(17, 13)}
            tone={TONE[id]}
          />
        ) : null,
      )}
      {ITEMS.map((value) => {
        const id = s.owner[value];
        const n = seen[id] ?? 0;
        seen[id] = n + 1;
        const home = at(SERVERS.indexOf(id));
        const lost = s.fetch && s.moved.includes(value);
        return (
          <Block
            key={`item-${value}`}
            x={home.x + ((n % 2) - 0.5) * (chip.w + near)}
            y={
              home.y -
              room.h / 2 +
              v.pick(38, 28) +
              chip.h / 2 +
              Math.floor(n / 2) * (chip.h + near)
            }
            {...chip}
            label={String(value)}
            tone={lost ? "danger" : TONE[id]}
            lift={s.follow === value || (!s.fetch && s.moved.includes(value))}
          />
        );
      })}
      <Pill
        key="note"
        x={v.cx}
        y={most + v.pick(44, 32)}
        size={v.pick(18, 13)}
        text={
          said?.text ??
          (ko
            ? `셈한 값을 ${s.servers.length}로 나눈 나머지`
            : `the value's remainder by ${s.servers.length}`)
        }
        tone={said?.tone ?? "idle"}
      />
    </>
  );
}

/** 타원 위의 고른 자리: 위에서 시작해 시계 방향으로, 테를 따라 잰 사이가 모두 같다 */
function seatsOn(rx: number, ry: number): readonly Point[] {
  const fine = 1440;
  const spot = (i: number): Point => {
    const a = (i / fine) * 2 * Math.PI - Math.PI / 2;
    return { x: rx * Math.cos(a), y: ry * Math.sin(a) };
  };
  const walked = [0];
  for (let i = 1; i <= fine; i++) {
    const [a, b] = [spot(i - 1), spot(i)];
    walked.push(walked[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  return Array.from({ length: RING }, (_, k) =>
    spot(walked.findIndex((d) => d >= (walked[fine] * k) / RING - 1e-6)),
  );
}

function Ring({ s, v, ko }: { s: HashState; v: StageView; ko: boolean }) {
  const cell = { w: v.pick(56, 31), h: v.pick(38, 27) };
  const spots = seatsOn(v.pick(396, 168), v.pick(204, 198));
  const at = (k: number) => ({ x: v.cx + spots[k].x, y: v.cy + spots[k].y });
  const marks = marksOf(s.servers, s.each);
  const goal = s.follow === null ? null : onRing(s.follow, marks);
  const reach = goal === null ? -1 : stepsTo(s.follow!, marks);
  const said = note(s, ko);
  const size = v.pick(19, 13.5);
  // 따라가 보는 그림이 지나는 길. 고리의 안쪽을 따라 돈다
  const lane = (k: number): Point => {
    const p = spots[k % RING];
    return { x: v.cx + p.x * v.pick(0.86, 0.82), y: v.cy + p.y * v.pick(0.8, 0.86) };
  };
  return (
    <>
      {s.follow === null ? null : (
        <Wire
          key="walk"
          from={lane(s.follow)}
          bend={Array.from({ length: reach - 1 }, (_, k) => lane(s.follow! + k + 1))}
          to={lane(s.follow + reach)}
          tone={TONE[goal!]}
          active
          arrow
          free
        />
      )}
      {Array.from({ length: RING }, (_, k) => {
        const id = marks.get(k);
        const item = ITEMS.includes(k);
        if (id)
          return (
            <Block
              key={`seat-${id}-${k}`}
              {...at(k)}
              w={cell.w + v.pick(12, 5)}
              h={cell.h + v.pick(14, 8)}
              size={v.pick(20, 14)}
              label={id}
              sub={String(k)}
              tone="dark"
              lift={goal === id}
            />
          );
        const owner = s.owner[k];
        return (
          <Block
            key={`cell-${k}`}
            {...at(k)}
            {...cell}
            size={v.pick(18, 13)}
            label={String(k)}
            tone={
              item && (s.placed || k === s.follow)
                ? TONE[k === s.follow ? goal! : owner]
                : item
                  ? "idle"
                  : "ghost"
            }
            lift={k === s.follow || s.moved.includes(k)}
            dim={!item}
          />
        );
      })}
      <Board
        key="shares"
        x={v.cx}
        y={v.cy - v.pick(20, 18)}
        size={size}
        slots={4}
        cols={[
          { label: ko ? "서버" : "server", w: v.pick(110, 74) },
          { label: ko ? "맡은 그림" : "pictures", w: v.pick(150, 94) },
        ]}
        rows={s.servers.map((id) => ({
          key: id,
          cells: [id, s.placed ? String(countOf(s.owner, id)) : "-"],
          tone: TONE[id],
        }))}
      />
      <Pill
        key="note"
        x={v.cx}
        y={v.cy + v.pick(118, 96)}
        size={v.pick(17, 13)}
        text={
          said?.text ??
          (s.servers.length
            ? ko
              ? `서버마다 자리 ${s.each}개`
              : `${s.each} seat${s.each > 1 ? "s" : ""} each`
            : ko
              ? `그림 ${ITEMS.length}장`
              : `${ITEMS.length} pictures`)
        }
        tone={s.done ? "done" : (said?.tone ?? "idle")}
      />
    </>
  );
}

/** 그림에서 처음 만나는 서버까지 몇 칸인가 */
const stepsTo = (value: number, marks: ReturnType<typeof marksOf>) => {
  let k = 0;
  while (!marks.has((value + k) % RING)) k++;
  return k;
};

export default scene(
  { ko: "서버가 빠져도 자리를 지키는 셈", en: "A sum that keeps its places" },
  { scenarios, describe },
  (s, v, ko) => (s.view === "boxes" ? <Boxes s={s} v={v} ko={ko} /> : <Ring s={s} v={v} ko={ko} />),
);
