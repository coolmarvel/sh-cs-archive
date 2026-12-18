// 창 크기 조절 (NET-014). 창 칸은 16비트라 65535 까지만 적는다. SYN 에 적은 배율만큼 왼쪽으로 민다(RFC 7323 2절).
// 길에 실리는 양 = 속도 x 왕복 시간, 나오는 속도 = min(창 / 왕복 시간, 길의 속도). 자바로 치면 (window & 0xFFFF) << scale 이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const FIELD_BITS = 16;
export const SHIFT = 8;
/** 길: 1 Gbit/s, 왕복 100 ms (설명을 위한 값) */
export const RATE = 1_000_000_000;
export const RTT = 0.1;
/** 한 왕복에 실을 수 있는 바이트 */
export const ROAD = (RATE * RTT) / 8;

export interface WindowScalingState {
  /** 왼쪽으로 민 칸 수 */
  shift: number;
  /** 쓸 수 있는 창 (바이트) */
  window: number;
  /** 길이 보이는가, 길에 실린 바이트 */
  road: number | null;
  /** 나오는 속도 (bit/s). 아직 세지 않았으면 null */
  speed: number | null;
  /** 배율: 아직 없음, SYN 이 나르는 중, 정해짐, 잠김 */
  scale: "none" | "syn" | "set" | "fixed";
}

export const value = (shift: number) => (2 ** FIELD_BITS - 1) * 2 ** shift;

const load = (window: number) => Math.min(window, ROAD);
const speed = (window: number) => Math.min((window * 8) / RTT, RATE);

/** 메가바이트. 1 보다 작으면 둘째 자리까지 */
export const mb = (bytes: number) =>
  bytes === 0 ? "0" : (bytes / 1e6).toFixed(bytes < 1e6 ? 2 : 1).replace(/\.0$/, "");
export const mbit = (bits: number) => String(Math.round(bits / 1e6));

export function describe(s: WindowScalingState): string {
  return [
    `field ${"1".repeat(FIELD_BITS)}${"0".repeat(s.shift)}`,
    `shift ${s.shift}`,
    `window ${s.window} bytes`,
    `on the road ${s.road === null ? "-" : `${mb(s.road)} of ${mb(ROAD)} MB`}`,
    `speed ${s.speed === null ? "-" : `${mbit(s.speed)} Mbit/s`}`,
    `scale ${s.scale}`,
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<WindowScalingState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<WindowScalingState>[] = [];
  let s: WindowScalingState = {
    shift: 0,
    window: value(0),
    road: null,
    speed: null,
    scale: "none",
  };
  const step = (change: Partial<WindowScalingState>, ko: string, en: string) => {
    s = { ...s, ...change };
    frames.push({ state: s, caption: say(ko, en) });
  };

  step(
    {},
    "TCP 헤더의 창 칸은 16비트입니다. 모두 1 이어도 65535 가 끝입니다.",
    "The window field in a TCP header has 16 bits. Even all ones is only 65535.",
  );
  step(
    { road: 0 },
    "이 길은 1 Gbit/s, 왕복 0.1초입니다. 한 왕복에 12.5 MB 가 실립니다.",
    "This road carries 1 Gbit/s and a round trip takes 0.1 s, so it holds 12.5 MB.",
  );
  step(
    { road: load(value(0)) },
    "창만큼 보내면 멈추고 ACK 를 기다립니다. 길은 0.5% 만 찼습니다.",
    "After one window the sender stops and waits for the ACK. The road is 0.5% full.",
  );
  step(
    { speed: speed(value(0)) },
    "0.1초에 65535 바이트, 초당 5 Mbit 입니다. 길이 아니라 창이 느린 것입니다.",
    "65535 bytes every 0.1 s is 5 Mbit/s. The road is not slow, the window is.",
  );
  step(
    { scale: "syn", road: 0, speed: null },
    "그래서 연결을 열 때 SYN 에 배율을 적습니다. 8 은 8칸 밀라는 뜻입니다.",
    "So the SYN that opens a connection carries a scale. 8 means: shift by 8 places.",
  );
  step(
    { scale: "set", shift: SHIFT, window: value(SHIFT) },
    "이제 창 값을 왼쪽으로 8칸 밀어 읽습니다. 256배, 약 16.8 MB 입니다.",
    "Now the value is read shifted left by 8 places: 256 times as much, about 16.8 MB.",
  );
  step(
    { road: load(value(SHIFT)), speed: speed(value(SHIFT)) },
    "창이 12.5 MB 보다 커서 길이 꽉 찹니다. 길의 속도가 다 나옵니다.",
    "The window is larger than 12.5 MB, so the road is full and gives its full speed.",
  );
  step(
    { scale: "fixed" },
    "배율은 SYN 에서 한 번만 정합니다. 큰 버퍼는 연결하기 전에 잡아야 합니다.",
    "The scale is set once, in the SYN. Ask for a large buffer before you connect.",
  );
  return [{ label: say("창 크기 조절", "Window scaling"), frames }];
}
