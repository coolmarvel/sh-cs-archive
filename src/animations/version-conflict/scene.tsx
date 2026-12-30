"use client";

// 판이 부딪칠 때 (OS-023): 세로줄이 저장소에 있는 판, 가로줄이 이름표 하나다. 파란 칸은 그 이름표에 맞는 판이다.
// 맨 아래 줄이 답이다. 초록은 깔리는 판, 빨강은 까닭이 있어 안 되는 판이다.
import { Block, Pill, Say, scene, type Tone } from "@/components/stage";
import { against, describe, fits, ruleText, scenarios, solve } from "./frames";

export default scene(
  {
    ko: "이름표마다 맞는 판과 모두에게 맞는 판",
    en: "Versions that fit each label, and all of them",
  },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const left = v.pick({ x: 200, w: 300 }, { x: 76, w: 128 });
    const cols = v.pick(
      [
        { x: 514, w: 260 },
        { x: 790, w: 260 },
      ],
      [
        { x: 206, w: 112 },
        { x: 328, w: 112 },
      ],
    );
    const h = v.pick(66, 50);
    const size = v.pick(21, 13.5);
    // 이름표가 하나뿐인 시나리오는 한 줄이 짧다. 위와 아래를 반 줄씩 모은다
    const inset = s.command.includes("bank") ? 0 : v.pick(40, 33);
    const row = (i: number) => v.pick(158, 122) + inset + i * v.pick(80, 66);
    const last = v.pick(410, 334) - inset;
    const answer = s.solved ? solve(s.packs, s.needs, s.candidate) : null;
    const split = s.packs[0].name !== s.packs[1].name;
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(68, 44) + inset}
          w={v.pick(520, 330)}
          h={v.pick(52, 42)}
          size={v.pick(22, 14)}
          label={`$ ${s.command}`}
          tone="dark"
        />
        <Say
          key={`head-${split}`}
          x={left.x}
          y={row(0)}
          text={
            split
              ? say("저장소의 패키지", "in the repository")
              : say("저장소의 libcoin", "libcoin versions")
          }
          size={v.pick(18, 12.5)}
          dim
        />
        {s.packs.map((pack, i) => {
          const chosen = s.candidate === pack.version;
          return (
            <Block
              key={`pack-${pack.name}-${pack.version}`}
              {...cols[i]}
              y={row(0)}
              h={h}
              size={size}
              label={split ? pack.name : pack.version}
              sub={
                split
                  ? pack.version
                  : s.candidate
                    ? chosen
                      ? say("후보", "candidate")
                      : say("후보 아님", "ignored")
                    : undefined
              }
              tone={chosen ? "focus" : "idle"}
              dim={s.candidate !== null && !chosen}
              lift={chosen}
            />
          );
        })}
        {s.needs.flatMap(({ who, rule }, i) => [
          <Block
            key={`need-${i}-${who}-${ruleText(rule)}`}
            {...left}
            y={row(i + 1)}
            h={h}
            size={size}
            label={who}
            sub={ruleText(rule)}
            tone="dark"
            lift={s.reading === who}
          />,
          ...s.packs.map((pack, k) => {
            const ok = fits(rule, pack);
            return (
              <Block
                key={`cell-${i}-${who}-${pack.name}-${pack.version}`}
                {...cols[k]}
                y={row(i + 1)}
                h={h}
                size={v.pick(19, 13)}
                mono={false}
                label={ok ? say("맞음", "fits") : undefined}
                tone={ok ? "active" : "ghost"}
                lift={ok && s.reading === who}
              />
            );
          }),
        ])}
        {s.solved ? (
          <Say
            key="answer"
            x={left.x}
            y={last}
            text={split ? say("깔리는 패키지", "installed") : say("깔리는 판", "installed version")}
            size={v.pick(18, 12.5)}
            dim
          />
        ) : null}
        {s.solved
          ? s.packs.map((pack, k) => {
              const taken = answer?.includes(pack) ?? false;
              const foes = against(s.needs, pack);
              const why = foes.length
                ? say(
                    `${foes[0].who.split(" ")[0]} 에 안 맞음`,
                    `${foes[0].who.split(" ")[0]} disagrees`,
                  )
                : say("후보 아님", "not a candidate");
              const tone: Tone = taken ? "done" : answer ? "ghost" : "danger";
              return (
                <Block
                  key={`answer-${pack.name}-${pack.version}-${tone}`}
                  {...cols[k]}
                  y={last}
                  h={h}
                  size={v.pick(19, 12.5)}
                  mono={false}
                  label={taken ? say("깔린다", "installed") : answer ? undefined : why}
                  tone={tone}
                />
              );
            })
          : null}
        {s.said ? (
          <Pill
            key={`said-${s.said.text}`}
            x={v.cx}
            y={v.pick(482, 402) - inset}
            size={v.pick(20, 13.5)}
            text={s.said.text}
            mono={false}
            tone={s.said.ok ? "done" : "danger"}
          />
        ) : null}
      </>
    );
  },
);
