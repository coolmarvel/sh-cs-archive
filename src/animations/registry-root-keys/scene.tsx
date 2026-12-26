"use client";

// 레지스트리의 뿌리 키 (OS-008). 첫 시나리오: 위가 이름 다섯, 아래 두 구역이 실제 나무다. 선이 이름과 자리를 잇는다.
// 둘째 시나리오: 왼쪽이 부른 쪽, 오른쪽이 닿은 가지. 초록은 값이 있는 자리, 빨강은 열었지만 값이 없는 자리다.
import {
  Block,
  Cross,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  ACCOUNTS,
  BRANCH,
  FULL,
  MINE,
  SHARED,
  TARGETS,
  describe,
  found,
  isTree,
  resolve,
  scenarios,
  type Account,
  type CallerState,
  type NamesState,
  type Place,
  type Root,
  type Tree,
} from "./frames";

/** 이름을 놓는 차례. 선이 엇갈리지 않게 제 나무 위에 둔다 */
const ORDER: readonly Root[] = ["HKCC", "HKLM", "HKCR", "HKU", "HKCU"];

function Names({ s, v, ko }: { s: NamesState; v: StageView; ko: boolean }) {
  const top = { y: v.pick(100, 60), w: v.pick(160, 69), h: v.pick(72, 44) };
  const nameX = (r: Root) => spread(v.cx, ORDER.length, v.pick(178, 75), ORDER.indexOf(r));
  const zone: Record<Tree, { x: number; label: string }> = {
    HKLM: {
      x: v.pick(258, 105),
      label: ko ? "HKLM: 이 컴퓨터" : v.narrow ? "HKLM: computer" : "HKLM: this computer",
    },
    HKU: {
      x: v.pick(702, 295),
      label: ko ? "HKU: 사람마다" : v.narrow ? "HKU: each user" : "HKU: each user",
    },
  };
  const area = { y: v.pick(370, 284), w: v.pick(424, 180), h: v.pick(236, 296) };
  const place: Record<Place, { x: number; y: number; w: number; label: string; sub: string }> = {
    profile: {
      ...v.pick({ x: 154, y: 384, w: 186 }, { x: 98, y: 236, w: 142 }),
      label: "SYSTEM\\...\\Current",
      sub: "Hardware Profiles",
    },
    classes: {
      ...v.pick({ x: 360, y: 384, w: 186 }, { x: 103, y: 346, w: 156 }),
      label: "SOFTWARE\\Classes",
      sub: ko ? "모두의 파일 종류" : "file types for all",
    },
    userClasses: {
      ...v.pick({ x: 600, y: 384, w: 186 }, { x: 293, y: 346, w: 156 }),
      label: "...-1001_Classes",
      sub: ko ? "sh 의 파일 종류" : "file types of sh",
    },
    user: {
      ...v.pick({ x: 806, y: 384, w: 186 }, { x: 302, y: 236, w: 142 }),
      label: "S-1-5-21-...-1001",
      sub: ko ? "sh 의 가지" : "the branch of sh",
    },
  };
  const boxH = v.pick(74, 54);
  return (
    <>
      {(["HKLM", "HKU"] as const).map((t) => (
        <Zone
          key={t}
          x={zone[t].x}
          y={area.y}
          w={area.w}
          h={area.h}
          label={zone[t].label}
          size={v.pick(19, 13)}
          tone={s.linked.includes(t) ? "active" : "idle"}
          on={s.linked.includes(t)}
        />
      ))}
      {ORDER.map((r) => {
        const on = s.now.includes(r);
        const known = s.linked.includes(r);
        return (
          <Block
            key={r}
            x={nameX(r)}
            y={top.y}
            w={top.w}
            h={top.h}
            depth={v.pick(10, 5)}
            size={v.pick(24, 15)}
            label={r}
            sub={v.narrow ? undefined : FULL[r].replace("HKEY_", "")}
            tone={!known ? "idle" : isTree(r) ? "active" : "violet"}
            lift={on}
            dim={known && !on && s.now.length > 0}
          />
        );
      })}
      {(Object.keys(place) as Place[]).map((id) => {
        const owner = (Object.keys(TARGETS) as Root[]).find((r) => TARGETS[r].includes(id))!;
        const on = s.now.includes(owner);
        const p = place[id];
        return (
          <Block
            key={id}
            x={p.x}
            y={p.y}
            w={p.w}
            h={boxH}
            depth={v.pick(10, 6)}
            size={v.pick(18, 13)}
            label={p.label}
            sub={p.sub}
            tone={s.linked.includes(owner) ? "violet" : "dark"}
            lift={on}
            dim={!on && s.now.length > 0 && !isTree(s.now[0])}
          />
        );
      })}
      {s.now.flatMap((r) =>
        TARGETS[r].map((t) => {
          const from = { x: nameX(r), y: top.y + top.h / 2 + v.pick(8, 6) };
          const box = place[t as Place];
          // 좁은 화면에서는 구역의 이름과 윗줄 상자를 비켜 곧게 내려간다
          const inner = v.narrow && r === "HKCR" && box;
          const to = isTree(r)
            ? { x: from.x, y: area.y - area.h / 2 - 8 }
            : inner
              ? { x: box.x < v.cx ? 170 : 226, y: box.y - boxH / 2 - 10 }
              : {
                  x: v.narrow ? from.x : box.x + Math.sign(from.x - box.x) * 24,
                  y: box.y - boxH / 2 - 12,
                };
          return (
            <Wire
              key={`${r}${t}`}
              from={inner ? { x: from.x + (box.x < v.cx ? -6 : 6), y: from.y } : from}
              to={to}
              tone={isTree(r) ? "active" : "violet"}
              active
              arrow
            />
          );
        }),
      )}
    </>
  );
}

function Caller({ s, v, ko }: { s: CallerState; v: StageView; ko: boolean }) {
  const who: Record<Account, { name: string; note: string }> = ko
    ? {
        sh: { name: "sh 의 프로그램", note: "계정 sh" },
        system: { name: "서비스", note: "계정 LocalSystem" },
        kim: { name: "kim 의 프로그램", note: "계정 kim" },
      }
    : {
        sh: { name: "sh's program", note: "account sh" },
        system: { name: "a service", note: "account LocalSystem" },
        kim: { name: "kim's program", note: "account kim" },
      };
  const row = (i: number) => v.pick(176 + i * 92, 128 + i * 76);
  const from = { x: v.pick(190, 84), w: v.pick(262, 142), h: v.pick(68, 52) };
  const to = { x: v.pick(700, 288), w: v.pick(404, 196), h: v.pick(68, 52) };
  const shared = { y: v.pick(462, 392) };
  const value = "Color = blue";
  const none = ko ? "값이 없다" : "no value";
  const share = s.asks === SHARED;
  const tone = (path: string, opened: boolean): Tone =>
    s.written.includes(path) ? "done" : opened ? "danger" : "dark";
  return (
    <>
      <Block
        key="asks"
        x={v.cx}
        y={v.pick(76, 48)}
        w={v.pick(420, 264)}
        h={v.pick(56, 42)}
        size={v.pick(23, 15)}
        label={s.asks}
        tone="focus"
        lift
      />
      {ACCOUNTS.map((a, i) => {
        const opened = s.who.includes(a) && !share;
        const path = resolve(MINE, a);
        const good = found(s, a);
        return [
          <Block
            key={a}
            x={from.x}
            y={row(i)}
            w={from.w}
            h={from.h}
            size={v.pick(20, 14)}
            mono={false}
            label={who[a].name}
            sub={who[a].note}
            tone={s.who.includes(a) ? "active" : "idle"}
            dim={!s.who.includes(a)}
          />,
          <Block
            key={`branch${a}`}
            x={to.x}
            y={row(i)}
            w={to.w}
            h={to.h}
            size={v.pick(20, 14)}
            label={`HKU\\${BRANCH[a]}`}
            sub={s.written.includes(path) ? value : opened ? none : undefined}
            tone={tone(path, opened)}
            lift={opened}
            dim={share}
          />,
          opened ? (
            <Wire
              key={`wire${a}`}
              from={{ x: from.x + from.w / 2 + v.pick(20, 12), y: row(i) }}
              to={{ x: to.x - to.w / 2 - v.pick(12, 7), y: row(i) }}
              tone={good ? "done" : "danger"}
              active
              arrow
            />
          ) : null,
          opened && !good ? (
            <Cross
              key={`cross${a}`}
              x={to.x + to.w / 2 - v.pick(4, 4)}
              y={row(i) - to.h / 2 + v.pick(2, 0)}
              r={v.pick(15, 10)}
            />
          ) : null,
          // 좁은 화면에서는 세 선이 한 줄로 뭉치므로 맨 아래에서 하나만 내린다
          share && (!v.narrow || a === "kim") ? (
            <Wire
              key={`shared${a}`}
              from={v.pick(
                { x: from.x + from.w / 2 + 20, y: row(i) },
                { x: from.x, y: row(i) + from.h / 2 + 12 },
              )}
              to={v.pick(
                { x: to.x - to.w / 2 - 12, y: shared.y - 16 + i * 16 },
                { x: from.x, y: shared.y - to.h / 2 - 12 },
              )}
              tone="done"
              active
              arrow
            />
          ) : null,
        ];
      })}
      <Block
        key="shared"
        x={v.pick(to.x, 198)}
        y={shared.y}
        w={v.pick(to.w, 370)}
        h={to.h}
        size={v.pick(20, 14)}
        label={SHARED}
        sub={s.written.includes(SHARED) ? value : undefined}
        tone={s.written.includes(SHARED) ? "done" : "dark"}
        lift={share}
        dim={!share}
      />
    </>
  );
}

export function RegistryRootKeysScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "이름이 가리키는 곳" : "Where the names point"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "names" ? Names({ s, v, ko }) : Caller({ s, v, ko }))}
    </ScenePlayer>
  );
}
