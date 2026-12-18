"use client";

// 소켓과 파일 디스크립터 (NET-013): 왼쪽은 프로그램의 번호표, 가운데는 커널. 번호마다 줄이 하나씩 물건에 걸린다.
// 둘째 프로그램이 나오면 첫 프로그램과 커널이 왼쪽으로 비켜 자리를 내준다.
import { Block, Device, ScenePlayer, Wire, Zone, type Point, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type ThingId } from "./frames";

export function SocketDescriptorScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const STD = ko ? ["표준 입력", "표준 출력", "표준 오류"] : ["input", "output", "error"];
  const KIND: Record<ThingId, { name: string; sub: string; tone: Tone }> = {
    tty: { name: ko ? "터미널" : "Terminal", sub: "", tone: "idle" },
    sock1: {
      name: ko ? "소켓" : "Socket",
      sub: ko ? "서버와 통신" : "to a server",
      tone: "active",
    },
    file: { name: ko ? "파일" : "File", sub: "notes.txt", tone: "teal" },
    sock2: {
      name: ko ? "새 소켓" : "New socket",
      sub: ko ? "프로그램 A" : "program A",
      tone: "violet",
    },
    sockB: { name: ko ? "소켓" : "Socket", sub: ko ? "프로그램 B" : "program B", tone: "done" },
  };
  return (
    <ScenePlayer
      title={
        ko ? "소켓은 커널에, 번호는 프로그램에" : "Sockets in the kernel, numbers in the program"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const two = s.b !== null;
        const col = {
          a: v.pick(two ? 158 : 232, two ? 58 : 72),
          kernel: v.pick(two ? 480 : 654, two ? 200 : 264),
          b: v.pick(802, 342),
        };
        const zoneW = {
          program: v.pick(two ? 216 : 290, two ? 92 : 120),
          kernel: v.pick(two ? 340 : 440, two ? 176 : 248),
        };
        const zone = { y: v.cy, h: v.pick(472, 430) };
        const slotY = (fd: number) =>
          v.pick([120, 180, 240, 316, 388], [76, 126, 176, 250, 320])[fd];
        const slotW = v.pick(two ? 168 : 190, two ? 76 : 96);
        const thingY: Record<ThingId, number> = {
          tty: slotY(1),
          sock1: slotY(3),
          sock2: slotY(3),
          file: slotY(4),
          sockB: slotY(4) + v.pick(70, 70),
        };
        const thingW = v.pick(206, two ? 104 : 128);
        const at = (id: ThingId): Point => ({ x: col.kernel, y: thingY[id] });
        const port = (id: ThingId, side: -1 | 1, fd: number): Point =>
          id === "tty"
            ? { x: at(id).x + side * v.pick(52, 34), y: at(id).y + (fd - 1) * v.pick(16, 11) }
            : { x: at(id).x + (side * thingW) / 2, y: at(id).y };
        const lit = (p: "a" | "b", fd: number) =>
          s.now !== null &&
          (s.now.program === p || s.now.program === "both") &&
          s.now.fds.includes(fd);
        const table = (p: "a" | "b", slots: readonly (ThingId | null)[]) => {
          const side = p === "a" ? 1 : -1;
          const x = col[p];
          return [
            <Zone
              key={`zone-${p}`}
              x={x}
              y={zone.y}
              w={zoneW.program}
              h={zone.h}
              label={ko ? `프로그램 ${p.toUpperCase()}` : `Program ${p.toUpperCase()}`}
              size={v.pick(20, 13.5)}
            />,
            ...slots.map((id, fd) =>
              id ? (
                <Wire
                  key={`wire-${p}-${fd}-${id}`}
                  from={{ x: x + (side * slotW) / 2, y: slotY(fd) }}
                  to={port(id, p === "a" ? -1 : 1, fd)}
                  tone={KIND[id].tone === "idle" ? "active" : KIND[id].tone}
                  active={lit(p, fd)}
                  dim={s.now !== null && !lit(p, fd)}
                />
              ) : null,
            ),
            ...slots.map((id, fd) => (
              <Block
                key={`slot-${p}-${fd}`}
                x={x}
                y={slotY(fd)}
                w={slotW}
                h={v.pick(50, 42)}
                depth={v.pick(7, 6)}
                tone={id ? (lit(p, fd) ? "focus" : "dark") : "ghost"}
                lift={lit(p, fd) && s.now?.program !== "both"}
                label={String(fd)}
                sub={fd < 3 ? STD[fd] : id ? KIND[id].name : ko ? "빈 번호" : "free"}
                mono={false}
                size={v.pick(20, 16)}
              />
            )),
          ];
        };
        return (
          <>
            <Zone
              key="kernel"
              x={col.kernel}
              y={zone.y}
              w={zoneW.kernel}
              h={zone.h}
              label={ko ? "커널" : "Kernel"}
              size={v.pick(20, 13.5)}
              on
            />
            {table("a", s.a)}
            {s.b ? table("b", s.b) : null}
            {s.things.map((id) =>
              id === "tty" ? (
                <Device
                  key={id}
                  kind="terminal"
                  x={at(id).x}
                  y={at(id).y - v.pick(6, 4)}
                  size={v.pick(92, 60)}
                  label={KIND[id].name}
                  labelSize={v.pick(19, 13.5)}
                  tone={s.now?.thing === id ? "focus" : "active"}
                  lift={s.now?.thing === id}
                />
              ) : (
                <Block
                  key={id}
                  x={at(id).x}
                  y={at(id).y}
                  w={thingW}
                  h={v.pick(52, 48)}
                  depth={v.pick(12, 8)}
                  tone={KIND[id].tone}
                  lift={s.now?.thing === id}
                  label={KIND[id].name}
                  sub={KIND[id].sub}
                  mono={false}
                  size={v.pick(22, 15)}
                />
              ),
            )}
            {s.data ? (
              <Block
                key="data"
                x={at("sock1").x + v.pick(62, 40)}
                y={at("sock1").y - v.pick(44, 38)}
                w={v.pick(78, 46)}
                h={v.pick(36, 24)}
                depth={7}
                tone="focus"
                label={ko ? "데이터" : "data"}
                mono={false}
                size={v.pick(17, 12)}
                from={{ x: col.a, y: slotY(3) }}
                via={[
                  { x: col.a + slotW / 2, y: slotY(3) },
                  { x: at("sock1").x - thingW / 2, y: at("sock1").y },
                  { x: at("sock1").x + v.pick(62, 40), y: at("sock1").y - v.pick(44, 38) },
                ]}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
