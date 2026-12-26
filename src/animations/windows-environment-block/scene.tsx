"use client";

// 환경 블록 (OS-005). 상자 하나가 프로세스이고, 안쪽 칸의 색이 곧 그 프로세스가 가진 COLOR 의 값이다.
import { Block, ScenePlayer, Wire, Zone, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type BlockState, type Color, type Process } from "./frames";

const TONE: Record<Color, Tone> = { blue: "active", red: "danger", green: "done" };

/** 프로세스 상자의 가운데 */
function placeOf(v: StageView, kind: BlockState["kind"], key: string) {
  if (kind === "copy")
    return {
      window: v.pick({ x: 216, y: 316 }, { x: 200, y: 160 }),
      first: v.pick({ x: 736, y: 216 }, { x: 106, y: 350 }),
      second: v.pick({ x: 736, y: 416 }, { x: 294, y: 350 }),
    }[key]!;
  return {
    cmd: v.pick({ x: 168, y: 340 }, { x: 106, y: 178 }),
    powershell: v.pick({ x: 468, y: 340 }, { x: 294, y: 178 }),
    helper: v.pick({ x: 792, y: 340 }, { x: 294, y: 356 }),
  }[key]!;
}

/** 이 시나리오에 언젠가 나오는 자식들. 없을 때는 점선 상자로 자리만 보인다 */
const CHILDREN: Record<BlockState["kind"], readonly string[]> = {
  copy: ["first", "second"],
  batch: ["helper"],
};

function ProcessBox({ v, s, p, name }: { v: StageView; s: BlockState; p: Process; name: string }) {
  const at = placeOf(v, s.kind, p.key);
  const now = s.now === p.key;
  return (
    <>
      <Zone
        key={`zone${p.key}`}
        x={at.x}
        y={at.y}
        w={v.pick(264, 172)}
        h={v.pick(154, 118)}
        label={name}
        size={v.pick(19, 13.5)}
        tone={now ? TONE[p.color] : "idle"}
        on={now}
      />
      <Block
        key={`value${p.key}`}
        x={at.x}
        y={at.y + v.pick(20, 15)}
        w={v.pick(212, 138)}
        h={v.pick(64, 48)}
        size={v.pick(24, 16)}
        label={`COLOR=${p.color}`}
        tone={TONE[p.color]}
        lift={now}
      />
    </>
  );
}

export function WindowsEnvironmentBlockScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const names: Record<string, string> = ko
    ? {
        window: "명령 창",
        first: "app1.exe",
        second: "app2.exe",
        cmd: "명령 프롬프트",
        powershell: "PowerShell",
        helper: "자식 명령 프롬프트",
      }
    : {
        window: "command window",
        first: "app1.exe",
        second: "app2.exe",
        cmd: "Command Prompt",
        powershell: "PowerShell",
        helper: "child Command Prompt",
      };
  return (
    <ScenePlayer
      title={ko ? "프로세스마다 따로 가진 목록" : "Every process has its own list"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const wires = s.processes.filter((p) => p.parent !== null);
        return (
          <>
            <Block
              key={`command${s.command}`}
              x={v.cx}
              y={v.pick(s.kind === "copy" ? 76 : 140, 50)}
              w={v.pick(460, 300)}
              h={v.pick(58, 44)}
              size={v.pick(24, 15.5)}
              label={s.command}
              tone="dark"
            />
            {wires.map((p) => {
              const a = placeOf(v, s.kind, p.parent!);
              const b = placeOf(v, s.kind, p.key);
              const born = s.born === p.key;
              return (
                <Wire
                  key={`wire${p.key}`}
                  from={v.pick(
                    { x: a.x + 140, y: a.y + Math.sign(b.y - a.y) * 30 },
                    { x: a.x + Math.sign(b.x - a.x) * 40, y: a.y + 66 },
                  )}
                  to={v.pick({ x: b.x - 140, y: b.y }, { x: b.x, y: b.y - 66 })}
                  tone={born ? TONE[p.color] : "idle"}
                  active={born}
                  dim={!born}
                  arrow
                />
              );
            })}
            {CHILDREN[s.kind]
              .filter((key) => !s.processes.some((p) => p.key === key))
              .map((key) => (
                <Block
                  key={`empty${key}`}
                  {...placeOf(v, s.kind, key)}
                  w={v.pick(264, 172)}
                  h={v.pick(154, 118)}
                  size={v.pick(19, 13.5)}
                  mono={false}
                  label={names[key]}
                  tone="ghost"
                />
              ))}
            {s.processes.map((p) => (
              <ProcessBox key={p.key} v={v} s={s} p={p} name={names[p.key]} />
            ))}
          </>
        );
      }}
    </ScenePlayer>
  );
}
