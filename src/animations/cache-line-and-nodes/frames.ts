// 캐시 줄: 이어진 것은 함께 온다 (DSA-010). 메모리를 64바이트 줄 단위로 가져오는 작은 모형을 돌려 기다린 횟수를 센다.
// 한 줄은 8바이트 칸 여덟 개다. 첫 시나리오는 배열의 값 열여섯 개, 둘째는 흩어진 노드(16바이트) 네 개를 차례로 읽는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 캐시 줄과 칸의 바이트 */
export const LINE_BYTES = 64;
export const CELL_BYTES = 8;
export const PER_LINE = LINE_BYTES / CELL_BYTES;
/** 그리는 줄의 수 */
export const LINES = 4;

export const VALUES = [31, 7, 52, 18, 90, 44, 26, 63, 12, 85, 9, 70, 38, 5, 61, 24] as const;
/** 노드의 값과 놓인 칸(메모리의 칸 번호). 차례는 목록의 차례다. 노드 하나가 칸 둘을 쓴다 */
export const NODES = [
  { value: 31, cell: 3 },
  { value: 7, cell: 17 },
  { value: 52, cell: 13 },
  { value: 18, cell: 28 },
] as const;
export const NODE_CELLS = 2;

export const lineOf = (cell: number) => Math.floor(cell / PER_LINE);

/** 칸들을 차례로 읽으며 메모리를 기다린 횟수와 가져온 줄. 한 번 온 줄은 캐시에 남는다고 본다 */
export function readAll(cells: readonly number[]): { waits: number; loaded: number[] } {
  const loaded: number[] = [];
  for (const c of cells) if (!loaded.includes(lineOf(c))) loaded.push(lineOf(c));
  return { waits: loaded.length, loaded };
}

export interface CacheState {
  kind: "array" | "nodes";
  /** 읽은 개수. 마지막 것이 지금 읽은 것이다 */
  read: number;
  /** 이번 단계에 읽은 개수 */
  now: number;
  loaded: readonly number[];
  waits: number;
}

export function scenarios(locale: Locale): Scenario<CacheState>[] {
  const ko = locale === "ko";
  const at = (
    kind: CacheState["kind"],
    read: number,
    now: number,
    caption: string,
  ): Frame<CacheState> => {
    const cells =
      kind === "array"
        ? VALUES.slice(0, read).map((_, i) => i)
        : NODES.slice(0, read).map((n) => n.cell);
    return { state: { kind, read, now, ...readAll(cells) }, caption };
  };
  return [
    {
      label: ko ? "배열" : "Array",
      frames: [
        at(
          "array",
          0,
          0,
          ko
            ? "메모리는 64바이트씩 묶어 가져옵니다. 이 묶음이 캐시 줄이고, 8바이트 값 여덟 개가 듭니다."
            : "Memory is fetched in groups of 64 bytes. Such a group, a cache line, holds eight 8-byte values.",
        ),
        at(
          "array",
          1,
          1,
          ko
            ? "0번 값을 읽습니다. 메모리를 한 번 기다리자 그 줄의 여덟 개가 함께 왔습니다."
            : "Value 0 is read. After one wait for memory, all eight values of that line have come along.",
        ),
        at(
          "array",
          8,
          7,
          ko
            ? "1번부터 7번까지는 벌써 와 있습니다. 메모리를 기다리지 않고 읽습니다."
            : "Values 1 to 7 are here already. They are read without waiting for memory.",
        ),
        at(
          "array",
          9,
          1,
          ko
            ? "8번은 다음 줄에 있습니다. 한 번 더 기다리면 또 여덟 개가 옵니다."
            : "Value 8 is in the next line. One more wait brings another eight.",
        ),
        at(
          "array",
          16,
          7,
          ko
            ? "값 열여섯 개를 읽는 동안 메모리를 기다린 것은 두 번입니다."
            : "Sixteen values have been read, with only two waits for memory.",
        ),
      ],
    },
    {
      label: ko ? "흩어진 노드" : "Scattered nodes",
      frames: [
        at(
          "nodes",
          0,
          0,
          ko
            ? "값과 다음 주소를 담은 노드 넷입니다. 하나가 16바이트이고 서로 다른 줄에 놓였습니다."
            : "Four nodes, each with a value and the next address. One takes 16 bytes, all in different lines.",
        ),
        at(
          "nodes",
          1,
          1,
          ko
            ? "첫 노드를 읽습니다. 줄을 통째로 가져왔지만 쓸 것은 노드 하나뿐입니다."
            : "The first node is read. A whole line has come, but only one node of it is of any use.",
        ),
        at(
          "nodes",
          2,
          1,
          ko
            ? "다음 노드는 다른 줄에 있어 또 기다립니다. 주소가 앞 노드에 있으니 미리 가져올 수도 없습니다."
            : "The next node is in another line. Its address was in the first node, so it could not be fetched early.",
        ),
        at(
          "nodes",
          4,
          2,
          ko
            ? "노드 넷에 네 번을 기다렸습니다. 앞의 배열이라면 값 네 개는 한 번에 왔을 것입니다."
            : "Four nodes, four waits. In the array from before, four values would have come in one go.",
        ),
      ],
    },
  ];
}

export function describe(s: CacheState): string {
  const what = s.kind === "array" ? "array values" : "nodes";
  return `${s.read} ${what} read, ${s.waits} waits for memory, lines in cache: ${s.loaded.join(" ") || "none"}`;
}
