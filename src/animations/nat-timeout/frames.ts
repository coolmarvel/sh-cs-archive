// NAT 표의 수명 (NET-008). 줄마다 남은 시간이 있고, 패킷이 지나가면 다시 채운다. 0 이 되면 줄을 지운다.
// 기준은 RFC 5382 의 하한 2시간 4분(124분)과 TCP 킵얼라이브의 기본 2시간이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const LIMIT = 124;
export const KEEPALIVE = 120;

/** 유휴 타이머가 달린 표의 줄 하나 */
export class Entry {
  now = 0;
  left: number;
  constructor(private readonly limit: number) {
    this.left = limit;
  }
  get alive(): boolean {
    return this.left > 0;
  }
  /** 아무 패킷 없이 지나간 시간 */
  idle(minutes: number): void {
    this.now += minutes;
    this.left = Math.max(0, this.left - minutes);
  }
  /** 패킷이 지나가려 한다. 줄이 있으면 남은 시간이 다시 차고 통과한다 */
  pass(): boolean {
    if (!this.alive) return false;
    this.left = this.limit;
    return true;
  }
}

export interface TimeoutState {
  /** 지난 시간, 남은 시간 (분) */
  now: number;
  left: number;
  alive: boolean;
  packet: {
    kind: "data" | "probe" | "answer";
    from: "pc" | "server";
    /** 전해졌나, 줄이 없어 막혔나 */
    delivered: boolean;
  } | null;
}

export function describe(s: TimeoutState): string {
  const p = s.packet;
  return `at ${s.now} min, ${s.alive ? `line lives, ${s.left} min left` : "line removed"}${p ? ` | ${p.kind} from ${p.from} ${p.delivered ? "delivered" : "dropped"}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<TimeoutState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  type PacketKind = NonNullable<TimeoutState["packet"]>["kind"];

  function story() {
    const line = new Entry(LIMIT);
    const frames: Frame<TimeoutState>[] = [];
    const push = (packet: TimeoutState["packet"], ko: string, en: string) =>
      frames.push({
        state: { now: line.now, left: line.left, alive: line.alive, packet },
        caption: say(ko, en),
      });
    return {
      frames,
      show: (ko: string, en: string) => push(null, ko, en),
      idle(minutes: number, ko: string, en: string) {
        line.idle(minutes);
        push(null, ko, en);
      },
      send(kind: PacketKind, from: "pc" | "server", ko: string, en: string) {
        // 지나가며 채운 시간이 이 단계의 그림에 바로 보인다
        const delivered = line.pass();
        push({ kind, from, delivered }, ko, en);
      },
    };
  }

  const quiet = story();
  quiet.show(
    "공유기 표의 이 한 줄이 연결의 길입니다. 124분, 곧 2시간 4분을 쉬면 지웁니다.",
    "This line in the router's table is the path. After 124 idle minutes (2 h 4 min) it is removed.",
  );
  quiet.idle(
    60,
    "한 시간 동안 조용합니다. 줄의 남은 시간이 줄어듭니다.",
    "An hour goes by in silence, and the time left on the line runs down.",
  );
  quiet.send(
    "data",
    "pc",
    "데이터가 지나가면 남은 시간이 다시 찹니다.",
    "When data passes, the time is filled up again.",
  );
  quiet.idle(
    120,
    "이번에는 두 시간 동안 아무것도 오가지 않습니다.",
    "This time nothing passes for two hours.",
  );
  quiet.idle(
    4,
    "4분이 더 지나자 줄을 지웁니다. 124분은 규격이 허락한 가장 짧은 시간입니다.",
    "Four more minutes and the line is removed. 124 minutes is the shortest the standard allows.",
  );
  quiet.send(
    "data",
    "server",
    "서버가 뒤늦게 데이터를 보내지만, 줄이 없어 PC 에게 못 갑니다.",
    "The server finally sends data, but without the line it cannot reach the PC.",
  );
  quiet.show(
    "공유기가 말없이 지우면 PC 와 서버는 아직 이어져 있다고 믿습니다.",
    "If the router removes it silently, both ends still believe they are connected.",
  );

  const alive = story();
  alive.show(
    "킵얼라이브를 켠 연결입니다. 2시간 쉬면 확인 패킷을 보냅니다.",
    "This connection has keep-alive on: after two idle hours it sends a probe.",
  );
  alive.idle(60, "한 시간이 조용히 지납니다.", "One quiet hour goes by.");
  alive.idle(
    60,
    "두 시간이 됐습니다. 줄은 4분 남았습니다.",
    "Two hours are up. The line has four minutes left.",
  );
  alive.send(
    "probe",
    "pc",
    "이때 PC 가 확인 패킷을 보냅니다. 남은 시간이 다시 찹니다.",
    "Now the PC sends a probe, and the time is filled up again.",
  );
  alive.send(
    "answer",
    "server",
    "서버가 답합니다. 연결은 살아 있고 줄도 그대로입니다.",
    "The server answers. The connection is alive, and so is the line.",
  );
  alive.idle(
    KEEPALIVE,
    "다시 두 시간이 지나도 줄은 남아 있습니다.",
    "Another two hours pass, and the line is still there.",
  );
  alive.send(
    "data",
    "server",
    "그래서 서버가 먼저 보낸 데이터도 PC 에 도착합니다.",
    "So data that the server sends first still reaches the PC.",
  );
  return [
    { label: say("쉬는 연결", "Idle connection"), frames: quiet.frames },
    { label: say("킵얼라이브", "Keep-alive"), frames: alive.frames },
  ];
}
