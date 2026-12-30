// 게이트웨이 둘이 주소 하나를 함께 쓰기 (NET-021): VRRP. 대표가 1초마다 알리고, 정해진 시간 동안 못 들으면 예비가 나선다.
// 기다리는 시간의 셈은 RFC 9568 6.1절: 알림 셋에 (256 - 우선값) / 256 을 더한다. 우선값이 클수록 먼저 나선다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Router = "R1" | "R2";
export const PRIORITY: Record<Router, number> = { R1: 150, R2: 100 };
export const SHARED = { ip: "10.1.0.1", mac: "00:00:5e:00:01:0a" };
export const OWN = { ip: "10.1.0.2", mac: "02:00:00:00:00:11" };

/** 우선값이 낮을수록 조금 더 기다리는 몫 (초) */
export const skew = (priority: number) => (256 - priority) / 256;
/** 알림을 이만큼 못 들으면 대표가 없다고 본다 (초) */
export const patience = (priority: number) => 3 + skew(priority);
export const tenths = (seconds: number) => Math.round(seconds * 10) / 10;

export interface GatewayState {
  /** 주소 하나를 함께 쓰나 */
  shared: boolean;
  /** 지금 대표로 일하는 라우터들. 새 대표가 막 나선 순간에는 둘이다 */
  active: readonly Router[];
  /** 꺼진 라우터 */
  down: Router | null;
  /** 스위치가 아는 게이트웨이 MAC 의 자리 */
  port: Router;
  /** PC 의 패킷이 어떻게 됐나 */
  packet: { by: Router; out: boolean } | null;
  /** 지금 지나가는 말: 대표의 알림, 그만둔다는 알림, 제 자리를 알리는 한마디 */
  word: { from: Router; kind: "alive" | "quit" | "here" } | null;
  /** 예비가 알림을 못 들은 시간과 참는 시간 (초) */
  wait: { who: Router; gone: number; limit: number } | null;
  done: boolean;
}

export function describe(s: GatewayState): string {
  return [
    s.shared ? SHARED.ip : OWN.ip,
    `active ${s.active.join(",") || "none"}`,
    s.down ? `${s.down} down` : "",
    `switch port ${s.port}`,
    s.packet ? `packet via ${s.packet.by} ${s.packet.out ? "out" : "lost"}` : "",
    s.word ? `${s.word.from} ${s.word.kind}` : "",
    s.wait ? `${s.wait.who} waits ${s.wait.gone}/${s.wait.limit}` : "",
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<GatewayState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (start: Partial<GatewayState>) => {
    const frames: Frame<GatewayState>[] = [];
    let s: GatewayState = {
      shared: true,
      active: ["R1"],
      down: null,
      port: "R1",
      packet: null,
      word: null,
      wait: null,
      done: false,
      ...start,
    };
    return {
      frames,
      show: (change: Partial<GatewayState>, ko: string, en: string) => {
        s = { ...s, packet: null, word: null, wait: null, ...change };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  };

  const alone = run({ shared: false });
  alone.show(
    {},
    `PC 는 바깥으로 보낼 게이트웨이를 하나만 압니다. 지금은 R1 의 ${OWN.ip} 입니다.`,
    `The PC knows just one gateway for the outside. Right now it is R1, at ${OWN.ip}.`,
  );
  alone.show(
    { packet: { by: "R1", out: true } },
    "바깥으로 가는 패킷은 모두 R1 에게 갑니다. 옆에 R2 가 있는 줄은 모릅니다.",
    "Every packet for the outside goes to R1. The PC has no idea that R2 is right there.",
  );
  alone.show(
    { active: [], down: "R1", packet: { by: "R1", out: false } },
    `R1 이 꺼졌습니다. PC 는 계속 ${OWN.ip} 로 보내지만 받을 이가 없습니다.`,
    `R1 goes down. The PC keeps sending to ${OWN.ip}, but nobody is there to receive.`,
  );
  alone.show(
    {},
    "R2 는 멀쩡한데도 쓰지 못합니다. PC 마다 게이트웨이 설정을 고쳐야 합니다.",
    "R2 is fine but goes unused. The gateway setting would have to change on every PC.",
  );

  const limit = tenths(patience(PRIORITY.R2));
  const share = run({});
  share.show(
    {},
    `이번에는 둘이 ${SHARED.ip} 이라는 주소를 함께 맡습니다. PC 는 이 주소만 압니다.`,
    `Now the two look after ${SHARED.ip} together. That address is all the PC knows.`,
  );
  share.show(
    { packet: { by: "R1", out: true } },
    `우선값이 큰 R1 이 대표입니다. ${SHARED.ip} 로 온 패킷은 대표가 받아 내보냅니다.`,
    `R1 has the higher priority, so it is active: it takes what comes to ${SHARED.ip} and sends it out.`,
  );
  share.show(
    { word: { from: "R1", kind: "alive" } },
    "대표는 1초마다 살아 있다고 알립니다. R2 는 듣기만 하고 나서지 않습니다.",
    "The active one says it is alive once a second. R2 just listens and stays out of the way.",
  );
  share.show(
    { active: [], down: "R1", wait: { who: "R2", gone: 2, limit } },
    "R1 이 꺼져 알림이 끊겼습니다. 한두 번은 사라질 수도 있으니 R2 는 더 기다립니다.",
    "R1 goes down and the messages stop. One or two can get lost, so R2 waits a little longer.",
  );
  share.show(
    { active: ["R2"], wait: { who: "R2", gone: limit, limit } },
    `${limit}초 동안 듣지 못하자 R2 가 대표로 나섭니다. 알림 셋을 넘겨 기다린 셈입니다.`,
    `After ${limit} seconds of silence R2 takes over. That is a little more than three messages.`,
  );
  share.show(
    { port: "R2", word: { from: "R2", kind: "here" } },
    "R2 가 함께 쓰는 MAC 으로 한마디 보냅니다. 스위치는 그 MAC 의 자리를 고칩니다.",
    "R2 speaks once with the shared MAC. The switch moves that MAC to R2's port.",
  );
  share.show(
    { packet: { by: "R2", out: true }, done: true },
    "PC 의 표는 한 글자도 바뀌지 않았습니다. 똑같이 보냈는데 이제 R2 가 받습니다.",
    "Nothing changed in the PC's table. It sends just as before, and now R2 receives.",
  );

  const own = tenths(patience(PRIORITY.R1));
  const back = run({ active: ["R2"], port: "R2" });
  back.show(
    { word: { from: "R2", kind: "alive" } },
    `R1 이 고쳐져 돌아왔습니다. 지금 대표는 R2 이고 우선값 ${PRIORITY.R2} 을 알리고 있습니다.`,
    `R1 is repaired and back. R2 is active for now, announcing its priority of ${PRIORITY.R2}.`,
  );
  back.show(
    { active: ["R1", "R2"], wait: { who: "R1", gone: own, limit: own } },
    `${PRIORITY.R1} 인 R1 은 저보다 낮은 알림을 세지 않습니다. ${own}초 뒤 대표로 나섭니다.`,
    `R1, at ${PRIORITY.R1}, does not count messages from a lower one. After ${own} seconds it takes over.`,
  );
  back.show(
    { active: ["R1"], port: "R1", word: { from: "R1", kind: "alive" } },
    `R2 는 ${PRIORITY.R1} 이라는 알림을 듣고 물러납니다. 스위치의 표도 R1 쪽이 됩니다.`,
    `R2 hears ${PRIORITY.R1} and steps back. The switch's table points to R1 again.`,
  );
  back.show(
    { active: [], word: { from: "R1", kind: "quit" } },
    "R1 을 일부러 끌 때는 우선값 0 을 알리고 나갑니다. 그만둔다는 뜻입니다.",
    "When R1 is shut down on purpose, it announces priority 0 first. That means: I quit.",
  );
  back.show(
    {
      active: ["R2"],
      port: "R2",
      down: "R1",
      wait: { who: "R2", gone: tenths(skew(PRIORITY.R2)), limit: tenths(skew(PRIORITY.R2)) },
      done: true,
    },
    `그러면 R2 는 셋을 다 기다리지 않습니다. ${tenths(skew(PRIORITY.R2))}초 만에 이어받습니다.`,
    `Then R2 does not wait for three. It takes over after ${tenths(skew(PRIORITY.R2))} seconds.`,
  );

  return [
    { label: say("하나만 알면", "Knowing only one"), frames: alone.frames },
    { label: say("함께 쓰는 주소", "A shared address"), frames: share.frames },
    { label: say("돌아오면", "Coming back"), frames: back.frames },
  ];
}
