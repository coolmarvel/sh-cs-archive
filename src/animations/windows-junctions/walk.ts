// 윈도우가 경로를 짚는 차례 (OS-025). 정션과 심볼릭 링크 레슨이 함께 쓴다.
// 앞에서부터 한 칸씩 짚다가 링크를 만나면, 적힌 경로로 고쳐 쓰고 처음부터 다시 짚는다.
export type Node =
  | { kind: "folder" }
  | { kind: "file"; owner: "mine" | "other" }
  /** 정션과 심볼릭 링크. 드라이브부터 적혀 있으면 전체 경로, 아니면 링크가 놓인 폴더에서 센다 */
  | { kind: "junction" | "symlink"; to: string };
/** 볼륨 하나: 전체 경로마다 놓인 것 */
export type Tree = Readonly<Record<string, Node>>;

export const SEP = "\\";
export const split = (path: string): readonly string[] => path.split(SEP);
export const isFull = (path: string): boolean => /^[A-Z]:/.test(path);

/** 바꾼 경로의 앞에서 그대로 남는 칸의 수. at 은 링크가 놓인 칸(0부터)이다 */
export const kept = (to: string, at: number): number =>
  isFull(to) ? 0 : at - split(to).filter((part) => part === "..").length;
/** at 번째 칸의 링크를 적힌 경로로 고쳐 쓴다 */
export const rewrite = (path: string, at: number, to: string): string =>
  [
    ...split(path).slice(0, kept(to, at)),
    ...split(to).filter((part) => part !== ".."),
    ...split(path).slice(at + 1),
  ].join(SEP);

export interface Walk {
  /** 짚은 경로들. 링크를 만날 때마다 하나씩 는다 */
  paths: readonly string[];
  /** 끝에서 만난 것. 없으면 null 이고 missing 에 끊긴 자리가 남는다 */
  end: Node | null;
  missing: string | null;
}
export function walk(tree: Tree, asked: string): Walk {
  const paths = [asked];
  for (let at = 1; ; at += 1) {
    const path = paths[paths.length - 1];
    const here = split(path)
      .slice(0, at + 1)
      .join(SEP);
    const node: Node | undefined = tree[here];
    if (!node) return { paths, end: null, missing: here };
    if ("to" in node) {
      paths.push(rewrite(path, at, node.to));
      at = 0;
    } else if (here === path) return { paths, end: node, missing: null };
  }
}

/** 폴더의 이름을 바꾸거나 옮긴다. 안에 든 것이 모두 따라가고, 링크에 적힌 경로는 그대로다 */
export const rename = (tree: Tree, from: string, to: string): Tree =>
  Object.fromEntries(
    Object.entries(tree).map(([path, node]) => [
      path === from || path.startsWith(from + SEP) ? to + path.slice(from.length) : path,
      node,
    ]),
  );
