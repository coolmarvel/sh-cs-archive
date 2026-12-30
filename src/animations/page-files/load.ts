// 페이지에 딸린 파일을 언제 찾아 언제 받나 (ms). 찾자마자 청하고, 왕복 한 번이면 온다.

/** 웹 서버까지의 왕복 */
export const RTT = 100;

/** 파일 하나와, 그 이름이 적힌 곳 */
export interface Asset {
  name: string;
  /** 이 파일을 부르는 줄 */
  line: string;
  /** 그 줄이 든 파일. HTML 은 첫 조각이 왔을 때부터 읽으므로 null 이다 */
  inside: string | null;
}

export interface Fetched extends Asset {
  from: number;
  until: number;
}

/** 이름이 든 파일이 다 와야 그 안의 이름을 안다 */
export function load(assets: readonly Asset[]): Fetched[] {
  const done = new Map<string, number>();
  return assets.map((asset) => {
    const from = asset.inside === null ? 0 : done.get(asset.inside)!;
    done.set(asset.name, from + RTT);
    return { ...asset, from, until: from + RTT };
  });
}

/** 연결 하나가 한 일: 여는 중이거나, 몇 번째 파일을 받거나 */
export interface Job {
  file: number | null;
  from: number;
  until: number;
}

/**
 * HTTP/1.1: 연결 하나로는 한 번에 하나씩 받는다. 첫 연결은 페이지를 받느라 열려 있고,
 * 나머지는 여는 데 왕복 둘(TCP, TLS)이 든다. 다음 파일은 먼저 비는 연결이 맡는다.
 */
export function oneAtATime(files: number, limit: number): Job[][] {
  const lines: Job[][] = Array.from({ length: limit }, (_, i) =>
    i ? [{ file: null, from: 0, until: 2 * RTT }] : [],
  );
  for (let file = 1; file <= files; file++) {
    const free = lines.map((jobs) => jobs.at(-1)?.until ?? 0);
    const from = Math.min(...free);
    lines[free.indexOf(from)].push({ file, from, until: from + RTT });
  }
  return lines;
}

export const finished = (lines: readonly (readonly Job[])[]) =>
  Math.max(...lines.flat().map(({ until }) => until));
