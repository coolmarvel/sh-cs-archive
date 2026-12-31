// 장비가 쓰러지면 (NET-022): 주소는 예비가 이어받지만 표는 그렇지 않다. 표를 미리 베끼거나, 표가 없어도 같은 답이 나오게 고른다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { keyOf, roadFor } from "../equal-cost-paths/key";
import { SERVERS, type ServerId } from "../one-address-many-servers/frames";

export type BoxId = "lb1" | "lb2";
export const BOXES: readonly BoxId[] = ["lb1", "lb2"];
export interface Row {
  port: number;
  server: ServerId;
}
/** 연결 셋. 셋째 시나리오에서는 라우터가 앞의 둘을 lb1 에게, 셋째를 lb2 에게 준다 */
export const PORTS = [40001, 40006, 40003] as const;

export interface FallState {
  /** 하나는 쉬는 예비인가, 둘이 함께 일하나 */
  both: boolean;
  down: boolean;
  /** 장비마다 적은 줄 */
  tables: Record<BoxId, readonly Row[]>;
  /** 이번에 지나가는 조각들. to 가 null 이면 장비나 서버가 거절한다 */
  moving: readonly { port: number; box: BoxId; to: ServerId | null }[];
  /** 표를 서로 베끼나 */
  copies: boolean;
  /** 셈으로 고르나. 표의 칸 이름이 달라진다 */
  sums: boolean;
  /** 아직 베끼지 못한 연결 */
  fresh: number | null;
  done: boolean;
}

/** 라우터가 연결을 나누는 셈. 앞 레슨의 구간 나누기다 */
export const boxFor = (port: number, boxes: readonly BoxId[]): BoxId =>
  roadFor(keyOf("router", "198.51.100.7", port), boxes);
/** 장비가 서버를 고르는 셈. 어느 장비가 해도 같다 */
export const serverFor = (port: number): ServerId =>
  SERVERS[keyOf("198.51.100.7", port, "203.0.113.10", 80) % SERVERS.length];

/** 처음 보는 연결을 차례대로 적는다 */
export const inTurn = (ports: readonly number[]): Row[] =>
  ports.map((port, i) => ({ port, server: SERVERS[i % SERVERS.length] }));

/** 열린 연결의 조각이 왔을 때. 표에 있으면 그 서버로, 없으면 거절 */
export const lookUp = (rows: readonly Row[], port: number): ServerId | null =>
  rows.find((r) => r.port === port)?.server ?? null;

export function describe(s: FallState): string {
  const table = (id: BoxId) =>
    `${id} ${s.tables[id].map((r) => `${r.port}:${r.server}`).join(" ") || "empty"}`;
  return [
    s.both ? "both work" : "one waits",
    s.down ? "lb1 down" : "",
    table("lb1"),
    table("lb2"),
    s.copies ? "copying" : "",
    s.sums ? "picked by a sum" : "",
    s.moving.map((m) => `${m.port} via ${m.box} to ${m.to ?? "refused"}`).join(", "),
    s.fresh ? `${s.fresh} not copied yet` : "",
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<FallState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (start: Partial<FallState>) => {
    const frames: Frame<FallState>[] = [];
    let s: FallState = {
      both: false,
      down: false,
      tables: { lb1: [], lb2: [] },
      moving: [],
      copies: false,
      sums: false,
      fresh: null,
      done: false,
      ...start,
    };
    return {
      frames,
      get now() {
        return s;
      },
      show: (change: Partial<FallState>, ko: string, en: string) => {
        s = { ...s, moving: [], ...change };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  };
  const open = inTurn(PORTS);
  const via = (box: BoxId, rows: readonly Row[], ports: readonly number[] = PORTS) =>
    ports.map((port) => ({ port, box, to: lookUp(rows, port) }));

  const bare = run({ tables: { lb1: open, lb2: [] } });
  bare.show(
    { moving: via("lb1", open) },
    "장비를 둘 둡니다. lb1 이 일하고 lb2 는 쉽니다. 열린 연결 셋이 lb1 을 지납니다.",
    "Two balancers. lb1 works, lb2 waits. Three open connections run through lb1.",
  );
  bare.show(
    { down: true },
    "lb1 이 쓰러집니다. 예비인 lb2 가 주소를 이어받아, 이제 모든 것이 lb2 로 갑니다.",
    "lb1 goes down. The spare, lb2, takes over the address, so everything now goes to lb2.",
  );
  bare.show(
    { moving: via("lb2", []) },
    "열려 있던 연결의 다음 조각이 옵니다. lb2 의 표는 비어 있어 셋 다 거절(RST)합니다.",
    "The open connections send more. lb2's table is empty, so it refuses all three (RST).",
  );
  const again = { port: 40010, server: SERVERS[0] };
  bare.show(
    {
      tables: { lb1: open, lb2: [again] },
      moving: [{ port: again.port, box: "lb2", to: again.server }],
      done: true,
    },
    "새로 여는 연결은 됩니다. 주소는 이어받았지만 열려 있던 연결은 모두 잃었습니다.",
    "New connections work. The address was taken over, but every open connection was lost.",
  );

  const copied = run({ copies: true, tables: { lb1: open, lb2: [] } });
  copied.show(
    { tables: { lb1: open, lb2: open } },
    "이번에는 lb1 이 제 표를 lb2 에게 계속 알려 줍니다. 두 표가 같습니다.",
    "This time lb1 keeps telling lb2 what is in its table. The two tables match.",
  );
  copied.show(
    { down: true, copies: false },
    "lb1 이 쓰러집니다. lb2 의 표에는 열린 연결 셋이 이미 적혀 있습니다.",
    "lb1 goes down. The three open connections are already in lb2's table.",
  );
  copied.show(
    { moving: via("lb2", open) },
    "다음 조각들을 표대로 같은 서버에 보냅니다. 셋이 모두 이어집니다.",
    "The next segments go to the same servers, as the table says. All three carry on.",
  );
  const late = { port: 40010, server: SERVERS[0] };
  copied.show(
    {
      down: false,
      copies: true,
      tables: { lb1: [...open, late], lb2: open },
      fresh: late.port,
      moving: [{ port: late.port, box: "lb1", to: late.server }],
    },
    "다만 곧바로 베끼지는 않습니다. 갓 연 연결 40010 은 아직 lb1 에만 있습니다.",
    "But the copy is not instant. Connection 40010, just opened, is still only on lb1.",
  );
  copied.show(
    {
      down: true,
      copies: false,
      moving: via("lb2", open, [...PORTS, late.port]),
      done: true,
    },
    "그때 lb1 이 쓰러지면 셋은 이어지고 40010 은 끊깁니다. 베끼기는 잃는 것을 줄여 줍니다.",
    "If lb1 fails at that moment, three carry on and 40010 is lost. Copying makes the loss smaller.",
  );

  const rows = (ports: readonly number[]): Row[] =>
    ports.map((port) => ({ port, server: serverFor(port) }));
  const mine = (id: BoxId) => PORTS.filter((p) => boxFor(p, BOXES) === id);
  const sums = run({ both: true, sums: true });
  sums.show(
    { tables: { lb1: rows(mine("lb1")), lb2: rows(mine("lb2")) } },
    "둘이 함께 일합니다. 라우터가 연결을 나눠 주고, 둘은 같은 셈으로 서버를 고릅니다.",
    "Both work now. The router splits the connections, and both pick servers by the same sum.",
  );
  sums.show(
    {
      moving: PORTS.map((port) => {
        const box = boxFor(port, BOXES);
        return { port, box, to: serverFor(port) };
      }),
    },
    `주소와 포트를 셈하면 서버가 정해집니다. ${PORTS[0]} 은 어느 장비가 셈해도 ${serverFor(PORTS[0])} 입니다.`,
    `The addresses and ports decide the server. For ${PORTS[0]} it is ${serverFor(PORTS[0])}, whoever does the sum.`,
  );
  sums.show(
    { down: true },
    "lb1 이 쓰러집니다. 라우터가 lb1 의 연결 둘을 lb2 에게 넘깁니다.",
    "lb1 goes down. The router hands lb1's two connections to lb2.",
  );
  sums.show(
    {
      tables: { ...sums.now.tables, lb2: rows(PORTS) },
      moving: PORTS.map((port) => ({ port, box: "lb2", to: serverFor(port) })),
      done: true,
    },
    "lb2 는 그 둘을 처음 보지만 셈하면 같은 서버가 나옵니다. 셋이 모두 이어집니다.",
    "lb2 has never seen those two, but its sum gives the same servers. All three carry on.",
  );

  return [
    { label: say("예비가 이어받으면", "A spare takes over"), frames: bare.frames },
    { label: say("표를 베껴 두면", "Copying the table"), frames: copied.frames },
    { label: say("같은 셈을 하면", "The same sum"), frames: sums.frames },
  ];
}
