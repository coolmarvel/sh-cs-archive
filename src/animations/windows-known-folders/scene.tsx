"use client";

// 알려진 폴더 (OS-003). 첫 시나리오: 위가 윈도우의 목록, 아래 왼쪽이 두 프로그램, 오른쪽이 실제 폴더.
// 둘째 시나리오: 한 줄이 폴더 하나이고, 왼쪽의 물건이 제 폴더로 들어간다.
import {
  Block,
  Board,
  Cross,
  Device,
  ScenePlayer,
  Wire,
  Zone,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  DOCUMENTS,
  FOLDERS,
  ITEMS,
  NEW_DESKTOP,
  OLD_DESKTOP,
  appears,
  describe,
  scenarios,
  target,
  type AskState,
  type Item,
  type PlaceState,
  type Program,
} from "./frames";

function Ask({ s, v, ko }: { s: AskState; v: StageView; ko: boolean }) {
  const programs: { id: Program; name: string; note: string }[] = [
    {
      id: "written",
      name: ko ? "프로그램 A" : "program A",
      note: ko ? "자리를 적어 둠" : "place written in",
    },
    {
      id: "asking",
      name: ko ? "프로그램 B" : "program B",
      note: ko ? "목록에 묻는다" : "asks the list",
    },
  ];
  const moved = s.desktop === NEW_DESKTOP;
  const row = (i: number) => v.pick(334 + i * 104, 246 + i * 92);
  const from = { x: v.pick(196, 78), w: v.pick(250, 126), h: v.pick(74, 54) };
  const to = { x: v.pick(692, 298), w: v.pick(346, 172), h: v.pick(74, 54) };
  // 폴더 줄: 위가 C: 의 자리, 아래가 D: 의 자리
  const places = [OLD_DESKTOP, NEW_DESKTOP];
  return (
    <>
      <Board
        key="list"
        x={v.cx}
        y={v.pick(150, 108)}
        size={v.pick(20, 14)}
        title={ko ? "윈도우의 폴더 목록" : "The list Windows keeps"}
        cols={[
          { label: ko ? "폴더" : "Folder", w: v.pick(200, 112) },
          { label: ko ? "지금 있는 곳" : "Where it is now", w: v.pick(400, 230) },
        ]}
        rows={[
          {
            key: "desktop",
            cells: [ko ? "바탕 화면" : "Desktop", s.desktop],
            tone: s.moved ? "focus" : s.saving.includes("asking") ? "active" : "dark",
            lift: s.moved || s.saving.includes("asking"),
          },
          { key: "documents", cells: [ko ? "문서" : "Documents", DOCUMENTS], tone: "dark" },
        ]}
      />
      {programs.map((p, i) => {
        const on = s.saving.includes(p.id);
        return (
          <Block
            key={p.id}
            x={from.x}
            y={row(i)}
            w={from.w}
            h={from.h}
            size={v.pick(21, 14)}
            mono={false}
            label={p.name}
            sub={p.note}
            tone={on ? (p.id === "written" ? "violet" : "active") : "dark"}
            lift={on}
            dim={s.saving.length > 0 && !on}
          />
        );
      })}
      {places.map((path, i) => {
        const now = path === s.desktop;
        const exists = i === 0 || moved;
        return (
          <Block
            key={path}
            x={to.x}
            y={row(i)}
            w={to.w}
            h={to.h}
            size={v.pick(20, 13)}
            label={path}
            sub={
              !exists
                ? undefined
                : now
                  ? ko
                    ? "지금의 바탕 화면"
                    : "the desktop now"
                  : ko
                    ? "옛 자리"
                    : "the old place"
            }
            tone={!exists ? "ghost" : now ? "done" : "dark"}
          />
        );
      })}
      {programs
        .filter((p) => s.saving.includes(p.id))
        .map((p) => {
          const i = programs.indexOf(p);
          const j = places.indexOf(target(p.id, s.desktop));
          const good = appears(p.id, s.desktop);
          return [
            <Wire
              key={`save${p.id}`}
              from={{ x: from.x + from.w / 2 + v.pick(18, 11), y: row(i) }}
              to={{ x: to.x - to.w / 2 - v.pick(8, 4), y: row(j) + (i === j ? 0 : v.pick(16, 12)) }}
              tone={good ? "done" : "danger"}
              active
              arrow
            />,
            good ? null : (
              <Cross
                key="lost"
                x={to.x + to.w / 2 - v.pick(8, 6)}
                y={row(j) - to.h / 2 + v.pick(2, 0)}
                r={v.pick(16, 11)}
              />
            ),
          ];
        })}
    </>
  );
}

function Place({ s, v, ko }: { s: PlaceState; v: StageView; ko: boolean }) {
  const name: Record<Item, string> = ko
    ? { program: "프로그램", shared: "공용 자료", settings: "내 설정", cache: "캐시" }
    : { program: "program", shared: "shared data", settings: "my settings", cache: "cache" };
  const who: Record<Item, string> = ko
    ? {
        program: "고치려면 관리자 권한",
        shared: "모두가 읽는다",
        settings: "나를 따라다닐 수 있다",
        cache: "이 컴퓨터에만",
      }
    : {
        program: "administrators change it",
        shared: "everybody reads it",
        settings: "may follow me",
        cache: "stays here",
      };
  const row = (i: number) => v.pick([116, 196, 336, 416][i], [74, 134, 232, 292][i]);
  const box = { x: v.pick(520, 200), w: v.pick(456, 350), h: v.pick(58, 44) };
  const chip = { w: v.pick(168, 116), h: v.pick(44, 34) };
  // 좁은 화면에서는 아래쪽 빈자리에 두 줄로 기다린다
  const home = (i: number) =>
    v.pick({ x: 140, y: row(i) }, { x: i % 2 ? 322 : 196, y: i < 2 ? 368 : 408 });
  const inside = (i: number) => ({ x: box.x + box.w / 2 - chip.w / 2 - v.pick(12, 8), y: row(i) });
  const other = v.pick({ x: 854, y: 262 }, { x: 78, y: 386 });
  return (
    <>
      <Zone
        key="everyone"
        x={box.x}
        y={v.pick(142, 94)}
        w={box.w + v.pick(48, 20)}
        h={v.pick(202, 144)}
        label={ko ? "이 컴퓨터의 모두" : "everybody on this computer"}
        size={v.pick(17, 12.5)}
      />
      <Zone
        key="mine"
        x={box.x}
        y={v.pick(362, 252)}
        w={box.w + v.pick(48, 20)}
        h={v.pick(202, 144)}
        label={ko ? "나만" : "only me"}
        size={v.pick(17, 12.5)}
      />
      {ITEMS.map((item, i) => {
        const at = s.placed > i;
        const now = s.placed === i + 1 && !s.elsewhere;
        const follow = s.elsewhere && FOLDERS[item].roams;
        return [
          <Block
            key={`folder${item}`}
            x={box.x}
            y={row(i)}
            w={box.w}
            h={box.h}
            size={v.pick(20, 13.5)}
            align="left"
            label={FOLDERS[item].path}
            sub={who[item]}
            tone={now || follow ? "active" : "dark"}
          />,
          <Block
            key={`item${item}`}
            {...(at ? inside(i) : home(i))}
            w={chip.w}
            h={chip.h}
            depth={v.pick(7, 5)}
            size={v.pick(18, 13)}
            mono={false}
            label={name[item]}
            tone={follow ? "focus" : at ? "done" : "violet"}
            lift={now || follow}
          />,
        ];
      })}
      <Device
        key="other"
        kind="pc"
        x={other.x}
        y={other.y}
        size={v.pick(92, 54)}
        tone={s.elsewhere ? "active" : "idle"}
        label={ko ? "다른 컴퓨터" : v.narrow ? "elsewhere" : "another computer"}
        labelSize={v.pick(17, 12.5)}
      />
      {s.elsewhere ? (
        <>
          <Block
            key="copy"
            x={v.pick(other.x, 262)}
            y={v.pick(412, 386)}
            from={inside(2)}
            w={v.pick(150, 116)}
            h={chip.h}
            depth={v.pick(7, 5)}
            size={v.pick(18, 13)}
            mono={false}
            label={name.settings}
            tone="focus"
            lift
          />
          <Wire
            key="roam"
            from={v.pick({ x: other.x, y: 384 }, { x: 196, y: 386 })}
            to={v.pick({ x: other.x, y: 340 }, { x: 120, y: 386 })}
            tone="focus"
            active
            arrow
          />
        </>
      ) : null}
    </>
  );
}

export function WindowsKnownFoldersScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "폴더의 자리를 묻기, 자료의 자리를 고르기" : "Asking for a folder, choosing a place"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "ask" ? Ask({ s, v, ko }) : Place({ s, v, ko }))}
    </ScenePlayer>
  );
}
