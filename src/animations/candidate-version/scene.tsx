"use client";

// 저장소가 여럿일 때 뽑히는 판 (OS-023): apt policy 가 찍는 표를 그대로 옮겼다. 별 셋은 깔려 있는 판이다.
// 파랑은 아직 남은 줄, 흐린 줄은 빠진 줄, 초록은 뽑힌 후보, 주황은 방금 점수가 바뀐 줄이다.
import { Block, Board, Pill, scene } from "@/components/stage";
import { describe, scenarios, standing } from "./frames";

export default scene(
  { ko: "저장소마다의 판과 점수, 뽑힌 후보", en: "Versions, scores and the chosen candidate" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const left = standing(s);
    const sorting = s.look !== "all";
    const widths = v.pick([110, 150, 360, 150], [46, 62, 178, 62]);
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(84, 92)}
          w={v.pick(640, 372)}
          h={v.pick(54, 42)}
          size={v.pick(22, s.command.length > 34 ? 13 : 14)}
          label={`$ ${s.command}`}
          tone="dark"
        />
        <Board
          key="table"
          x={v.cx}
          y={v.pick(268, 226)}
          cols={[
            { label: say("깔림", "here"), w: widths[0] },
            { label: say("판", "version"), w: widths[1] },
            { label: say("저장소", "repository"), w: widths[2] },
            { label: say("점수", "score"), w: widths[3] },
          ]}
          rows={s.offers.map((offer) => {
            const stays = left.includes(offer);
            const won = s.look === "winner" && stays;
            const changed = s.changed === offer.source && offer.version !== s.installed;
            return {
              key: `${offer.version}-${offer.source}`,
              cells: [
                offer.version === s.installed ? "***" : "",
                offer.version,
                offer.source,
                String(offer.score),
              ],
              tone: won
                ? s.said && !s.said.ok
                  ? ("danger" as const)
                  : ("done" as const)
                : changed
                  ? ("focus" as const)
                  : sorting && stays
                    ? ("active" as const)
                    : ("idle" as const),
              lift: won || changed,
              dim: sorting && !stays && !changed,
            };
          })}
          slots={4}
          size={v.pick(22, 14)}
        />
        {s.said ? (
          <Pill
            key={`said-${s.said.text}`}
            x={v.cx}
            y={v.pick(444, 352)}
            size={v.pick(21, 14)}
            text={s.said.text}
            mono={false}
            tone={s.said.ok ? "done" : "danger"}
          />
        ) : null}
      </>
    );
  },
);
