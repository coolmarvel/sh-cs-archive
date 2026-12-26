// 목차 트리의 펼침 규칙 (ADR-0012). 주제(맨 위 단계)는 펼치고 그 아래 묶음은 접되, 지금 페이지까지 가는 길은 펼친다.
// 사용자가 상자를 누른 묶음은 그 뜻을 따른다. 다만 지금 페이지의 길에 든 묶음을 접은 뜻은 그 페이지에서만 지키고,
// 다른 페이지로 가면 새 길이 다시 펼쳐진다. 자바로 치면 "기본값을 계산하는 메서드 + 사용자가 덮어쓴 값을 담은 Map" 이다.

/** 트리 마디의 모양 (목차 부품의 NavNode 가 이 모양을 따른다). 접고 펼치는 묶음만 key 가 있다 */
export type TreeShape =
  | { kind: "group"; key: string; href: string; children: readonly TreeShape[] }
  | { kind: "lesson"; href: string };

/** 사용자가 누른 상자: 펼쳤는지, 어느 페이지에서 눌렀는지 */
export type Toggles = Readonly<Record<string, { open: boolean; at: string }>>;

/** 지금 페이지까지 가는 길에 든 묶음 key. 지금 페이지가 주제나 묶음이면 그 마디도 넣는다 */
export function pathKeys(nodes: readonly TreeShape[], pathname: string): Set<string> {
  const out = new Set<string>();
  const walk = (node: TreeShape, trail: readonly string[]): boolean => {
    if (node.href === pathname) {
      for (const k of trail) out.add(k);
      if (node.kind === "group") out.add(node.key);
      return true;
    }
    if (node.kind === "lesson") return false;
    return node.children.some((child) => walk(child, [...trail, node.key]));
  };
  nodes.some((node) => walk(node, []));
  return out;
}

/** 묶음이 펼쳐져 있는가. depth 는 주제가 0 */
export function isExpanded(
  key: string,
  depth: number,
  onPath: ReadonlySet<string>,
  toggles: Toggles,
  pathname: string,
): boolean {
  const t = toggles[key];
  const path = onPath.has(key);
  if (t && (!path || t.at === pathname)) return t.open;
  return depth === 0 || path;
}

/** 상자를 누른 뒤의 Toggles (지금 보이는 상태를 뒤집는다) */
export function toggled(
  toggles: Toggles,
  key: string,
  expandedNow: boolean,
  pathname: string,
): Toggles {
  return { ...toggles, [key]: { open: !expandedNow, at: pathname } };
}
