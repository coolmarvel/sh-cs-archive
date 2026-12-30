"use client";

// 막을 포트 고르기 (NET-017): 고리로 이은 스위치 셋. 선의 양 끝에 붙은 칸이 포트의 역할이고, 선 옆의 수가 비용이다.
// 고리의 안쪽에는 이번에 견주는 것을 적은 표를 둔다. 나은 줄에 흰 테를 두른다.
import { Board, Say, scene } from "@/components/stage";
import { Ring, Words, asWord, crossing, heardBy, ringPlaces } from "../switch-loop/ring-art";
import { LINKS, endsOf, portOf, type Copy } from "../switch-loop/ring";
import { describe, scenarios } from "./frames";
import { PortTags, roleName, roleTags, roleWidth } from "./roles";

export default scene(
  { ko: "막을 포트 고르기", en: "Choosing the port to block" },
  { scenarios, describe },
  (s, v, ko) => {
    const at = ringPlaces(v);
    const word = (c: Copy) => asWord(c, ko ? "A 의 질문" : v.pick("A's question", "question"));
    const words = s.copies.map(word);
    const about = s.compare?.about;
    const heading =
      typeof about === "string"
        ? ko
          ? `S${about[0]} ${about[0] === "2" ? "와" : "과"} S${about[1]} 사이`
          : `S${about[0]} - S${about[1]} cable`
        : ko
          ? `S${about} 에서 루트로`
          : `S${about} to the root`;
    return (
      <>
        <Ring
          v={v}
          links={LINKS}
          lit={[
            ...(s.tree
              ? LINKS.map(endsOf)
                  .filter(
                    ([a, b]) => ![portOf(a, b), portOf(b, a)].some((p) => s.roles[p] === "blocked"),
                  )
                  .map(([from, to]) => ({
                    from,
                    to,
                    tone: "done" as const,
                    key: `tree-${from}${to}`,
                  }))
              : []),
            ...crossing(words),
            ...heardBy(s.hearing),
          ]}
          tones={{
            1: "active",
            ...Object.fromEntries(s.hearing.map((h) => [h, "active"])),
          }}
          lifted={s.hearing}
          names={{ 1: ko ? "S1 루트" : "S1 root" }}
        />
        {LINKS.map((l) => (
          <Say
            key={`cost-${l}`}
            x={at.middle[l].x + (l === "12" ? -1 : l === "13" ? 1 : 0) * v.pick(18, 9)}
            y={l === "23" ? at.middle[l].y + v.pick(38, 25) : at.middle[l].y - v.pick(58, 34)}
            anchor={l === "12" ? "end" : l === "13" ? "start" : "middle"}
            text={ko ? `비용 ${s.costs[l]}` : `cost ${s.costs[l]}`}
            size={v.pick(17, 12)}
            tone={s.costs[l] === 4 ? undefined : "focus"}
          />
        ))}
        <PortTags v={v} tags={roleTags(ko, s.roles)} fresh={s.fresh} />
        {s.compare ? (
          <Board
            key="compare"
            {...at.inside}
            size={v.pick(17, 12)}
            mono={false}
            cols={[
              { label: heading, w: v.pick(150, 84) },
              { label: ko ? "루트까지" : "Cost", w: v.pick(120, 72) },
              ...(s.compare.rows[0].mac ? [{ label: ko ? "번호" : "MAC", w: v.pick(70, 38) }] : []),
            ]}
            rows={s.compare.rows.map((r, i) => ({
              key: r.name,
              cells: [r.name, r.cost, ...(r.mac ? [String(r.mac)] : [])],
              tone: i === s.compare!.pick ? "active" : "dark",
              lift: i === s.compare!.pick,
            }))}
          />
        ) : null}
        <Words
          v={v}
          words={words}
          lost={s.dropped && word(s.dropped)}
          short={roleWidth(v, roleName(ko).blocked) + v.pick(8, 6)}
        />
      </>
    );
  },
);
