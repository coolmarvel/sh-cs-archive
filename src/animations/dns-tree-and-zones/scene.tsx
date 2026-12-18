"use client";

// 이름 나무와 위임 (NET-007): 1) 루트에서 잎까지 나무와 3개 영역 나누기, 2) glue 로 순환 끊기.
import {
  Block,
  Cross,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type TreeState } from "./frames";

export function DnsTreeAndZonesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "DNS 이름 나무와 위임" : "DNS name tree and delegation"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.mode === "tree" ? <TreeView s={s} v={v} ko={ko} /> : <GlueView s={s} v={v} ko={ko} />
      }
    </ScenePlayer>
  );
}

function TreeView({
  s,
  v,
  ko,
}: {
  s: Extract<TreeState, { mode: "tree" }>;
  v: { narrow: boolean; pick: <T>(w: T, n: T) => T };
  ko: boolean;
}) {
  const root: Point = v.pick({ x: 480, y: 104 }, { x: 200, y: 66 });
  const com: Point = v.pick({ x: 350, y: 224 }, { x: 146, y: 158 });
  const org: Point = v.pick({ x: 640, y: 224 }, { x: 312, y: 158 });
  const ex: Point = v.pick({ x: 350, y: 346 }, { x: 156, y: 266 });
  const www: Point = v.pick({ x: 246, y: 448 }, { x: 100, y: 348 });
  const ns1: Point = v.pick({ x: 454, y: 448 }, { x: 224, y: 348 });
  const bw = v.pick(124, 90);
  const bh = v.pick(46, 36);
  const depth = v.pick(9, 6);
  const fsz = v.pick(22, 15.5);
  const onPath = s.readName;

  return (
    <>
      {s.zones ? (
        <>
          <Zone
            key="z-root"
            x={root.x}
            y={v.pick(94, 58)}
            w={v.pick(220, 166)}
            h={v.pick(98, 76)}
            label={ko ? "루트 영역" : "Root zone"}
            tone={s.done ? "done" : "violet"}
            on={s.done}
            size={v.pick(16, 12)}
          />
          <Zone
            key="z-com"
            x={com.x}
            y={v.pick(214, 150)}
            w={v.pick(244, 162)}
            h={v.pick(98, 76)}
            label={ko ? "com 영역" : "com zone"}
            tone={s.delegation ? "focus" : "teal"}
            on={s.delegation || s.done}
            size={v.pick(16, 12)}
          />
          <Zone
            key="z-ex"
            x={v.pick(350, 162)}
            y={v.pick(386, 294)}
            w={v.pick(380, 244)}
            h={v.pick(214, 178)}
            label={ko ? "example.com 영역" : "example.com zone"}
            tone={s.done ? "done" : "active"}
            on={s.done}
            size={v.pick(16, 12)}
          />
        </>
      ) : null}

      {s.depth >= 1 ? (
        <>
          <Wire
            key="w-root-com"
            from={{ x: root.x - v.pick(24, 16), y: root.y + bh / 2 }}
            to={{ x: com.x, y: s.zones ? v.pick(163, 110) : com.y - bh / 2 }}
            tone={onPath ? "focus" : "active"}
            active={onPath}
            broken={s.zones}
          />
          <Wire
            key="w-root-org"
            from={{ x: root.x + v.pick(24, 16), y: root.y + bh / 2 }}
            to={{ x: org.x, y: org.y - bh / 2 }}
            tone="idle"
            dim
          />
        </>
      ) : null}

      {s.depth >= 2 ? (
        <>
          <Wire
            key="w-com-ex"
            from={{ x: com.x, y: com.y + bh / 2 }}
            to={{ x: ex.x, y: s.zones ? v.pick(277, 203) : ex.y - bh / 2 }}
            tone={s.delegation ? "focus" : onPath ? "focus" : "active"}
            active={onPath || s.delegation}
            broken={s.zones}
            arrow={s.delegation}
          />
          <Wire
            key="w-ex-www"
            from={{ x: ex.x - v.pick(24, 14), y: ex.y + bh / 2 }}
            to={{ x: www.x, y: www.y - bh / 2 }}
            tone={onPath ? "focus" : "active"}
            active={onPath}
          />
          <Wire
            key="w-ex-ns1"
            from={{ x: ex.x + v.pick(24, 14), y: ex.y + bh / 2 }}
            to={{ x: ns1.x, y: ns1.y - bh / 2 }}
            tone={s.delegation ? "teal" : "idle"}
            active={s.delegation}
          />
        </>
      ) : null}

      <Block
        key="n-root"
        x={root.x}
        y={root.y}
        w={bw}
        h={bh}
        depth={depth}
        tone={s.depth === 0 || onPath ? "focus" : s.done ? "done" : "violet"}
        lift={s.depth === 0 || onPath}
        label="."
        sub={ko ? "루트" : "root"}
        mono
        size={fsz}
      />

      {s.depth >= 1 ? (
        <>
          <Block
            key="n-com"
            x={com.x}
            y={com.y}
            w={bw}
            h={bh}
            depth={depth}
            tone={s.depth === 1 || onPath ? "focus" : s.done ? "done" : "teal"}
            lift={s.depth === 1 || onPath}
            label="com"
            sub="TLD"
            size={fsz}
          />
          <Block
            key="n-org"
            x={org.x}
            y={org.y}
            w={v.pick(104, 78)}
            h={bh}
            depth={depth}
            tone="idle"
            dim={s.depth > 1 || s.zones}
            label="org"
            sub="TLD"
            size={fsz}
          />
        </>
      ) : null}

      {s.depth >= 2 ? (
        <>
          <Block
            key="n-ex"
            x={ex.x}
            y={ex.y}
            w={v.pick(144, 108)}
            h={bh}
            depth={depth}
            tone={onPath ? "focus" : s.done ? "done" : "active"}
            lift={onPath || (!s.readName && !s.zones)}
            label="example"
            size={fsz}
          />
          <Block
            key="n-www"
            x={www.x}
            y={www.y}
            w={v.pick(114, 86)}
            h={bh}
            depth={depth}
            tone={onPath ? "focus" : s.done ? "done" : "active"}
            lift={onPath}
            label="www"
            size={fsz}
          />
          <Block
            key="n-ns1"
            x={ns1.x}
            y={ns1.y}
            w={v.pick(114, 86)}
            h={bh}
            depth={depth}
            tone={s.delegation ? "teal" : s.done ? "done" : "active"}
            lift={s.delegation}
            label="ns1"
            size={fsz}
          />
        </>
      ) : null}

      {s.readName ? (
        <Pill
          key="full-name"
          x={v.pick(740, 200)}
          y={v.pick(344, 424)}
          text="www.example.com."
          tone="focus"
          mono
          size={v.pick(22, 16)}
        />
      ) : null}

      {s.delegation ? (
        <Block
          key="ns-record"
          x={v.pick(742, 200)}
          y={v.pick(320, 424)}
          w={v.pick(266, 260)}
          h={v.pick(66, 44)}
          depth={v.pick(10, 6)}
          tone={s.done ? "done" : "focus"}
          lift={!s.done}
          label="NS ns1.example.com."
          sub={ko ? "com 영역의 위임" : "delegation in com"}
          mono
          size={v.pick(19, 14)}
          from={com}
        />
      ) : null}
    </>
  );
}

function GlueView({
  s,
  v,
  ko,
}: {
  s: Extract<TreeState, { mode: "glue" }>;
  v: { narrow: boolean; pick: <T>(w: T, n: T) => T };
  ko: boolean;
}) {
  const res: Point = v.pick({ x: 146, y: 230 }, { x: 86, y: 92 });
  const com: Point = v.pick({ x: 480, y: 230 }, { x: 306, y: 92 });
  const ns1: Point = v.pick({ x: 814, y: 230 }, { x: 200, y: 356 });
  const devSize = v.pick(92, 58);
  const isLoop = s.phase === "loop";
  const hasGlue = s.phase === "glue" || s.phase === "reach" || s.phase === "done";

  return (
    <>
      <Zone
        key="z-child"
        x={v.pick(814, 200)}
        y={v.pick(242, 356)}
        w={v.pick(204, 240)}
        h={v.pick(210, 146)}
        label="example.com"
        tone={s.phase === "done" ? "done" : isLoop ? "danger" : "active"}
        on={s.phase === "reach" || s.phase === "done"}
        size={v.pick(17, 13)}
      />

      <Wire
        key="w-res-com"
        from={v.pick({ x: res.x + 56, y: res.y }, { x: res.x + 42, y: res.y })}
        to={v.pick({ x: com.x - 56, y: com.y }, { x: com.x - 42, y: com.y })}
        tone={
          s.phase === "ask"
            ? "active"
            : s.phase === "ns-only" || s.phase === "glue"
              ? "focus"
              : "idle"
        }
        active={s.phase === "ask" || s.phase === "ns-only" || s.phase === "glue"}
        arrow={s.phase === "ask"}
      />

      {isLoop ? (
        <>
          <Wire
            key="w-loop"
            from={v.pick({ x: res.x + 20, y: res.y + 68 }, { x: res.x, y: res.y + 52 })}
            to={v.pick({ x: ns1.x - 62, y: ns1.y + 44 }, { x: ns1.x - 52, y: ns1.y - 20 })}
            bend={v.pick([{ x: 480, y: 376 }], [{ x: 86, y: 248 }])}
            tone="danger"
            broken
            arrow
          />
          <Cross
            key="x-loop"
            x={v.pick(480, 114)}
            y={v.pick(376, 260)}
            r={v.pick(18, 13)}
            after={0.4}
          />
        </>
      ) : null}

      {s.phase === "reach" || s.phase === "done" ? (
        <Wire
          key="w-direct"
          from={v.pick({ x: res.x + 20, y: res.y + 68 }, { x: res.x, y: res.y + 54 })}
          to={v.pick({ x: ns1.x - 62, y: ns1.y + 44 }, { x: ns1.x - 52, y: ns1.y - 16 })}
          bend={v.pick([{ x: 480, y: 392 }], [{ x: 86, y: 296 }])}
          tone={s.phase === "done" ? "done" : "active"}
          active
          arrow
        />
      ) : null}

      <Device
        key="dev-res"
        kind="router"
        x={res.x}
        y={res.y}
        size={devSize}
        label={ko ? "리졸버" : "Resolver"}
        labelSize={v.pick(19, 14)}
        tone={isLoop ? "danger" : s.phase === "done" ? "done" : "active"}
      />
      <Device
        key="dev-com"
        kind="server"
        x={com.x}
        y={com.y}
        size={devSize}
        label={ko ? "com 서버" : "com server"}
        labelSize={v.pick(19, 14)}
        tone={s.phase === "ns-only" || s.phase === "glue" ? "focus" : "teal"}
      />
      <Device
        key="dev-ns1"
        kind="server"
        x={ns1.x}
        y={ns1.y}
        size={devSize}
        label="ns1.example.com"
        labelSize={v.pick(18, 13.5)}
        tone={
          isLoop ? "danger" : s.phase === "done" ? "done" : s.phase === "reach" ? "focus" : "idle"
        }
        lift={s.phase === "reach" || s.phase === "done"}
      />

      {s.phase !== "ask" ? (
        <Block
          key="b-ns"
          x={v.pick(480, 200)}
          y={v.pick(104, 194)}
          w={v.pick(266, 232)}
          h={v.pick(52, 42)}
          depth={v.pick(10, 7)}
          tone={s.phase === "ns-only" ? "focus" : "teal"}
          lift={s.phase === "ns-only"}
          label="NS ns1.example.com."
          size={v.pick(20, 15)}
          from={com}
        />
      ) : null}

      {isLoop ? (
        <Pill
          key="p-noip"
          x={v.pick(480, 236)}
          y={v.pick(430, 250)}
          text={ko ? "주소가 없다: 순환" : "No IP: circular"}
          tone="danger"
          size={v.pick(19, 14)}
          after={0.6}
        />
      ) : null}

      {hasGlue ? (
        <Block
          key="b-glue"
          x={v.pick(480, 200)}
          y={v.pick(416, 250)}
          w={v.pick(290, 244)}
          h={v.pick(60, 46)}
          depth={v.pick(10, 7)}
          tone={s.phase === "glue" ? "focus" : "done"}
          lift={s.phase === "glue"}
          label="A 198.51.100.53"
          sub={ko ? "glue (예시 주소)" : "glue (example IP)"}
          mono
          size={v.pick(20, 15)}
          from={com}
        />
      ) : null}

      {s.phase === "done" ? (
        <Pill
          key="p-done"
          x={v.pick(146, 200)}
          y={v.pick(366, 428)}
          text={ko ? "www 답 도착" : "www answer"}
          tone="done"
          size={v.pick(19, 14)}
          after={0.5}
        />
      ) : null}
    </>
  );
}
