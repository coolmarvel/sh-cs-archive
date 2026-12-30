"use client";

// 설치의 두 걸음 (OS-023): 한 줄이 패키지 하나이고, 왼쪽에서 오른쪽으로 풀기, 차리기, dpkg 가 적는 두 글자다.
// 파랑은 지금 하는 일, 초록은 끝난 일, 빨강은 거절되거나 끊긴 일이다.
import { Block, Pill, Say, Wire, Zone, lay, scene, spread, type Tone } from "@/components/stage";
import { describe, scenarios, type Pack, type Status } from "./frames";

const LETTERS: Record<Status, Tone> = { un: "ghost", iU: "focus", iF: "danger", ii: "done" };

export default scene(
  { ko: "풀고 나서 차리는 설치의 두 걸음", en: "Installing in two steps: unpack, then configure" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const cols = v.pick(lay(v.cx, [236, 196, 196, 104], 42), lay(v.cx, [118, 74, 74, 40], 22));
    const h = v.pick(66, 52);
    const mid = v.pick(286, 232);
    const n = s.packs.length;
    const step = v.pick(92, 76);
    const y = (i: number) => spread(mid + v.pick(16, 14), n, step, i);
    const size = v.pick(20, 12.5);
    const heads = [
      say("패키지", "package"),
      say("풀기", "unpack"),
      say("차리기", "configure"),
      say("상태", "state"),
    ];
    const gap = v.pick(5, 2);
    const edge = (i: number, side: 1 | -1) => cols[i].x + side * (cols[i].w / 2 + gap);
    const cells = (p: Pack, i: number) => {
      const now = s.doing?.name === p.name ? s.doing : null;
      const placed = p.status !== "un";
      const ready = p.status === "ii";
      const failed = now?.step === "configure" && !now.ok;
      const unpack: Tone = now?.step === "unpack" ? "active" : placed ? "done" : "ghost";
      const configure: Tone =
        p.status === "iF" || failed
          ? "danger"
          : now?.step === "configure"
            ? "active"
            : ready
              ? "done"
              : "ghost";
      const told =
        p.status === "iF"
          ? say("끊김", "cut off")
          : failed
            ? say("거절", "refused")
            : ready
              ? say("스크립트 돌림", "script run")
              : undefined;
      return [
        <Wire
          key={`road-${p.name}-0`}
          from={{ x: edge(0, 1), y: y(i) }}
          to={{ x: edge(1, -1), y: y(i) }}
          free
          arrow
          active={placed}
          dim={!placed}
          tone={now?.step === "unpack" ? "active" : "done"}
        />,
        <Wire
          key={`road-${p.name}-1`}
          from={{ x: edge(1, 1), y: y(i) }}
          to={{ x: edge(2, -1), y: y(i) }}
          free
          arrow
          active={configure !== "ghost"}
          dim={configure === "ghost"}
          tone={configure === "ghost" ? "done" : configure}
        />,
        <Block
          key={`name-${p.name}`}
          x={cols[0].x}
          y={y(i)}
          w={cols[0].w}
          h={h}
          size={v.pick(22, 14)}
          label={p.name}
          sub={p.needs ? say(`${p.needs} 필요`, `needs ${p.needs}`) : undefined}
          tone="idle"
          lift={Boolean(now)}
        />,
        <Block
          key={`unpack-${p.name}-${placed}`}
          x={cols[1].x}
          y={y(i)}
          w={cols[1].w}
          h={h}
          size={size}
          mono={false}
          label={placed ? say("파일을 놓음", "files placed") : undefined}
          tone={unpack}
        />,
        <Block
          key={`configure-${p.name}-${told ?? ""}`}
          x={cols[2].x}
          y={y(i)}
          w={cols[2].w}
          h={h}
          size={size}
          mono={false}
          label={told}
          tone={configure}
        />,
        <Block
          key={`state-${p.name}-${p.status}`}
          x={cols[3].x}
          y={y(i)}
          w={cols[3].w}
          h={h}
          size={v.pick(24, 15)}
          label={p.status}
          tone={LETTERS[p.status]}
        />,
      ];
    };
    const zoneH = v.pick(24, 32) + n * step;
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(72, 44)}
          w={v.pick(520, 330)}
          h={v.pick(54, 42)}
          size={v.pick(22, 14)}
          label={`$ ${s.command}`}
          tone="dark"
        />
        <Zone key="table" x={v.cx} y={mid} w={v.pick(880, 388)} h={zoneH} />
        {heads.map((text, i) => (
          <Say
            key={`head-${i}`}
            x={cols[i].x}
            y={mid - zoneH / 2 + v.pick(24, 18)}
            text={text}
            size={v.pick(17, 12)}
            dim
          />
        ))}
        {s.packs.flatMap(cells)}
        {s.said ? (
          <Pill
            key={`said-${s.said.text}`}
            x={v.cx}
            y={v.pick(476, 396)}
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
