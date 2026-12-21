"use client";

// fork: 한 번 부르고 두 번 돌아온다 (OS-019). 부모 카드 하나가 가운데 있다가 fork 하면 왼쪽으로 비키고
// 같은 자리에서 자식 카드가 오른쪽으로 나온다. 둘째 시나리오는 아래 커널 안의 열린 파일 하나를 두 3번이 함께 가리킨다.
import {
  Block,
  Card,
  Device,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  cardHeight,
  type CardRow,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type ForkState, type Proc } from "./frames";

export function ForkReturnsTwiceScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "fork: 한 번 부르고 두 번 돌아온다" : "fork: one call, two returns"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: ForkState, v) => {
        const withFile = s.file !== null;
        const [parent, child] = s.procs as [Proc, Proc | undefined];
        const rowsOf = (p: Proc, role: "parent" | "child"): CardRow[] => {
          const focus = s.focus.includes(p.pid);
          const mark = (on: boolean) => (on ? ("focus" as const) : undefined);
          const base: CardRow[] = [
            {
              name: "PID",
              value: String(p.pid),
              tone: mark(s.changed === "ids" && role === "child"),
            },
          ];
          if (withFile)
            return [
              ...base,
              { name: "x", value: String(p.x), tone: mark(s.changed === "x" && focus) },
              {
                name: ko ? "3번" : "fd 3",
                value: ko ? "열린 파일" : "open file",
                mono: false,
                tone: mark((s.changed === "write" || s.changed === "copy") && focus),
              },
            ];
          return [
            ...base,
            {
              name: "PPID",
              value: String(p.ppid),
              tone: mark(s.changed === "ids" && role === "child"),
            },
            { name: "x", value: String(p.x), tone: mark(s.changed === "x" && focus) },
            {
              name: "fork()",
              value: p.ret === null ? "..." : String(p.ret),
              tone: s.changed === "all" ? "done" : mark(s.changed === "ret" && focus),
            },
          ];
        };

        const size = withFile ? v.pick(20, 13.5) : v.pick(25, 15);
        const cardW = withFile ? v.pick(270, 160) : v.pick(290, 160);
        const y = withFile ? v.pick(150, 104) : v.pick(250, 222);
        const alone = child === undefined;
        const px = alone ? v.cx : v.pick(290, 100);
        const cx = v.pick(670, 300);
        const rows = withFile ? 3 : 4;
        const h = cardHeight(rows, size, true);
        const title = (role: "parent" | "child") =>
          role === "child"
            ? ko
              ? "자식"
              : "Child"
            : alone
              ? ko
                ? "프로세스"
                : "Process"
              : ko
                ? "부모"
                : "Parent";

        // 열린 파일과 파일 (둘째 시나리오)
        const kernel = { x: v.cx, y: v.pick(398, 334), w: v.pick(620, 376), h: v.pick(170, 176) };
        const ofile = { x: v.pick(392, 118), y: kernel.y + v.pick(14, 18) };
        const doc = { x: v.pick(620, 290), y: kernel.y + v.pick(4, 6) };
        const writer = s.changed === "write" ? s.focus[0] : null;

        return (
          <>
            {withFile ? (
              <>
                <Zone key="kernel" x={kernel.x} y={kernel.y} w={kernel.w} h={kernel.h} on />
                {/* 이름은 왼쪽 위에: 가운데 위로는 두 3번의 선이 지나간다 */}
                <Say
                  key="kernel-label"
                  x={kernel.x - kernel.w / 2 + v.pick(20, 12)}
                  y={kernel.y - kernel.h / 2 + v.pick(24, 18)}
                  text={ko ? "커널" : "Kernel"}
                  size={v.pick(19, 13.5)}
                  anchor="start"
                />
              </>
            ) : null}
            {/* 좁은 캔버스는 두 카드 사이가 좁아 선 없이 자식이 부모 자리에서 미끄러져 나오는 것으로 보인다 */}
            {!withFile && child && !v.narrow ? (
              <>
                <Wire
                  key="copy"
                  from={{ x: px + cardW / 2 + 16, y }}
                  to={{ x: cx - cardW / 2 - 6, y }}
                  arrow
                  active={s.changed === "copy"}
                />
                <Say
                  key="copy-label"
                  x={(px + cx) / 2 + 5}
                  y={y - 26}
                  text={ko ? "복사" : "copy"}
                  size={18}
                />
              </>
            ) : null}
            {withFile
              ? s.procs.map((p) => {
                  const x = p.pid === parent.pid ? px : cx;
                  return (
                    <Wire
                      key={`fd-${p.pid}`}
                      from={{ x, y: y + h / 2 + 2 }}
                      to={{ x: ofile.x + (x < ofile.x ? -18 : 18), y: ofile.y - v.pick(30, 26) }}
                      tone={p.pid === parent.pid ? "active" : "teal"}
                      active={writer === p.pid || s.changed === "copy"}
                      dim={writer !== null && writer !== p.pid}
                    />
                  );
                })
              : null}
            {withFile && s.file ? (
              <>
                <Wire
                  key="to-disk"
                  from={{ x: ofile.x + v.pick(78, 56), y: ofile.y }}
                  to={{ x: doc.x - v.pick(46, 30), y: ofile.y }}
                  active={writer !== null}
                  tone="focus"
                />
                <Block
                  key="ofile"
                  x={ofile.x}
                  y={ofile.y}
                  w={v.pick(156, 112)}
                  h={v.pick(58, 52)}
                  tone="violet"
                  lift={s.changed === "write" || s.changed === "copy"}
                  label={ko ? "열린 파일" : "Open file"}
                  sub={ko ? `위치 ${s.file.offset}` : `offset ${s.file.offset}`}
                  mono={false}
                  size={v.pick(19, 14)}
                />
                <Device
                  key="doc"
                  kind="doc"
                  x={doc.x}
                  y={doc.y - v.pick(14, 12)}
                  size={v.pick(70, 50)}
                  tone={writer !== null ? "focus" : "idle"}
                  lift={writer !== null}
                  label={s.file.name}
                  sub={s.file.text === "" ? (ko ? "(빈 파일)" : "(empty)") : s.file.text}
                  labelSize={v.pick(18, 14.5)}
                />
              </>
            ) : null}
            <Card
              key="parent"
              x={px}
              y={y}
              w={cardW}
              size={size}
              tone="active"
              lift={s.focus.includes(parent.pid) && s.changed !== "all"}
              title={title("parent")}
              rows={rowsOf(parent, "parent")}
            />
            {child ? (
              <Card
                key="child"
                x={cx}
                y={y}
                w={cardW}
                size={size}
                tone="teal"
                from={{ x: v.cx, y }}
                lift={s.focus.includes(child.pid) && s.changed !== "all"}
                title={title("child")}
                rows={rowsOf(child, "child")}
              />
            ) : null}
            {s.changed === "all" && !withFile && child ? (
              <>
                <Pill
                  key="path-parent"
                  x={px}
                  y={y + h / 2 + v.pick(42, 34)}
                  text={ko ? `${parent.ret} > 0: 부모의 길` : `${parent.ret} > 0: parent path`}
                  tone="active"
                  size={v.pick(18, 12.5)}
                />
                <Pill
                  key="path-child"
                  x={cx}
                  y={y + h / 2 + v.pick(42, 34)}
                  text={ko ? "0: 자식의 길" : "0: child path"}
                  tone="teal"
                  size={v.pick(18, 12.5)}
                />
              </>
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
