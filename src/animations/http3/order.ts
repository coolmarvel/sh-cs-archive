// 파일 셋의 조각을 한 연결로 받을 때의 차례 (NET-018). 프로그램이 받는 것은 앞에서부터 빈틈없이 온 조각뿐이다.
// TCP 는 연결 하나에 차례가 하나이고, QUIC 은 스트림(파일)마다 차례가 따로다.
import type { Version } from "../first-visit/visit";

export const FILES = ["A", "B", "C"] as const;
export type FileId = (typeof FILES)[number];

/** 보낸 차례대로 늘어놓은 조각. 파일마다 둘이다 */
export const PIECES = FILES.flatMap((file) =>
  [1, 2].map((n) => ({ id: `${file}${n}`, file, n: n - 1 })),
);
export type Piece = (typeof PIECES)[number];

/** 도착한 조각 가운데 프로그램에게 건넬 수 있는 것 */
export function handed(version: Version, here: ReadonlySet<string>): Piece[] {
  const row = (pieces: readonly Piece[]) => {
    const gap = pieces.findIndex(({ id }) => !here.has(id));
    return gap < 0 ? pieces : pieces.slice(0, gap);
  };
  return version === "h2"
    ? [...row(PIECES)]
    : FILES.flatMap((file) => row(PIECES.filter((piece) => piece.file === file)));
}

/** 두 조각을 모두 건네받은 파일 */
export const done = (pieces: readonly Piece[]) =>
  FILES.filter((file) => pieces.filter((piece) => piece.file === file).length === 2);
