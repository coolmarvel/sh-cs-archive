// Address already in use (NET-013). 포트 하나에 주소마다 자리가 하나씩 있고, 0.0.0.0 은 모든 자리를 한꺼번에 차지한다.
// 결과는 리눅스 6.18 에서 C 로 돌린 bind 실험과 같다(inet_bind_conflict). 자바로 치면 이미 키가 있는 Map 에 putIfAbsent 를 하는 일이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 실험에서 127.0.0.1:8080 에 열어 둔 C 서버의 프로세스 번호. ss -tlnp 가 users:(("server",pid=9,fd=3)) 로 보였다 */
export const PID = 9;

export const SEATS = ["127.0.0.1", "192.168.0.20"] as const;
export type Seat = (typeof SEATS)[number];
export type Want = Seat | "0.0.0.0";
export type ServerId = 1 | 2 | 3;

export const seatsOf = (want: Want): readonly Seat[] => (want === "0.0.0.0" ? SEATS : [want]);

/** 포트 하나의 자리표. 값은 듣는 서버 */
export class Port {
  private held = new Map<Seat, ServerId>();
  bind(server: ServerId, want: Want): boolean {
    const seats = seatsOf(want);
    if (seats.some((s) => this.held.has(s))) return false;
    for (const s of seats) this.held.set(s, server);
    return true;
  }
  close(server: ServerId) {
    for (const [s, who] of this.held) if (who === server) this.held.delete(s);
  }
  view(): readonly { seat: Seat; server: ServerId }[] {
    return [...this.held].map(([seat, server]) => ({ seat, server }));
  }
}

export interface AddressInUseState {
  held: readonly { seat: Seat; server: ServerId }[];
  servers: readonly ServerId[];
  /** 자리를 달라고 하는 서버. ok 가 null 이면 아직 답이 없다 */
  ask: { server: ServerId; want: Want; ok: boolean | null } | null;
  /** ss 로 본 프로세스 번호 */
  pid: boolean;
  off: readonly ServerId[];
}

export function describe(s: AddressInUseState): string {
  return [
    ...s.held.map((h) => `${h.seat}:8080 server ${h.server}`),
    ...(s.held.length ? [] : ["all seats free"]),
    ...(s.ask
      ? [
          `server ${s.ask.server} asks ${s.ask.want}:8080 ${
            s.ask.ok === null ? "" : s.ask.ok ? "ok" : "Address already in use"
          }`.trim(),
        ]
      : []),
    ...(s.pid ? [`pid ${PID}`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<AddressInUseState>[] {
  const frames: Frame<AddressInUseState>[] = [];
  const port = new Port();
  const servers: ServerId[] = [];
  const off: ServerId[] = [];
  const push = (next: Partial<Pick<AddressInUseState, "ask" | "pid">>, ko: string, en: string) =>
    frames.push({
      state: {
        held: port.view(),
        servers: [...servers],
        ask: null,
        pid: false,
        off: [...off],
        ...next,
      },
      caption: locale === "ko" ? ko : en,
    });
  const ask = (server: ServerId, want: Want) => ({ server, want, ok: port.bind(server, want) });

  push(
    {},
    "8080번 포트의 자리입니다. 이 컴퓨터에는 주소가 둘이라 자리도 둘입니다.",
    "The seats of port 8080. This computer has two addresses, so there are two seats.",
  );
  servers.push(1);
  let a = ask(1, "127.0.0.1");
  push(
    { ask: a },
    "서버 1 이 127.0.0.1 의 자리에 앉아 듣기 시작합니다.",
    "Server 1 takes the seat of 127.0.0.1 and starts listening.",
  );
  servers.push(2);
  push(
    { ask: { server: 2, want: "127.0.0.1", ok: null } },
    "서버 2 도 같은 주소, 같은 포트를 달라고 합니다.",
    "Server 2 asks for the same address and the same port.",
  );
  a = ask(2, "127.0.0.1");
  push(
    { ask: a },
    "한 자리에 둘은 못 앉습니다. 이때 나는 오류가 Address already in use 입니다.",
    "Two cannot share one seat. The error you get is Address already in use.",
  );
  a = ask(2, "192.168.0.20");
  push(
    { ask: a },
    "포트가 같아도 주소가 다르면 다른 자리입니다. 서버 2 는 옆자리에 앉습니다.",
    "The same port with another address is another seat. Server 2 sits next to it.",
  );
  port.close(2);
  off.push(2);
  servers.push(3);
  push(
    { ask: { server: 3, want: "0.0.0.0", ok: null } },
    "서버 2 가 나가고 서버 3 이 0.0.0.0 을 달라고 합니다. 모든 주소라 두 자리가 다 필요합니다.",
    "Server 2 leaves. Server 3 asks for 0.0.0.0: every address, so it needs both seats.",
  );
  a = ask(3, "0.0.0.0");
  push(
    { ask: a },
    "한 자리라도 누가 듣고 있으면 실패합니다. 같은 오류가 납니다.",
    "It fails if anyone listens at even one of the seats. The error is the same.",
  );
  push(
    { pid: true },
    `누가 앉아 있는지는 ss -tlnp 가 알려 줍니다. 서버 1, 프로세스 번호 ${PID} 입니다.`,
    `ss -tlnp tells you who is sitting there: server 1, process number ${PID}.`,
  );
  port.close(1);
  off.push(1);
  a = ask(3, "0.0.0.0");
  push(
    { ask: a },
    "서버 1 을 끄면 자리가 빕니다. 이제 서버 3 이 두 자리를 함께 차지합니다.",
    "Stop server 1 and the seat is free. Now server 3 takes both seats at once.",
  );
  return [{ label: "bind", frames }];
}
