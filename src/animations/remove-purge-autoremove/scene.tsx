"use client";

// 지우기 셋 (OS-023). 첫 장면은 shop 의 파일 셋이 명령마다 어떻게 되는지와 dpkg 가 적는 두 글자다.
// 뒤의 두 장면은 이름표로 이어진 패키지들이다: 초록은 시킨 것, 파랑은 따라온 것, 주황은 찾는 것이 없는 것, 빨강은 함께 지워질 것.
import { Block, Pill, scene, type StageView, type Tone } from "@/components/stage";
import type { Name } from "../dependency-closure/frames";
import { packs } from "../dependency-closure/packs";
import {
  PACKS,
  PARTS,
  PATHS,
  describe,
  orphans,
  scenarios,
  type FilesState,
  type PacksState,
  type Part,
} from "./frames";

type Words = (ko: string, en: string) => string;

function files(s: FilesState, v: StageView, say: Words) {
  const kinds: Record<Part, string> = {
    program: say("프로그램", "program"),
    config: say("고쳐 둔 설정", "edited config"),
    data: say("쌓인 자료", "its data"),
  };
  const marks = {
    ii: say("깔려 있음", "installed"),
    rc: say("설정만 남음", "config left"),
    none: say("흔적 없음", "no trace"),
  };
  const row = (i: number) => v.pick(190, 128) + i * v.pick(94, 76);
  const h = v.pick(76, 60);
  return (
    <>
      {PARTS.map((part, i) => {
        const left = s.left.includes(part);
        const touched = s.touched.includes(part);
        return [
          <Block
            key={`file-${part}`}
            x={v.pick(246, 134)}
            y={row(i)}
            w={v.pick(372, 236)}
            h={h}
            size={v.pick(21, 14)}
            label={PATHS[part]}
            sub={kinds[part]}
            tone={left ? "dark" : "ghost"}
            lift={touched && left}
          />,
          <Block
            key={`state-${part}-${left}`}
            x={v.pick(530, 324)}
            y={row(i)}
            w={v.pick(160, 112)}
            h={h}
            size={v.pick(20, 13.5)}
            mono={false}
            label={
              left
                ? touched && s.command.includes("install")
                  ? say("돌아옴", "back")
                  : say("있음", "there")
                : say("지워짐", "gone")
            }
            tone={left ? (touched ? "focus" : "active") : "ghost"}
          />,
        ];
      })}
      <Block
        key={`mark-${s.mark}`}
        x={v.pick(786, v.cx)}
        y={v.pick(row(1), 360)}
        w={v.pick(228, 368)}
        h={v.pick(264, 56)}
        size={v.pick(30, 16)}
        label={s.mark ?? "-"}
        sub={marks[s.mark ?? "none"]}
        tone={s.mark === "ii" ? "active" : s.mark === "rc" ? "focus" : "ghost"}
      />
    </>
  );
}

function graph(s: PacksState, v: StageView, say: Words) {
  const spots: Record<string, { x: number; y: number }> = v.pick(
    {
      shop: { x: 190, y: 280 },
      cart: { x: 470, y: 186 },
      libtext1: { x: 770, y: 186 },
      libcoin1: { x: 770, y: 374 },
    },
    {
      shop: { x: 200, y: 124 },
      cart: { x: 104, y: 228 },
      libtext1: { x: 104, y: 334 },
      libcoin1: { x: 296, y: 334 },
    },
  );
  const lost = s.view === "marks" ? orphans(s.installed, s.asked) : [];
  const here = (name: Name) => s.installed.includes(name);
  const look = (name: Name): { tone: Tone; sub: string } => {
    if (!here(name)) return { tone: "ghost", sub: say("지워짐", "removed") };
    if (s.doomed.includes(name))
      return {
        tone: "danger",
        sub: name === "libcoin1" ? say("지울 것", "to remove") : say("함께 지워짐", "goes too"),
      };
    if (lost.includes(name)) return { tone: "focus", sub: say("닿지 않음", "not reached") };
    return s.asked.includes(name)
      ? { tone: "done", sub: say("시킨 것", "asked for") }
      : { tone: "active", sub: say("따라온 것", "came along") };
  };
  return packs(
    v,
    PACKS.map((name) => ({ name, ...spots[name], ...look(name) })),
    (from, to) =>
      here(from) && here(to)
        ? {
            active: s.doomed.includes(from) && s.doomed.includes(to),
            tone: "danger",
          }
        : null,
  );
}

export default scene(
  {
    ko: "remove, purge, autoremove 가 지우는 것",
    en: "What remove, purge and autoremove take away",
  },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(66, 48)}
          w={v.pick(500, 330)}
          h={v.pick(52, 42)}
          size={v.pick(22, 14)}
          label={`$ ${s.command}`}
          tone="dark"
        />
        {s.view === "files" ? files(s, v, say) : graph(s, v, say)}
        {s.said ? (
          <Pill
            key={`said-${s.said.text}`}
            x={v.cx}
            y={v.pick(476, 416)}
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
