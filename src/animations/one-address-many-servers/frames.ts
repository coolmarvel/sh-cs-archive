// 주소 하나 뒤에 서버 여럿 (NET-022): 새 연결만 서버를 고르고, 고른 것을 표에 적어 같은 연결은 같은 서버로 보낸다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type ServerId = "s1" | "s2" | "s3";
export const SERVERS: readonly ServerId[] = ["s1", "s2", "s3"];
/** 손님이 아는 단 하나의 주소. 서버들은 안쪽 주소를 쓴다 */
export const VIP = "203.0.113.10";
export const INNER: Record<ServerId, string> = {
  s1: "10.0.0.11",
  s2: "10.0.0.12",
  s3: "10.0.0.13",
};
/** 서버 하나가 한 번에 맡는 손님 수 */
export const SEATS = 2;

export interface CrowdState {
  view: "crowd";
  /** 놓인 서버들 */
  servers: readonly ServerId[];
  balancer: boolean;
  /** 손님 여섯이 저마다 있는 곳. null 이면 기다린다 */
  at: readonly (ServerId | null)[];
  done: boolean;
}

export interface Row {
  port: number;
  server: ServerId;
  /** 이 줄이 사라지기까지 남은 초 */
  left: number;
  closing: boolean;
}

export interface TableState {
  view: "table";
  rows: readonly Row[];
  /** 새 연결을 맡을 차례 */
  turn: ServerId;
  /** 지금 지나가는 조각. to 가 null 이면 장비가 거절한다 */
  segment: { port: number; kind: "syn" | "more" | "fin"; to: ServerId | null } | null;
  /** 표를 쓰지 않는다면 */
  noTable: boolean;
  /** 남은 시간을 보이나 */
  clock: boolean;
  /** 이 단계에 흐른 초 */
  passed: number;
  done: boolean;
}

export type FarmState = CrowdState | TableState;

/** 리눅스 IPVS 의 처음 값: 열린 연결 900초, 끝난 뒤 120초 */
export const OPEN = 900;
export const CLOSED = 120;

const after = (id: ServerId): ServerId => SERVERS[(SERVERS.indexOf(id) + 1) % SERVERS.length];

/** 조각 하나가 왔을 때 장비가 하는 일 */
export function arrive(s: TableState, port: number, kind: "syn" | "more" | "fin"): TableState {
  const row = s.rows.find((r) => r.port === port);
  if (row) {
    const rows = s.rows.map((r) =>
      r === row ? { ...r, left: kind === "fin" ? CLOSED : OPEN, closing: kind === "fin" } : r,
    );
    return { ...s, rows, segment: { port, kind, to: row.server } };
  }
  if (kind !== "syn") return { ...s, segment: { port, kind, to: null } };
  const rows = [...s.rows, { port, server: s.turn, left: OPEN, closing: false }];
  return { ...s, rows, segment: { port, kind, to: s.turn }, turn: after(s.turn) };
}

/** 시간이 흐르면 남은 시간이 줄고, 다 된 줄은 사라진다 */
export function wait(s: TableState, seconds: number): TableState {
  const rows = s.rows.map((r) => ({ ...r, left: r.left - seconds })).filter((r) => r.left > 0);
  return { ...s, rows, segment: null, passed: seconds };
}

export const waiting = (s: CrowdState) => s.at.filter((a) => a === null).length;

export function describe(s: FarmState): string {
  if (s.view === "crowd")
    return [
      `servers ${s.servers.join(",")}`,
      s.balancer ? "balancer" : "",
      `customers ${s.at.map((a) => a ?? "-").join(" ")}`,
      `waiting ${waiting(s)}`,
      s.done ? "done" : "",
    ]
      .filter(Boolean)
      .join(" | ");
  return [
    `table ${s.rows.map((r) => `${r.port}:${r.server}${s.clock ? `/${r.left}` : ""}`).join(" ") || "empty"}`,
    `turn ${s.turn}`,
    s.segment
      ? `${s.segment.kind} ${s.segment.port} to ${s.segment.to ?? "nobody"}${s.noTable ? " without a table" : ""}`
      : "",
    s.passed ? `${s.passed}s passed` : "",
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<FarmState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const crowd: Frame<FarmState>[] = [];
  const nobody = [null, null, null, null, null, null];
  let c: CrowdState = {
    view: "crowd",
    servers: ["s1"],
    balancer: false,
    at: ["s1", "s1", null, null, null, null],
    done: false,
  };
  const look = (change: Partial<CrowdState>, ko: string, en: string) => {
    c = { ...c, ...change };
    crowd.push({ state: c, caption: say(ko, en) });
  };
  look(
    {},
    "서버 하나가 한 번에 손님 둘을 맡습니다. 여섯이 오면 넷은 기다립니다.",
    "One server handles two customers at a time. When six come, four of them wait.",
  );
  look(
    { servers: SERVERS },
    "서버를 둘 더 놓았습니다. 하지만 손님이 아는 주소는 하나라 새 서버는 놉니다.",
    "Two more servers are added. But customers know only one address, so the new ones sit idle.",
  );
  look(
    { balancer: true, at: nobody },
    "그 주소를 부하 분산 장비가 맡습니다. 서버들은 뒤로 가서 안쪽 주소를 씁니다.",
    "A load balancer takes over that address. The servers move behind it and use inner addresses.",
  );
  look(
    { at: nobody.map((_, i) => SERVERS[i % SERVERS.length]) },
    "장비가 손님을 차례로 나눠 줍니다. 서버마다 둘씩이라 아무도 기다리지 않습니다.",
    "It hands the customers out in turn. Two for each server, and nobody waits.",
  );
  look(
    { done: true },
    "손님이 아는 주소는 그대로입니다. 뒤에서 서버를 더하거나 빼도 그 주소는 바뀌지 않습니다.",
    "Customers still know one address. It stays the same when servers are added or removed.",
  );

  const table = (start: Partial<TableState>) => {
    const frames: Frame<FarmState>[] = [];
    let s: TableState = {
      view: "table",
      rows: [],
      turn: "s1",
      segment: null,
      noTable: false,
      clock: false,
      passed: 0,
      done: false,
      ...start,
    };
    return {
      frames,
      show: (next: (s: TableState) => TableState, ko: string, en: string) => {
        s = next({ ...s, segment: null, passed: 0 });
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  };

  const first = table({});
  first.show(
    (s) => s,
    "장비의 표는 비어 있습니다. 새 연결은 s1, s2, s3 의 차례로 맡기기로 했습니다.",
    "The balancer's table is empty. New connections will go to s1, s2, s3 in turn.",
  );
  first.show(
    (s) => arrive(s, 40001, "syn"),
    "포트 40001 의 첫 조각(SYN)입니다. 표에 없으니 차례인 s1 을 고르고 적습니다.",
    "The first segment (SYN) from port 40001. It is not in the table, so s1 is picked and noted.",
  );
  first.show(
    (s) => arrive(s, 40002, "syn"),
    "포트 40002 의 첫 조각은 다음 차례인 s2 로 갑니다. 이 연결도 적습니다.",
    "The first segment from port 40002 goes to s2, next in turn. This one is noted too.",
  );
  first.show(
    (s) => arrive(s, 40001, "more"),
    "40001 이 이어서 보낸 조각입니다. 차례는 s3 이지만 표에 적힌 s1 로 보냅니다.",
    "Port 40001 sends more. s3 is next in turn, but the table says s1, so it goes to s1.",
  );
  first.show(
    (s) => ({ ...s, segment: { port: 40001, kind: "more", to: s.turn }, noTable: true }),
    "표 없이 차례대로만 보냈다면 s3 으로 갑니다. s3 은 모르는 연결이라 거절합니다.",
    "Without the table it would go to s3. To s3 this connection is unknown, and it refuses.",
  );
  first.show(
    (s) => ({ ...s, noTable: false, done: true }),
    "그래서 서버는 연결이 시작될 때 한 번만 고릅니다. 그다음은 표를 볼 뿐입니다.",
    "So a server is picked just once, when a connection starts. After that the table decides.",
  );

  const row = (port: number, server: ServerId): Row => ({
    port,
    server,
    left: OPEN,
    closing: false,
  });
  const gone = table({
    rows: [row(40001, "s1"), row(40002, "s2"), row(40003, "s3")],
    clock: true,
  });
  gone.show(
    (s) => s,
    "줄마다 남은 시간이 있습니다. 조각이 지나갈 때마다 900초로 되돌아갑니다.",
    "Each row has time left. Whenever a segment passes, it goes back to 900 seconds.",
  );
  gone.show(
    (s) => arrive(s, 40001, "fin"),
    "40001 의 양쪽이 모두 닫았습니다(FIN). 늦게 오는 조각이 있을까 봐 120초는 남겨 둡니다.",
    "Both sides have closed port 40001's connection (FIN). The row stays 120 seconds for late segments.",
  );
  gone.show(
    (s) => wait(s, CLOSED),
    "120초가 지나 그 줄이 사라집니다. 말이 없던 둘은 780초가 남았습니다.",
    "After 120 seconds the row is gone. The two silent ones have 780 seconds left.",
  );
  gone.show(
    (s) => arrive(s, 40003, "more"),
    "40003 이 말을 걸어 다시 900초가 됩니다. 40002 는 여전히 말이 없습니다.",
    "Port 40003 speaks and is back at 900 seconds. Port 40002 is still silent.",
  );
  gone.show(
    (s) => wait(s, OPEN - CLOSED),
    "780초가 더 지나 40002 의 줄도 사라집니다. 정작 손님과 서버는 그것을 모릅니다.",
    "After 780 more seconds the row for 40002 goes too. The customer and s2 do not know it.",
  );
  gone.show(
    (s) => ({ ...arrive(s, 40002, "more"), done: true }),
    "한참 만에 40002 가 말을 겁니다. 표에 없는 연결이라 장비가 거절(RST)로 답합니다.",
    "At last port 40002 speaks. The connection is not in the table, so it is refused (RST).",
  );

  return [
    { label: say("서버를 늘리면", "Adding servers"), frames: crowd },
    { label: say("첫 조각에서 고른다", "Picked once"), frames: first.frames },
    { label: say("줄이 사라질 때", "When a row goes"), frames: gone.frames },
  ];
}
