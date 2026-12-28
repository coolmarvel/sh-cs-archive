"use client";

// svchost (OS-009). 첫 시나리오: 등록표, 껍데기 프로세스, 프로세스 목록. DLL 상자는 껍데기 안으로 들어간다.
// 둘째 시나리오: 구역 하나가 프로세스 하나다. 네 서비스가 한 구역에 있을 때와 저마다의 구역에 있을 때를 견준다.
import {
  Block,
  Board,
  Card,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  DLLS,
  HOST,
  LETTERS,
  describe,
  listed,
  processes,
  scenarios,
  type GroupState,
  type LoadState,
} from "./frames";

function Load({ s, v, ko }: { s: LoadState; v: StageView; ko: boolean }) {
  const reg = { x: v.pick(180, 200), y: v.pick(170, 62), w: v.pick(290, 350) };
  const host = {
    x: v.pick(488, 276),
    y: v.pick(270, 206),
    w: v.pick(236, 212),
    h: v.pick(230, 132),
  };
  const dll = s.loaded
    ? { x: host.x, y: host.y + v.pick(26, 20) }
    : { x: v.pick(180, 78), y: v.pick(400, 206) };
  const list = { x: v.pick(790, 200), y: v.pick(270, 374) };
  const reading = s.reads !== null;
  return (
    <>
      <Card
        key="registry"
        {...reg}
        size={v.pick(20, 14)}
        title={ko ? "레지스트리의 Dnscache 키" : "the key Dnscache in the registry"}
        rows={[
          {
            name: "ImagePath",
            value: HOST,
            tone: s.reads === "ImagePath" ? "focus" : undefined,
          },
          {
            name: "ServiceDll",
            value: DLLS.Dnscache,
            tone: s.reads === "ServiceDll" ? "focus" : undefined,
          },
        ]}
      />
      {s.host ? (
        <Block
          key="host"
          {...host}
          size={v.pick(24, 18)}
          label={HOST}
          labelAt="top"
          tone={s.loaded ? "active" : "idle"}
          lift={s.reads === "ImagePath"}
        />
      ) : (
        <Block
          key="nohost"
          {...host}
          size={v.pick(20, 14)}
          mono={false}
          label={ko ? "프로세스 없음" : "no process"}
          tone="ghost"
        />
      )}
      {reading ? (
        <Wire
          key={`read${s.reads}`}
          from={v.narrow ? { x: host.x, y: 112 } : { x: reg.x + reg.w / 2 + 18, y: reg.y }}
          to={
            v.narrow
              ? { x: host.x, y: host.y - host.h / 2 - 14 }
              : { x: host.x - host.w / 2 - 12, y: host.y - 60 }
          }
          tone="focus"
          active
          arrow
        />
      ) : null}
      <Block
        key="dll"
        {...dll}
        w={v.pick(200, 128)}
        h={v.pick(84, 58)}
        size={v.pick(22, 15)}
        label={DLLS.Dnscache}
        sub={ko ? "서비스의 알맹이" : "service code"}
        tone={s.loaded ? "done" : "violet"}
        lift={s.reads === "ServiceDll"}
      />
      <Board
        key="list"
        {...list}
        size={v.pick(20, 15)}
        title={ko ? "프로세스 목록" : "list of processes"}
        slots={3}
        cols={[
          { label: ko ? "파일 이름" : "file name", w: v.pick(148, 170) },
          { label: ko ? "담은 서비스" : "service inside", w: v.pick(120, 150) },
        ]}
        rows={listed(s).map((name, i) => ({
          key: String(i),
          cells: [HOST, name ?? (ko ? "없음" : "none")],
          tone: !name ? "idle" : i === 0 ? "done" : "active",
          lift: s.look && i > 0 === s.others,
        }))}
      />
    </>
  );
}

function Group({ s, v, ko }: { s: GroupState; v: StageView; ko: boolean }) {
  const at = (i: number) =>
    v.narrow
      ? { x: v.cx + (i % 2 ? 1 : -1) * 94, y: i < 2 ? 116 : 292 }
      : { x: spread(v.cx, LETTERS.length, 216, i), y: 246 };
  const box = { w: v.pick(150, 132), h: v.pick(110, 84) };
  const cell = { w: v.pick(200, 178), h: v.pick(240, 166) };
  const all = { x: v.cx, y: v.pick(246, 204), w: v.pick(850, 366), h: v.pick(240, 342) };
  const gone = (name: (typeof LETTERS)[number]) => s.dead.includes(name);
  const n = processes(s.split, s.crash);
  return (
    <>
      {s.split ? (
        LETTERS.map((name, i) => (
          <Zone
            key={`cell${name}`}
            {...at(i)}
            {...cell}
            label={gone(name) ? (ko ? "죽었다" : "dead") : HOST}
            tone={gone(name) ? "danger" : "active"}
            on={gone(name)}
            size={v.pick(20, 15)}
          />
        ))
      ) : (
        <Zone
          key="all"
          {...all}
          label={s.crash ? (ko ? "프로세스가 죽었다" : "the process is dead") : HOST}
          tone={s.crash ? "danger" : "active"}
          on={s.crash !== null}
          size={v.pick(20, 15)}
        />
      )}
      {LETTERS.map((name, i) => {
        const p = at(i);
        const bad = s.crash === name;
        return (
          <Block
            key={name}
            x={p.x}
            y={p.y + v.pick(20, 16)}
            {...box}
            size={v.pick(34, 25)}
            label={name}
            sub={
              bad
                ? ko
                  ? "잘못한 서비스"
                  : "the culprit"
                : gone(name)
                  ? ko
                    ? "함께 멈춤"
                    : "stopped too"
                  : ko
                    ? "도는 중"
                    : "running"
            }
            tone={bad ? "danger" : gone(name) ? "ghost" : "done"}
            lift={bad}
          />
        );
      })}
      <Say
        key="count"
        x={v.cx}
        y={v.pick(436, 420)}
        size={v.pick(26, 18)}
        text={ko ? `도는 프로세스 ${n}개` : `${n} ${n === 1 ? "process" : "processes"} running`}
      />
    </>
  );
}

export function WindowsSvchostScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "껍데기 svchost.exe" : "The shell svchost.exe"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "load" ? Load({ s, v, ko }) : Group({ s, v, ko }))}
    </ScenePlayer>
  );
}
