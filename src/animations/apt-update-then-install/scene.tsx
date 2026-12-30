"use client";

// apt update 는 목록만 받는다 (OS-023): 넓은 화면은 왼쪽이 내 컴퓨터, 오른쪽이 저장소다. 좁은 화면은 위가 저장소, 아래가 내 컴퓨터다.
// 목록은 보라, 파일은 파랑, 깔린 것은 초록. 저장소로 가는 길은 목록을 받는 길과 파일을 받는 길 둘뿐이다.
import { Block, Pill, Say, Wire, Zone, scene } from "@/components/stage";
import { describe, found, scenarios } from "./frames";

export default scene(
  {
    ko: "저장소의 목록, 받아 둔 목록, 깔린 것",
    en: "The repository's list, my list, and what is installed",
  },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const w = v.pick(292, 168);
    const h = v.pick(66, 50);
    const size = v.pick(22, 14);
    const mine = v.pick({ x: 240, y: 288 }, { x: 200, y: 316 });
    const repo = v.pick({ x: 720, y: 288 }, { x: 200, y: 158 });
    const zone = v.pick({ w: 360, h: 300 }, { w: 376, h: 122 });
    const at = (home: { x: number; y: number }, slot: 0 | 1) =>
      v.narrow
        ? { x: home.x + (slot ? 94 : -94), y: home.y + (home === repo ? 26 : 2) }
        : { x: home.x, y: home.y + (slot ? 100 : -28) };
    const spots = [
      { key: "mine-0", ...at(mine, 0), text: say("받아 둔 목록", "my list") },
      { key: "mine-1", ...at(mine, 1), text: say("깔린 것", "installed") },
      { key: "repo-0", ...at(repo, 0), text: say("목록", "list") },
      { key: "repo-1", ...at(repo, 1), text: say("패키지 파일", "package file") },
    ];
    const missing = s.move === "ask" && !found(s);
    const looking = s.move === "look";
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(66, 42)}
          w={v.pick(440, 300)}
          h={v.pick(52, 42)}
          size={v.pick(22, 14)}
          label={`$ ${s.command}`}
          tone="dark"
        />
        <Zone key="mine" {...mine} {...zone} label={say("내 컴퓨터", "My machine")} />
        <Zone key="repo" {...repo} {...zone} label={say("저장소", "Repository")} />
        {s.move === "update" ? (
          <Wire key="road-list" from={at(repo, 0)} to={at(mine, 0)} arrow active tone="violet" />
        ) : null}
        {s.move === "get" ? (
          <Wire key="road-file" from={at(repo, 1)} to={at(mine, 1)} arrow active tone="done" />
        ) : null}
        {missing ? (
          <Wire
            key="road-missing"
            from={at(mine, 1)}
            to={at(repo, 1)}
            active
            broken
            tone="danger"
          />
        ) : null}
        {spots.map(({ key, x, y, text }) => (
          <Say
            key={`name-${key}`}
            x={x}
            y={v.narrow && key.startsWith("mine") ? y + h / 2 + 13 : y - h / 2 - v.pick(15, 11)}
            text={text}
            size={v.pick(17, 12)}
            dim
          />
        ))}
        <Block
          key={`list-${s.list ?? ""}`}
          {...at(mine, 0)}
          w={w}
          h={h}
          size={size}
          from={s.move === "update" ? at(repo, 0) : undefined}
          label={s.list ? `shop ${s.list}` : undefined}
          tone={s.list ? "violet" : "ghost"}
          lift={looking || s.move === "update"}
        />
        <Block
          key={`installed-${missing ? "ask" : (s.installed ?? "")}`}
          {...at(mine, 1)}
          w={w}
          h={h}
          size={size}
          from={s.move === "get" ? at(repo, 1) : undefined}
          label={
            missing ? `shop_${s.asked}.deb ?` : s.installed ? `shop ${s.installed}` : undefined
          }
          tone={missing ? "danger" : s.installed ? "done" : "ghost"}
          lift={s.move === "get" || (looking && s.installed !== null)}
        />
        <Block
          key={`repo-list-${s.repo}`}
          {...at(repo, 0)}
          w={w}
          h={h}
          size={size}
          label={`shop ${s.repo}`}
          tone="violet"
        />
        <Block
          key={`repo-file-${s.repo}`}
          {...at(repo, 1)}
          w={w}
          h={h}
          size={size}
          label={`shop_${s.repo}.deb`}
          tone="active"
        />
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
