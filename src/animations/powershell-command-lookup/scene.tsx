"use client";

// PowerShell 이 명령을 찾는 차례 (OS-005). 네 칸을 왼쪽부터(좁은 화면은 위부터) 지나고, 아래 줄(좁은 화면은 오른쪽)에
// 그 칸에서 찾은 것이 나온다. 둘째 시나리오에는 PowerShell 이 보지 않는 지금 폴더가 따로 놓인다.
import { Block, Say, ScenePlayer, Wire, Zone, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, KINDS, scenarios, type Kind, type LookupState } from "./frames";

function Lookup({ s, v, ko }: { s: LookupState; v: StageView; ko: boolean }) {
  const names: Record<Kind, [string, string]> = ko
    ? {
        alias: ["별칭", "다른 명령의 별명"],
        function: ["함수", "이름 붙인 명령 몇 줄"],
        cmdlet: ["cmdlet", "PowerShell 의 명령"],
        program: ["바깥 프로그램", "PATH 의 폴더"],
      }
    : {
        alias: ["alias", "nickname"],
        function: ["function", "commands with a name"],
        cmdlet: ["cmdlet", "PowerShell's own"],
        program: ["outside program", "folders of PATH"],
      };
  const folder = s.here !== "none";
  // 지금 폴더가 없는 시나리오는 세로로 조금 내려 가운데를 맞춘다
  const top = v.pick(folder ? 0 : 58, folder ? 0 : 38);
  const at = (i: number) =>
    v.pick({ x: 142 + i * 226, y: 192 + top }, { x: 98, y: 114 + top + i * 62 });
  const under = (i: number) =>
    v.pick({ x: 142 + i * 226, y: 296 + top }, { x: 290, y: 114 + top + i * 62 });
  const stop = s.hit ? KINDS.indexOf(s.hit.kind) : -1;
  const tone = (i: number): Tone =>
    i === stop ? "done" : i < s.passed ? (s.missing && i === 3 ? "danger" : "active") : "dark";
  const here = v.pick({ x: 480, y: 438 }, { x: 200, y: 398 });
  return (
    <>
      <Block
        key={`typed${s.typed}`}
        x={v.cx}
        y={v.pick(78, 42) + top}
        w={v.pick(380, 260)}
        h={v.pick(58, 42)}
        size={v.pick(25, 16)}
        label={s.typed}
        tone={s.here === "run" ? "violet" : "dark"}
      />
      {KINDS.slice(1).map((kind, i) => {
        const a = at(i);
        const b = at(i + 1);
        const on = i + 1 < s.passed;
        return (
          <Wire
            key={`wire${kind}`}
            from={v.pick({ x: a.x + 98, y: a.y }, { x: a.x, y: a.y + 25 })}
            to={v.pick({ x: b.x - 92, y: b.y }, { x: b.x, y: b.y - 27 })}
            tone={on ? "active" : "idle"}
            active={on}
            dim={!on}
            arrow={!v.narrow}
          />
        );
      })}
      {KINDS.map((kind, i) => (
        <Block
          key={kind}
          {...at(i)}
          w={v.pick(176, 162)}
          h={v.pick(74, 46)}
          depth={v.pick(9, 5)}
          size={v.pick(21, 14)}
          mono={false}
          label={names[kind][0]}
          sub={names[kind][1]}
          tone={tone(i)}
          lift={i === stop}
          dim={s.here === "run" || (stop >= 0 && i > stop)}
        />
      ))}
      {KINDS.map((kind, i) => {
        const found = i === stop ? s.hit!.found : null;
        const hidden = s.hidden?.kind === kind ? s.hidden.found : null;
        const seen = i < s.passed && !found;
        return (
          <Block
            key={`${kind}${found ?? hidden ?? seen}`}
            {...under(i)}
            w={v.pick(206, 186)}
            h={v.pick(58, 46)}
            depth={v.pick(8, 5)}
            size={v.pick(18, 13)}
            mono={Boolean(found ?? hidden)}
            label={found ?? hidden ?? (seen ? (ko ? "없음" : "none") : undefined)}
            sub={hidden ? (ko ? "가려짐" : "hidden") : undefined}
            tone={found ? "done" : hidden ? "danger" : "ghost"}
            lift={Boolean(found)}
            dim={!found && !hidden && !seen}
          />
        );
      })}
      {folder ? (
        <>
          <Zone
            key="here"
            x={here.x}
            y={here.y}
            w={v.pick(560, 360)}
            h={v.pick(116, 86)}
            label={ko ? "지금 폴더 C:\\work" : "current folder C:\\work"}
            size={v.pick(18, 13)}
            tone={s.here === "run" ? "done" : "idle"}
            on={s.here === "run"}
          />
          <Block
            key="file"
            x={here.x - v.pick(130, 84)}
            y={here.y + v.pick(16, 12)}
            w={v.pick(200, 140)}
            h={v.pick(54, 40)}
            depth={v.pick(8, 5)}
            size={v.pick(20, 14)}
            label="tool.bat"
            tone={s.here === "run" ? "done" : "idle"}
            lift={s.here === "run"}
          />
          <Say
            key={`note${s.here}`}
            x={here.x + v.pick(120, 82)}
            y={here.y + v.pick(16, 12)}
            text={
              s.here === "run"
                ? ko
                  ? "적은 자리라서 실행"
                  : "runs: written down"
                : ko
                  ? "보지 않는다"
                  : "not looked at"
            }
            size={v.pick(19, 13)}
            tone={s.here === "run" ? "done" : undefined}
          />
        </>
      ) : null}
    </>
  );
}

export function PowershellCommandLookupScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "이름이 지나가는 네 칸" : "Four places a name goes through"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => Lookup({ s, v, ko })}
    </ScenePlayer>
  );
}
