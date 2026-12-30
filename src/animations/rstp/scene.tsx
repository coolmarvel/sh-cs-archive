"use client";

// RSTP (NET-017): 고리로 이은 스위치 셋이 기다리는 대신 이웃에게 묻는다. 선 위의 상자가 주고받는 말(BPDU)이다.
// 포트 칸은 루트 포트와 지정 포트가 열린 것, 예비와 닫힘이 데이터를 나르지 않는 것이다.
import { Board, scene, type Tone } from "@/components/stage";
import { PortTags, roleName, roleWidth, type PortTag } from "../blocked-port/roles";
import { claim } from "../root-bridge/claim";
import { MEASURED as WAITED } from "../stp-waiting/frames";
import { Ring, Words, crossing, ringPlaces, route, type Word } from "../switch-loop/ring-art";
import type { Port } from "../switch-loop/ring";
import { UNDER, describe, scenarios, type Job, type Talk } from "./frames";

export default scene(
  { ko: "RSTP: 기다리지 않고 묻는다", en: "RSTP: asking instead of waiting" },
  { scenarios, describe },
  (s, v, ko) => {
    const at = ringPlaces(v);
    const role = roleName(ko);
    const tag: Record<Job, PortTag> = {
      root: { label: role.root, tone: "active" },
      designated: { label: role.designated, tone: "done" },
      alternate: { label: ko ? "예비" : "alternate", tone: "focus" },
      closed: { label: ko ? "닫힘" : "closed", tone: "danger" },
    };
    const tags = Object.fromEntries(
      Object.entries(s.ports).flatMap(([port, job]) =>
        s.links.includes([...port].sort().join("") as never) ? [[port, tag[job]]] : [],
      ),
    ) as Partial<Record<Port, PortTag>>;
    const say = ({ from, to, what }: Talk): Word =>
      what === "root1" || what === "root2"
        ? claim({ from, to, root: what === "root1" ? 1 : 2 }, ko)
        : {
            id: `${what}-${from}${to}`,
            from,
            to,
            text: what === "proposal" ? (ko ? "제안" : "proposal") : ko ? "동의" : "agreement",
            tone: what === "proposal" ? "violet" : "done",
          };
    const words = s.talk ? [say(s.talk)] : [];
    const long = (n: number) => (ko ? `${n.toFixed(1)}초` : `${n.toFixed(1)} s`);
    return (
      <>
        <Ring
          v={v}
          links={s.links}
          cut={s.cut}
          wish={s.wish}
          lit={[...route(s.way), ...crossing(words)]}
          tones={{
            ...Object.fromEntries(s.way.map((n) => [n, "done" as Tone])),
            ...Object.fromEntries(s.alone.map((h) => [h, "danger" as Tone])),
          }}
        />
        {s.gaps.length ? (
          <Board
            key="gaps"
            {...at.inside}
            size={v.pick(17, 12)}
            mono={false}
            cols={[
              { label: ko ? "끊긴 선" : "Broken", w: v.pick(120, 70) },
              { label: ko ? "기다리기" : "Waiting", w: v.pick(110, 66) },
              { label: "RSTP", w: v.pick(110, 66) },
            ]}
            rows={s.gaps.map((gap, i) => ({
              key: gap,
              cells: [
                gap === "near" ? (ko ? "제 선" : "its own") : ko ? "먼 선" : "far away",
                long(WAITED[gap]),
                ko ? `${UNDER}초 안` : `< ${UNDER} s`,
              ],
              tone: i === s.gaps.length - 1 ? "done" : "dark",
              lift: i === s.gaps.length - 1,
            }))}
          />
        ) : null}
        <PortTags v={v} tags={tags} fresh={s.fresh} />
        <Words v={v} words={words} short={roleWidth(v, tag.closed.label)} />
      </>
    );
  },
);
