"use client";

// 프로그램이 프로그램을 띄울 때 (OS-005). 첫 시나리오는 왼쪽(좁은 화면은 위)이 부탁한 이름, 오른쪽(아래)이 여섯 곳이다.
// 둘째 시나리오는 이름을 친 곳, 폴더들, App Paths 등록표, 결과를 잇는다.
import { Block, ScenePlayer, Wire, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  describe,
  knowsRegister,
  looked,
  opens,
  PLACES,
  scenarios,
  withExe,
  type Place,
  type RegisterState,
  type SixState,
} from "./frames";

function Six({ s, v, ko }: { s: SixState; v: StageView; ko: boolean }) {
  const names: Record<Place, [string, string]> = {
    app: ["C:\\app", ko ? "main.exe 가 든 폴더" : "folder of main.exe"],
    current: ["C:\\work", ko ? "지금 폴더" : "current folder"],
    system32: ["C:\\Windows\\System32", ko ? "시스템 폴더" : "system folder"],
    system: ["C:\\Windows\\System", ko ? "옛 시스템 폴더" : "old system folder"],
    windows: ["C:\\Windows", ko ? "윈도우 폴더" : "Windows folder"],
    path: ["C:\\one;C:\\two", ko ? "PATH 의 폴더들" : "folders of PATH"],
  };
  const parent = v.pick({ x: 142, y: 126 }, { x: 74, y: 50 });
  const asked = v.pick({ x: 142, y: 270 }, { x: 200, y: 50 });
  const full = v.pick({ x: 142, y: 414 }, { x: 326, y: 50 });
  const w = v.pick(184, 104);
  const h = v.pick(70, 48);
  const row = (i: number) => v.pick(75 + i * 78, 124 + i * 55);
  const link = (
    key: string,
    a: { x: number; y: number },
    b: { x: number; y: number },
    on: boolean,
  ) => (
    <Wire
      key={key}
      from={v.pick({ x: a.x, y: a.y + 42 }, { x: a.x + 59, y: a.y })}
      to={v.pick({ x: b.x, y: b.y - 50 }, { x: b.x - 54, y: b.y })}
      tone="violet"
      active={on}
      dim={!on}
      arrow
    />
  );
  return (
    <>
      <Block
        key="parent"
        {...parent}
        w={w}
        h={h}
        size={v.pick(22, 14)}
        label="main.exe"
        sub={ko ? "띄우는 쪽" : "asks for it"}
        tone="active"
      />
      {link("ask", parent, asked, !s.full)}
      <Block
        key="asked"
        {...asked}
        w={w}
        h={h}
        size={v.pick(22, 14)}
        label={s.name}
        sub={ko ? "부탁한 이름" : "name given"}
        tone="violet"
      />
      {link("full", asked, full, s.full && s.passed === 0)}
      <Block
        key={`full${s.full}`}
        {...full}
        w={w}
        h={h}
        size={v.pick(22, 14)}
        label={s.full ? withExe(s.name) : undefined}
        sub={s.full ? (ko ? "찾을 이름" : "name to find") : undefined}
        tone={s.full ? "violet" : "ghost"}
        lift={s.full && s.passed === 0}
      />
      {PLACES.map((place, i) => {
        const seen = i < s.passed;
        const now = seen && i >= s.passed - s.fresh;
        const run = s.run === place;
        const file = s.files[place];
        const tone: Tone = run ? "done" : now ? "active" : "dark";
        return [
          <Block
            key={place}
            x={v.pick(486, 134)}
            y={row(i)}
            w={v.pick(318, 226)}
            h={v.pick(54, 42)}
            depth={v.pick(8, 5)}
            size={v.pick(19, 13.5)}
            label={names[place][0]}
            sub={`${i + 1}. ${names[place][1]}`}
            tone={tone}
            lift={run}
            dim={s.run !== null && !seen}
          />,
          <Block
            key={`${place}file${file ?? seen}`}
            x={v.pick(790, 320)}
            y={row(i)}
            w={v.pick(210, 120)}
            h={v.pick(54, 42)}
            depth={v.pick(8, 5)}
            size={v.pick(19, 13.5)}
            mono={Boolean(file)}
            label={file ?? (seen ? (ko ? "없음" : "nothing") : undefined)}
            sub={
              run
                ? ko
                  ? "실행"
                  : "runs"
                : file && seen
                  ? ko
                    ? "다른 이름"
                    : "another name"
                  : undefined
            }
            tone={run ? "done" : file ? "idle" : "ghost"}
            lift={run}
            dim={s.run !== null ? !run : !file && !now}
          />,
        ];
      })}
    </>
  );
}

function Register({ s, v, ko }: { s: RegisterState; v: StageView; ko: boolean }) {
  const who = {
    cmd: ko ? "명령 프롬프트" : "Command Prompt",
    run: ko ? "실행 창" : "Run box",
    start: ko ? "명령 프롬프트의 start" : "start in the Command Prompt",
  }[s.who];
  const asker = v.pick({ x: 168, y: 270 }, { x: 200, y: 66 });
  const folders = v.pick({ x: 484, y: 166 }, { x: 200, y: 172 });
  const register = v.pick({ x: 484, y: 374 }, { x: 200, y: 278 });
  const result = v.pick({ x: 798, y: 270 }, { x: 200, y: 390 });
  const reads = knowsRegister(s.who);
  const seen = looked(s);
  const open = opens(s);
  const first = seen[0] === "folders";
  const inFolders = seen.includes("folders");
  const inRegister = seen.includes("register");
  const w = v.pick(256, 300);
  const h = v.pick(94, 66);
  return (
    <>
      {first ? (
        <Wire
          key={`first${s.who}`}
          from={v.pick({ x: asker.x + 140, y: asker.y - 20 }, { x: 200, y: asker.y + 40 })}
          to={v.pick({ x: folders.x - 134, y: folders.y + 12 }, { x: 200, y: folders.y - 45 })}
          tone="active"
          active={!inRegister}
          arrow
        />
      ) : (
        <Wire
          key={`first${s.who}`}
          from={v.pick({ x: asker.x + 140, y: asker.y + 20 }, { x: 32, y: asker.y })}
          bend={v.pick(undefined, [
            { x: 16, y: asker.y },
            { x: 16, y: register.y },
          ])}
          to={v.pick({ x: register.x - 134, y: register.y - 12 }, { x: 36, y: register.y })}
          tone="active"
          active={!open}
          arrow
        />
      )}
      {first ? (
        <Wire
          key={`next${s.who}`}
          from={v.pick({ x: folders.x, y: folders.y + 58 }, { x: 200, y: folders.y + 40 })}
          to={v.pick({ x: register.x, y: register.y - 64 }, { x: 200, y: register.y - 45 })}
          tone={reads ? "active" : "idle"}
          active={inRegister}
          broken={!reads}
          dim={!inRegister}
          arrow
        />
      ) : null}
      {reads ? (
        <Wire
          key={`result${s.who}${open}`}
          from={v.pick({ x: register.x + 144, y: register.y - 12 }, { x: 200, y: register.y + 40 })}
          to={v.pick({ x: result.x - 120, y: result.y + 24 }, { x: 200, y: result.y - 43 })}
          tone={open ? "done" : "idle"}
          active={open}
          dim={!open}
          arrow
        />
      ) : (
        <Wire
          key="missing"
          from={v.pick({ x: folders.x + 144, y: folders.y + 12 }, { x: 368, y: folders.y })}
          bend={v.pick(undefined, [
            { x: 384, y: folders.y },
            { x: 384, y: result.y },
          ])}
          to={v.pick({ x: result.x - 120, y: result.y - 24 }, { x: 364, y: result.y })}
          tone="danger"
          active
          arrow
        />
      )}
      <Block
        key={`asker${s.who}`}
        {...asker}
        w={v.pick(252, 300)}
        h={h}
        size={v.pick(26, 18)}
        label={s.typed}
        sub={who}
        tone="violet"
      />
      <Block
        key="folders"
        {...folders}
        w={w}
        h={h}
        size={v.pick(20, 15)}
        mono={false}
        label={ko ? "폴더에서 찾기" : "look in the folders"}
        sub={
          inFolders ? (ko ? "없음" : "nothing") : ko ? "등록표에 없을 때" : "only if not registered"
        }
        tone={inFolders && !inRegister ? "active" : "dark"}
        dim={!inFolders}
      />
      <Block
        key="register"
        {...register}
        w={w}
        h={h}
        size={v.pick(20, 15)}
        mono={false}
        label={ko ? "App Paths 등록표" : "App Paths register"}
        sub={
          open
            ? ko
              ? "excel.exe 의 자리"
              : "where excel.exe is"
            : reads
              ? undefined
              : ko
                ? "보지 않는다"
                : "not looked at"
        }
        tone={open ? "done" : inRegister ? "active" : "dark"}
        lift={open}
        dim={!reads}
      />
      <Block
        key={`end${open}${reads}`}
        {...result}
        w={v.pick(218, 300)}
        h={v.pick(94, 62)}
        size={v.pick(22, 15)}
        mono={false}
        label={
          open
            ? ko
              ? "엑셀이 열린다"
              : "Excel opens"
            : reads
              ? undefined
              : ko
                ? "찾을 수 없다"
                : "not recognized"
        }
        tone={open ? "done" : reads ? "ghost" : "danger"}
        lift={open}
      />
    </>
  );
}

export function CreateprocessSearchOrderScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "프로그램이 프로그램을 찾는 차례" : "How a program looks for a program"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "six" ? Six({ s, v, ko }) : Register({ s, v, ko }))}
    </ScenePlayer>
  );
}
