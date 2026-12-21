// 임시 포트와 고갈 (NET-013). 실제 범위는 28,232개라 장면에서는 넷으로 줄였다. 고르는 차례와 결과는
// 리눅스 6.18 에서 범위를 40000~40003 으로 좁히고 C 프로그램으로 connect() 를 다섯 번 부른 실험 그대로다:
// 짝수 번호를 먼저 쓰고, 다섯째 connect 는 EADDRNOTAVAIL 로 실패하고, 먼저 닫은 자리는 TIME-WAIT 60초가 지나야 빈다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const PORTS = [40000, 40001, 40002, 40003] as const;
export const REAL_RANGE = { from: 32768, to: 60999 } as const;
export const TIME_WAIT_SECONDS = 60;
export type ServerId = 1 | 2;
export interface Use {
  port: number;
  server: ServerId;
  state: "open" | "wait";
}

/** 세 번 돌린 실험 가운데 둘째 판에서 리눅스가 집은 차례. 다른 판은 40002, 40000, 40003, 40001 과
 *  40000, 40002, 40001, 40003 이었다. 시작 위치와 홀수의 차례는 흔들리지만 짝수가 늘 먼저다.
 *  둘째 판에서는 서버 2 로 가는 연결도 40000 을 받았다 */
export const ORDER = [40000, 40002, 40001, 40003] as const;

export class Client {
  uses: Use[] = [];
  /** 같은 서버로 이미 쓰는 번호만 피한다. 다른 서버로는 같은 번호를 쓸 수 있다 */
  connect(server: ServerId, order: readonly number[] = ORDER): number | null {
    const port = order.find((p) => !this.uses.some((u) => u.port === p && u.server === server));
    if (port === undefined) return null;
    this.uses = [...this.uses, { port, server, state: "open" }];
    return port;
  }
  /** 먼저 닫은 쪽이 TIME-WAIT 로 자리를 잡고 있는다 */
  close(port: number, server: ServerId) {
    this.uses = this.uses.map((u) =>
      u.port === port && u.server === server ? { ...u, state: "wait" } : u,
    );
  }
  expire() {
    this.uses = this.uses.filter((u) => u.state === "open");
  }
}

export interface EphemeralPortsState {
  uses: readonly Use[];
  /** 이 단계에서 새로 쓰거나 보는 것 */
  now: { port: number; server: ServerId } | null;
  failed: boolean;
  two: boolean;
  /** TIME-WAIT 시계. null 이면 시계가 없다 */
  waited: number | null;
  look: "shelf" | "sum" | null;
}

export function describe(s: EphemeralPortsState): string {
  return [
    `range ${PORTS[0]}-${PORTS.at(-1)}`,
    ...s.uses.map(
      (u) => `${u.port} to server ${u.server}${u.state === "wait" ? " TIME-WAIT" : ""}`,
    ),
    ...(s.failed ? ["no free port for server 1"] : []),
    ...(s.waited !== null ? [`waited ${s.waited}s`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<EphemeralPortsState>[] {
  const frames: Frame<EphemeralPortsState>[] = [];
  const pc = new Client();
  let two = false;
  const push = (next: Partial<Omit<EphemeralPortsState, "uses" | "two">>, ko: string, en: string) =>
    frames.push({
      state: {
        uses: pc.uses,
        now: null,
        failed: false,
        two,
        waited: null,
        look: null,
        ...next,
      },
      caption: locale === "ko" ? ko : en,
    });
  const size = (REAL_RANGE.to - REAL_RANGE.from + 1).toLocaleString("en-US");
  const perSecond = Math.floor((REAL_RANGE.to - REAL_RANGE.from + 1) / TIME_WAIT_SECONDS);

  push(
    { look: "shelf" },
    "PC 의 임시 포트 선반입니다. 보기 쉽게 번호를 넷만 두었습니다.",
    "The PC's shelf of ephemeral ports. To keep it small, only four numbers are on it.",
  );
  let port = pc.connect(1)!;
  push(
    { now: { port, server: 1 } },
    "서버 1 에 연결하면 운영체제가 빈 번호를 하나 빌려줍니다. 이번에는 40000 입니다.",
    "Connecting to server 1, the OS lends a free number. This time it is 40000.",
  );
  port = pc.connect(1)!;
  push(
    { now: { port, server: 1 } },
    "둘째 연결은 40002 입니다. 리눅스는 연결할 때 짝수 번호부터 찾아봅니다.",
    "The second gets 40002. For outgoing connections Linux tries the even numbers first.",
  );
  pc.connect(1);
  port = pc.connect(1)!;
  push(
    { now: { port, server: 1 } },
    "홀수 두 번호까지 빌려주었습니다. 서버 1 로 가는 연결이 넷, 선반은 비었습니다.",
    "The two odd numbers are lent as well. Four connections to server 1, and an empty shelf.",
  );
  pc.connect(1);
  push(
    { failed: true },
    "다섯째 연결은 빌릴 번호가 없어 실패합니다. 이것이 임시 포트 고갈입니다.",
    "The fifth has no number to borrow and fails. This is running out of ephemeral ports.",
  );
  two = true;
  port = pc.connect(2)!;
  push(
    { now: { port, server: 2 } },
    "서버 2 로는 40000 을 또 쓸 수 있습니다. 상대가 달라 다른 연결이기 때문입니다.",
    "For server 2, 40000 can be used again: another peer means another connection.",
  );
  pc.close(40002, 1);
  push(
    { now: { port: 40002, server: 1 }, waited: 0 },
    "40002 연결을 PC 가 먼저 닫았습니다. 번호는 바로 안 돌아오고 TIME-WAIT 로 묶입니다.",
    "The PC closes 40002 first. The number does not come back yet: it is held in TIME-WAIT.",
  );
  pc.expire();
  push(
    { waited: TIME_WAIT_SECONDS },
    "리눅스에서는 60초가 지나야 번호가 선반으로 돌아옵니다.",
    "On Linux, the number returns to the shelf after 60 seconds.",
  );
  port = pc.connect(1)!;
  push(
    { now: { port, server: 1 } },
    "이제 서버 1 로 다시 연결할 수 있습니다. 빈 번호는 40002 하나뿐입니다.",
    "Now the PC can connect to server 1 again. 40002 is the only free number.",
  );
  push(
    { look: "sum" },
    `실제 선반에는 ${size}개가 있습니다. 한 서버로 1초에 ${perSecond}번 넘게 여닫으면 바닥납니다.`,
    `The real shelf holds ${size}. Opening and closing more than ${perSecond} a second to one server empties it.`,
  );
  return [{ label: locale === "ko" ? "임시 포트" : "Ephemeral ports", frames }];
}
