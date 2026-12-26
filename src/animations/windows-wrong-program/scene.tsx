"use client";

// 이름은 같은데 다른 프로그램 (OS-005). 첫 시나리오는 위가 친 명령, 아래 두 폴더에 같은 이름의 파일이 하나씩 있다.
// 둘째는 위가 명령 줄의 조각, 아래가 디스크의 파일이다. 파랑이 프로그램 이름으로 본 조각, 짙은 것이 넘기는 글자다.
import { Block, Say, ScenePlayer, Wire, Zone, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  describe,
  looksHere,
  PLANTED,
  REAL,
  scenarios,
  type FolderState,
  type QuoteState,
} from "./frames";

function Folders({ s, v, ko }: { s: FolderState; v: StageView; ko: boolean }) {
  const typed = v.pick({ x: 480, y: 112 }, { x: 200, y: 70 });
  const places = [
    {
      key: "here",
      at: v.pick({ x: 250, y: 370 }, { x: 200, y: 228 }),
      name: ko ? "지금 폴더 C:\\Downloads" : "current folder C:\\Downloads",
      note: ko ? "낯선 파일" : "a strange file",
      run: s.shell !== null && looksHere(s.shell),
    },
    {
      key: "system",
      at: v.pick({ x: 710, y: 370 }, { x: 200, y: 370 }),
      name: "C:\\Windows\\System32",
      note: ko ? "윈도우의 것" : "belongs to Windows",
      run: s.shell !== null && !looksHere(s.shell),
    },
  ];
  const shell = {
    cmd: ko ? "명령 프롬프트" : "Command Prompt",
    powershell: "PowerShell",
    guarded: ko ? "변수를 만들어 둔 명령 프롬프트" : "Command Prompt with the variable",
  };
  return (
    <>
      <Block
        key={`typed${s.shell}`}
        {...typed}
        w={v.pick(400, 330)}
        h={v.pick(88, 66)}
        size={v.pick(26, 18)}
        label="hostname"
        sub={s.shell ? shell[s.shell] : ko ? "칠 명령" : "to be typed"}
        tone={s.shell === "powershell" ? "active" : s.shell ? "violet" : "dark"}
      />
      {places.map((p, i) => {
        const skipped = s.shell !== null && !p.run;
        const tone: Tone = p.run ? (i ? "done" : "danger") : "idle";
        return (
          <Zone
            key={p.key}
            {...p.at}
            w={v.pick(400, 330)}
            h={v.pick(170, 118)}
            label={p.name}
            size={v.pick(19, 13.5)}
            tone={skipped ? "idle" : tone}
            on={p.run}
          />
        );
      })}
      {s.shell
        ? places
            .filter((p) => p.run)
            .map((p, i) => (
              <Wire
                key={`wire${s.shell}`}
                from={v.pick(
                  { x: typed.x + Math.sign(p.at.x - typed.x) * 90, y: typed.y + 54 },
                  p.key === "here" ? { x: 200, y: 110 } : { x: 372, y: typed.y },
                )}
                bend={v.pick(
                  undefined,
                  p.key === "here"
                    ? undefined
                    : [
                        { x: 386, y: typed.y },
                        { x: 386, y: p.at.y },
                      ],
                )}
                to={v.pick(
                  { x: p.at.x, y: p.at.y - 90 },
                  p.key === "here" ? { x: 200, y: 166 } : { x: 368, y: p.at.y },
                )}
                tone={p.key === "here" ? "danger" : "done"}
                active
                arrow
                after={i}
              />
            ))
        : null}
      {places.map((p, i) => (
        <Block
          key={`file${p.key}`}
          x={p.at.x}
          y={p.at.y + v.pick(22, 14)}
          w={v.pick(270, 220)}
          h={v.pick(78, 58)}
          size={v.pick(21, 15)}
          label="hostname.exe"
          sub={p.run ? `${p.note}, ${ko ? "실행" : "runs"}` : p.note}
          tone={p.run ? (i ? "done" : "danger") : "idle"}
          lift={p.run}
          dim={s.shell !== null && !p.run}
        />
      ))}
    </>
  );
}

function Quotes({ s, v, ko }: { s: QuoteState; v: StageView; ko: boolean }) {
  const y = v.pick(128, 74);
  const size = v.pick(23, 14);
  const h = v.pick(66, 46);
  const parts = s.quoted
    ? [
        { text: `"${REAL}"`, x: v.pick(376, 152), w: v.pick(420, 224), name: true },
        { text: "one", x: v.pick(706, 328), w: v.pick(150, 74), name: false },
      ]
    : [
        { text: "C:\\my", x: v.pick(242, 72), w: v.pick(152, 84), name: s.at !== null },
        {
          text: "app\\tool.exe",
          x: v.pick(474, 200),
          w: v.pick(236, 136),
          name: s.at !== null && s.at > 0,
        },
        { text: "one", x: v.pick(706, 328), w: v.pick(150, 74), name: false },
      ];
  const files = [
    { path: PLANTED, at: v.pick({ x: 262, y: 404 }, { x: 200, y: 288 }) },
    { path: REAL, at: v.pick({ x: 676, y: 404 }, { x: 200, y: 370 }) },
  ];
  const looked = s.at === null ? null : s.quoted || s.at > 0 ? REAL : PLANTED;
  const last = parts.filter((p) => p.name).at(-1);
  return (
    <>
      {parts.map((p) => (
        <Block
          key={p.text}
          x={p.x}
          y={y}
          w={p.w}
          h={h}
          size={size}
          label={p.text}
          tone={p.name ? "active" : s.at === null ? "idle" : "dark"}
          lift={p.name}
        />
      ))}
      {s.at === null
        ? null
        : parts.map((p) => (
            <Say
              key={`role${p.text}${p.name}`}
              x={p.x}
              y={y + v.pick(62, 42)}
              text={
                p.name ? (ko ? "이름" : "name") : ko ? "넘기는 글자" : v.pick("argument", "arg.")
              }
              size={v.pick(18, 12.5)}
              tone={p.name ? "active" : undefined}
              dim={!p.name}
            />
          ))}
      <Zone
        key="disk"
        x={v.cx}
        y={v.pick(394, 318)}
        w={v.pick(860, 364)}
        h={v.pick(160, 186)}
        label={ko ? "디스크에 있는 파일" : "files on the disk"}
        size={v.pick(19, 13.5)}
        tone="idle"
      />
      {last && looked ? (
        <Wire
          key={`look${s.at}${s.quoted}${s.run}`}
          from={{ x: last.x, y: y + v.pick(80, 56) }}
          to={v.pick(
            { x: files.find((f) => f.path === looked)!.at.x, y: 350 },
            looked === PLANTED ? { x: 100, y: 254 } : { x: 48, y: 370 },
          )}
          bend={v.pick(
            undefined,
            looked === PLANTED
              ? undefined
              : [
                  { x: last.x, y: 200 },
                  { x: 30, y: 200 },
                  { x: 30, y: 370 },
                ],
          )}
          tone={s.run ? (s.run === REAL ? "done" : "danger") : "active"}
          active
          broken={!s.run}
          arrow
        />
      ) : null}
      {files.map((f) => {
        const there = s.disk.includes(f.path);
        const run = s.run === f.path;
        const now = looked === f.path;
        return (
          <Block
            key={`${f.path}${there}`}
            {...f.at}
            w={v.pick(360, 290)}
            h={v.pick(70, 52)}
            size={v.pick(20, 14)}
            label={f.path}
            sub={run ? (ko ? "실행" : "runs") : there ? undefined : ko ? "없음" : "does not exist"}
            tone={run ? (f.path === REAL ? "done" : "danger") : there ? "idle" : "ghost"}
            lift={run}
            dim={s.at !== null && !now}
          />
        );
      })}
    </>
  );
}

export function WindowsWrongProgramScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 이름, 다른 프로그램" : "Same name, different program"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "folder" ? Folders({ s, v, ko }) : Quotes({ s, v, ko }))}
    </ScenePlayer>
  );
}
