// 스위치의 MAC 표 (NET-005, CASE-057). onFrame 이 스위치가 하는 일 전부다: 출발지를 적고, 목적지를 찾고,
// 없으면 들어온 포트만 빼고 모두 내보낸다. 표는 Map 하나다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type HostId = "a" | "b" | "c" | "r";
export const PORT: Record<HostId, number> = { a: 1, b: 2, c: 3, r: 4 };
/** MAC 끝 두 글자. 앞은 모두 02:00:00:00:00 으로 같다 */
export const MAC: Record<HostId, string> = { a: "0a", b: "0b", c: "0c", r: "01" };
export const IDS: readonly HostId[] = ["a", "b", "c", "r"];
const hostAt = (port: number) => IDS.find((h) => PORT[h] === port)!;

export type MacTable = Map<string, number>;

/** 프레임 하나를 받은 스위치가 내보낼 포트들. 표에 출발지를 적는다 */
export function onFrame(table: MacTable, src: string, dst: string, inPort: number): number[] {
  table.set(src, inPort);
  const out = table.get(dst);
  if (dst === "ff" || out === undefined)
    return IDS.map((h) => PORT[h]).filter((port) => port !== inPort);
  return out === inPort ? [] : [out];
}

export interface SwitchState {
  /** 지금 움직이는 프레임의 번호 (같은 프레임은 같은 물건) */
  no: number;
  frame: { src: HostId; dst: HostId } | null;
  /** 스위치 앞에 있거나, 이 장비들에게 가고 있다 */
  at: "switch" | readonly HostId[];
  /** 스위치가 지금 읽는 칸 */
  read: "src" | "dst" | null;
  table: readonly { mac: string; port: number }[];
  /** 방금 적은 줄이나 찾은 줄 */
  row: string | null;
  /** 자기 것이 아니라 버린 장비와 받은 장비 */
  dropped: readonly HostId[];
  taken: HostId | null;
}

export function describe(s: SwitchState): string {
  return [
    `table ${s.table.map((r) => `${r.mac}=${r.port}`).join(" ") || "empty"}`,
    s.frame
      ? `frame ${MAC[s.frame.src]} -> ${MAC[s.frame.dst]} ${
          s.at === "switch"
            ? "at the switch"
            : `out of ports ${s.at.map((h) => PORT[h]).join(", ")}`
        }`
      : "no frame",
    ...(s.read ? [`reading ${s.read}`] : []),
    ...(s.taken ? [`taken by ${s.taken}`] : []),
    ...(s.dropped.length ? [`dropped by ${s.dropped.join(" ")}`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<SwitchState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const table: MacTable = new Map();
  const frames: Frame<SwitchState>[] = [];
  let s: SwitchState = {
    no: 0,
    frame: null,
    at: "switch",
    read: null,
    table: [],
    row: null,
    dropped: [],
    taken: null,
  };
  const push = (next: Partial<SwitchState>, ko: string, en: string) => {
    s = {
      ...s,
      read: null,
      row: null,
      dropped: [],
      taken: null,
      ...next,
      table: [...table].map(([mac, port]) => ({ mac, port })),
    };
    frames.push({ state: s, caption: say(ko, en) });
  };
  const arrive = (src: HostId, dst: HostId, ko: string, en: string) =>
    push({ no: s.no + 1, frame: { src, dst }, at: "switch" }, ko, en);
  const run = (src: HostId, dst: HostId) =>
    onFrame(table, MAC[src], MAC[dst], PORT[src]).map(hostAt);

  push(
    {},
    "막 켠 스위치라 어느 포트에 누가 있는지 모릅니다. MAC 은 끝 두 자리만 적었습니다.",
    "A switch just turned on, not knowing who is on which port. MACs show their last two digits only.",
  );
  arrive(
    "c",
    "b",
    "C 가 B 에게 프레임을 보냅니다. B 의 MAC 은 ARP 로 이미 알고 있습니다.",
    "C sends a frame to B. It already knows B's MAC from ARP.",
  );
  let out = run("c", "b");
  push(
    { read: "src", row: MAC.c },
    "출발지를 보고 적습니다. 0c 는 3번 포트 쪽에 있습니다.",
    "It reads the source and writes it down: 0c is on the side of port 3.",
  );
  push(
    { read: "dst" },
    "이번에는 목적지 0b 를 표에서 찾습니다. 없습니다.",
    "Then it looks up the destination, 0b. It is not in the table.",
  );
  push(
    { at: out },
    "모르면 들어온 포트만 빼고 모두에게 보냅니다.",
    "When it does not know, it sends to every port except the one it came in on.",
  );
  push(
    { at: ["b"], dropped: out.filter((h) => h !== "b"), taken: "b" },
    "A 와 라우터는 자기 MAC 이 아니라 버리고, B 만 받습니다.",
    "A and the router drop it because the MAC is not theirs. Only B takes it.",
  );
  arrive("b", "c", "이제 B 가 C 에게 답합니다.", "Now B answers C.");
  out = run("b", "c");
  push(
    { read: "src", row: MAC.b },
    "또 출발지를 적습니다. 0b 는 2번 포트 쪽에 있습니다.",
    "Again it writes down the source: 0b is on the side of port 2.",
  );
  push(
    { read: "dst", row: MAC.c },
    "목적지 0c 는 아까 적어 두었습니다. 3번 포트입니다.",
    "The destination, 0c, was written down a moment ago: port 3.",
  );
  push(
    { at: out, taken: "c" },
    "그래서 3번 포트로만 보냅니다. 다른 곳은 조용합니다.",
    "So the frame goes out of port 3 only. Everyone else stays undisturbed.",
  );
  arrive("c", "b", "C 가 B 에게 한 번 더 보냅니다.", "C sends to B once more.");
  out = run("c", "b");
  push(
    { at: out, row: MAC.b, taken: "b" },
    "처음과 달리 2번 포트로만 갑니다. 스위치가 배웠기 때문입니다.",
    "Unlike the first time, it leaves by port 2 only, because the switch has learned.",
  );
  push(
    { frame: null, at: "switch" },
    "A 와 라우터는 아직 보낸 적이 없어 표에 없습니다. 보내는 순간 배웁니다.",
    "A and the router have sent nothing yet, so they are not listed. The switch learns when they do.",
  );
  return [{ label: say("배우고 보내기", "Learn and send"), frames }];
}
