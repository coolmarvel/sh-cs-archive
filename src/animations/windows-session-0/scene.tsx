"use client";

// 세션 0 (OS-009). 구역 하나가 세션 하나다. 밝은 구역이 모니터에 보이는 세션이고 이름 옆에 그렇게 적는다.
// 첫 시나리오: 왼쪽(좁은 화면은 위)이 세션 0, 오른쪽(아래)이 세션 1. 둘째 시나리오: 세션 셋이 나란하다.
import { Block, ScenePlayer, Wire, Zone, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  describe,
  scenarios,
  visible,
  type PeopleState,
  type SessionState,
  type WindowState,
} from "./frames";

const SHOWN = { ko: "모니터에 보임", en: "on the monitor" };

function Window({ s, v, ko }: { s: WindowState; v: StageView; ko: boolean }) {
  const shown = visible(s) === 1;
  const zero = {
    x: v.pick(212, 200),
    y: v.pick(270, 108),
    w: v.pick(330, 372),
    h: v.pick(420, 188),
  };
  const one = {
    x: v.pick(676, 200),
    y: v.pick(270, 336),
    w: v.pick(480, 372),
    h: v.pick(420, 232),
  };
  const box = { w: v.pick(192, 156), h: v.pick(92, 62) };
  const service = { x: v.pick(212, 106), y: v.pick(190, 118) };
  const dialog0 = { x: v.pick(212, 290), y: v.pick(370, 118) };
  const helper = { x: v.pick(554, 106), y: v.pick(190, 300) };
  const dialog1 = { x: v.pick(554, 106), y: v.pick(370, 394) };
  const helped = s.dialog === 1;
  // 도우미가 나타나면 내 프로그램은 옆으로 비켜선다
  const mine = helped ? v.pick(784, 290) : one.x;
  const apps = [
    { key: "explorer", label: ko ? "탐색기" : "Explorer", x: mine, y: v.pick(190, 300) },
    { key: "notepad", label: ko ? "메모장" : "Notepad", x: mine, y: v.pick(370, 394) },
  ];
  const dialog = s.dialog === 0 ? dialog0 : dialog1;
  const size = v.pick(24, 17);
  return (
    <>
      <Zone
        key="zero"
        {...zero}
        label={ko ? "세션 0" : "session 0"}
        tone="violet"
        size={v.pick(22, 15)}
      />
      <Zone
        key="one"
        {...one}
        label={
          shown
            ? `${ko ? "세션 1" : "session 1"} (${SHOWN[ko ? "ko" : "en"]})`
            : ko
              ? "아직 로그인 화면"
              : "logon screen"
        }
        tone="active"
        on={shown}
        size={v.pick(22, 15)}
      />
      {s.dialog === 0 ? (
        <Wire
          key="opens0"
          from={
            v.narrow
              ? { x: service.x + box.w / 2 + 10, y: service.y }
              : { x: service.x, y: service.y + box.h / 2 + 14 }
          }
          to={
            v.narrow
              ? { x: dialog0.x - box.w / 2 - 6, y: dialog0.y }
              : { x: dialog0.x, y: dialog0.y - box.h / 2 - 18 }
          }
          tone={s.stuck ? "danger" : "focus"}
          active={!s.stuck}
          broken={s.stuck}
          arrow
        />
      ) : null}
      {helped ? (
        <Wire
          key="sends"
          from={
            v.narrow
              ? { x: service.x, y: service.y + box.h / 2 + 10 }
              : { x: service.x + box.w / 2 + 20, y: service.y }
          }
          to={
            v.narrow
              ? { x: helper.x, y: helper.y - box.h / 2 - 13 }
              : { x: helper.x - box.w / 2 - 12, y: helper.y }
          }
          tone="focus"
          active
          arrow
        />
      ) : null}
      {helped ? (
        <Wire
          key="opens1"
          from={{ x: helper.x, y: helper.y + box.h / 2 + v.pick(14, 9) }}
          to={{ x: dialog1.x, y: dialog1.y - box.h / 2 - v.pick(18, 13) }}
          tone="done"
          active
          arrow
        />
      ) : null}
      <Block
        key="service"
        {...service}
        {...box}
        size={size}
        mono={false}
        label={ko ? "서비스" : "the service"}
        sub={s.stuck ? (ko ? "대답을 기다림" : "waits for an answer") : ko ? "도는 중" : "running"}
        tone={s.stuck ? "danger" : "done"}
        lift={s.stuck}
      />
      {shown
        ? apps.map((a) => (
            <Block
              key={a.key}
              x={a.x}
              y={a.y}
              {...box}
              size={size}
              mono={false}
              label={a.label}
              tone="active"
            />
          ))
        : null}
      {helped ? (
        <Block
          key="helper"
          {...helper}
          {...box}
          size={size}
          mono={false}
          label={ko ? "작은 프로그램" : "small program"}
          sub={ko ? "서비스의 말을 받음" : "hears the service"}
          tone="active"
          lift
        />
      ) : null}
      {s.dialog !== null ? (
        <Block
          key={`dialog${s.dialog}`}
          {...dialog}
          {...box}
          size={size}
          mono={false}
          label={ko ? "다시 켤까요?" : "Restart now?"}
          sub={ko ? "[확인]" : "[OK]"}
          tone={s.dialog === 0 ? "ghost" : "focus"}
          lift={s.dialog === 1}
        />
      ) : null}
    </>
  );
}

function People({ s, v, ko }: { s: PeopleState; v: StageView; ko: boolean }) {
  const zone = { w: v.pick(284, 372), h: v.pick(400, 138) };
  const at = (id: number) => ({
    x: v.pick(v.cx + (id - 1) * 304, v.cx),
    y: v.pick(v.cy, 82 + id * 148),
  });
  const box = { w: v.pick(214, 160), h: v.pick(92, 58) };
  const spot = (id: number, i: 0 | 1) => ({
    x: at(id).x + v.pick(0, (i ? 1 : -1) * 90),
    y: at(id).y + v.pick(i ? 98 : -48, 16),
  });
  const size = v.pick(24, 17);
  const shown = SHOWN[ko ? "ko" : "en"];
  const programs: Record<"sh" | "kim", readonly string[]> = ko
    ? { sh: ["메모장", "음악"], kim: ["탐색기", "그림판"] }
    : { sh: ["Notepad", "music"], kim: ["Explorer", "Paint"] };
  return (
    <>
      <Zone
        key="zero"
        {...at(0)}
        {...zone}
        label={ko ? "세션 0" : "session 0"}
        tone="violet"
        size={v.pick(20, 14)}
      />
      {([1, 2] as const).map((id) => {
        const p = s.people.find((q) => q.id === id);
        const name = ko ? `세션 ${id}` : `session ${id}`;
        return (
          <Zone
            key={`zone${id}`}
            {...at(id)}
            {...zone}
            label={
              !p
                ? ko
                  ? `${name} 없음`
                  : `no ${name}`
                : s.shown === id
                  ? `${name} (${shown})`
                  : name
            }
            tone={p ? "active" : "idle"}
            on={s.shown === id}
            size={v.pick(20, 14)}
          />
        );
      })}
      {([0, 1] as const).map((i) => (
        <Block
          key={`service${i}`}
          {...spot(0, i)}
          {...box}
          size={size}
          mono={false}
          label={ko ? ["인쇄 서비스", "이름 찾기"][i] : ["print service", "name lookup"][i]}
          sub={ko ? "도는 중" : "running"}
          tone="done"
          lift={s.look === 0}
        />
      ))}
      {s.people.flatMap((p) =>
        programs[p.name].map((label, i) => (
          <Block
            key={`${p.name}${i}`}
            {...spot(p.id, i as 0 | 1)}
            {...box}
            size={size}
            mono={false}
            label={label}
            sub={ko ? `${p.name} 의 프로그램` : `started by ${p.name}`}
            tone="active"
            lift={s.look === p.id}
          />
        )),
      )}
    </>
  );
}

export function WindowsSession0Scene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "서비스가 사는 세션 0" : "Session 0, where services live"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: SessionState, v) => (s.kind === "window" ? Window({ s, v, ko }) : People({ s, v, ko }))}
    </ScenePlayer>
  );
}
