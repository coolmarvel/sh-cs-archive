"use client";

// 출력이 두 번 나오는 까닭 (OS-019): 프로세스 넷을 2x2 로 놓고 오른쪽(좁으면 아래)에 out.txt 나 터미널을 둔다.
// 프로세스 카드의 "버퍼" 줄에 x 가 남아 있다가, 끝날 때 x 한 줄이 그 카드에서 출력 칸으로 날아간다.
import { Block, Card, ScenePlayer, Wire, Zone, cardHeight, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type BufferState, type BufProc } from "./frames";

const TONE: Record<number, Tone> = { 100: "active", 200: "teal", 300: "teal", 400: "violet" };

export function ForkAndStdioBuffersScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "printf 한 번, fork 두 번, 출력은 몇 줄?" : "One printf, two forks: how many lines?"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: BufferState, v) => {
        const slot: Record<number, { x: number; y: number }> = {
          100: { x: v.pick(200, 104), y: v.pick(165, 92) },
          200: { x: v.pick(480, 296), y: v.pick(165, 92) },
          300: { x: v.pick(200, 104), y: v.pick(385, 232) },
          400: { x: v.pick(480, 296), y: v.pick(385, 232) },
        };
        const size = v.pick(22, 14);
        const cardW = v.pick(236, 170);
        const h = cardHeight(2, size, true);
        const out = v.pick({ x: 770, y: 275, w: 210, h: 350 }, { x: 200, y: 375, w: 376, h: 130 });
        // 줄은 위에서부터 쌓는다(좁은 캔버스는 가운데부터 옆으로). 터미널 시나리오는 한 줄뿐이다
        const total = s.sink === "file" ? 4 : 1;
        const linePos = (i: number) =>
          v.pick(
            { x: out.x, y: out.y - out.h / 2 + 96 + i * 64 },
            { x: out.x + (i - (total - 1) / 2) * 86, y: out.y + 12 },
          );
        const byPid = new Map(s.procs.map((p) => [p.pid, p]));
        const edge = (from: number, to: number) => {
          const a = slot[from];
          const b = slot[to];
          const across = a.y === b.y;
          return across
            ? {
                from: { x: a.x + cardW / 2 + v.pick(12, 4), y: a.y },
                to: { x: b.x - cardW / 2 - 2, y: b.y },
              }
            : {
                from: { x: a.x, y: a.y + h / 2 + 4 },
                to: { x: b.x, y: b.y - h / 2 - v.pick(12, 8) },
              };
        };
        const card = (p: BufProc) => {
          const lit = s.focus.includes(p.pid) && s.event !== "sum";
          const hasText = p.buffer.length > 0;
          return (
            <Card
              key={`p${p.pid}`}
              x={slot[p.pid].x}
              y={slot[p.pid].y}
              w={cardW}
              size={size}
              tone={TONE[p.pid]}
              from={p.pid === 100 ? undefined : slot[p.ppid]}
              lift={lit}
              dim={!p.alive && s.event !== "sum"}
              title={`PID ${p.pid}`}
              rows={[
                {
                  name: ko ? "버퍼" : "buffer",
                  value: hasText ? "x" : ko ? "(빔)" : "(empty)",
                  mono: hasText,
                  tone:
                    hasText && (s.event === "printf" || s.event === "fork") && lit
                      ? "focus"
                      : undefined,
                },
                {
                  name: ko ? "상태" : "state",
                  value: p.alive ? (ko ? "실행 중" : "running") : ko ? "끝남" : "ended",
                  mono: false,
                  tone: !p.alive && lit ? "done" : undefined,
                },
              ]}
            />
          );
        };
        const tree: [number, number][] = [
          [100, 200],
          [100, 300],
          [200, 400],
        ];
        return (
          <>
            <Zone
              key="out"
              x={out.x}
              y={out.y}
              w={out.w}
              h={out.h}
              label={s.sink === "file" ? "out.txt" : ko ? "터미널" : "Terminal"}
              size={v.pick(20, 14)}
              on={s.event === "exit" || s.event === "flush"}
            />
            {tree.map(([a, b]) =>
              byPid.has(a) && byPid.has(b) ? (
                <Wire
                  key={`t${a}-${b}`}
                  {...edge(a, b)}
                  arrow
                  active={s.event === "fork" && s.focus.includes(b)}
                  dim={s.event !== "fork"}
                />
              ) : null,
            )}
            {s.procs.map(card)}
            {s.lines.map((line, i) => (
              <Block
                key={`line${i}`}
                {...linePos(i)}
                w={v.pick(150, 70)}
                h={v.pick(44, 40)}
                depth={v.pick(8, 6)}
                tone="focus"
                lift={s.event !== "sum" && s.focus.includes(line.by)}
                label={line.text}
                size={v.pick(24, 18)}
                from={slot[line.by]}
              />
            ))}
          </>
        );
      }}
    </ScenePlayer>
  );
}
