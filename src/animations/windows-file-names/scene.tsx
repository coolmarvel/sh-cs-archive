"use client";

// 파일 이름이 지나는 관문 (OS-003). 위가 달라고 한 이름과 그 결과, 가운데가 관문의 목록, 아래(넓은 화면은 오른쪽)가 폴더다.
import {
  Block,
  Board,
  Device,
  Say,
  ScenePlayer,
  Wire,
  type BoardRow,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  FOLDER,
  ODD,
  RAW_PREFIX,
  describe,
  scenarios,
  type GatesState,
  type SkipState,
} from "./frames";

function Files({
  v,
  folder,
  hot,
  ko,
}: {
  v: StageView;
  folder: string[];
  hot: string | null;
  ko: boolean;
}) {
  const at = v.pick({ x: 764, y: 278 }, { x: 62, y: 384 });
  return (
    <>
      <Device
        key="folder"
        kind="folder"
        x={at.x}
        y={at.y}
        size={v.pick(100, 62)}
        tone={folder.length ? "active" : "idle"}
      />
      <Say
        key="foldername"
        x={at.x}
        y={at.y + v.pick(-66, 48)}
        text="C:\work"
        mono
        size={v.pick(20, 14)}
      />
      {folder.map((name, i) => (
        <Block
          key={`file${name}`}
          x={v.pick(at.x, 178 + i * 130)}
          y={v.pick(at.y + 92 + i * 62, at.y)}
          w={v.pick(220, 118)}
          h={v.pick(48, 42)}
          depth={v.pick(8, 6)}
          size={v.pick(21, 15)}
          label={name}
          tone={name === hot ? "done" : "dark"}
          lift={name === hot}
        />
      ))}
      {folder.length === 0 ? (
        <Say
          key="empty"
          x={v.pick(at.x, 230)}
          y={v.pick(at.y + 92, at.y)}
          text={ko ? "비었다" : "empty"}
          size={v.pick(20, 14)}
        />
      ) : null}
    </>
  );
}

function Gates({ s, v, ko }: { s: GatesState; v: StageView; ko: boolean }) {
  const { bad, device, trimmed, same, outcome } = s.verdict;
  const cut = trimmed !== s.asked;
  // 멈춘 관문 뒤의 관문은 보지 않는다
  const stop = device ? 0 : bad ? 2 : 3;
  const skipped = ko ? "보지 않음" : "not reached";
  const none = ko ? "없음" : "none";
  const results = [
    device ? (ko ? `장치 ${device}` : `device ${device}`) : ko ? "아님" : "no",
    cut ? (ko ? "잘라 냄" : "cut off") : none,
    bad ? (ko ? `${bad} 가 있음` : `found ${bad}`) : none,
    same ? (ko ? `${same} 있음` : `${same} is there`) : none,
  ];
  const hit = [device !== null, cut, bad !== null, same !== null];
  const names = ko
    ? ["장치 이름", "끝의 점과 공백", "쓸 수 없는 글자", "같은 이름의 파일"]
    : ["A device name", "Dots, spaces at the end", "Forbidden characters", "A file of that name"];
  const tones: Tone[] = ["violet", "focus", "danger", "focus"];
  const rows: BoardRow[] = names.map((name, i) => ({
    key: `gate${i}`,
    cells: [name, i > stop ? skipped : results[i]],
    tone: i <= stop && hit[i] ? tones[i] : "dark",
    lift: i <= stop && hit[i],
    dim: i > stop,
  }));
  const end = {
    error: ko ? "오류, 파일 없음" : "error, no file",
    device: ko ? "장치로 감, 파일 없음" : "to a device, no file",
    created: ko ? `${trimmed} 를 새로 만듦` : `creates ${trimmed}`,
    opened: ko ? `있던 ${same} 를 엶` : `opens ${same}`,
  }[outcome];
  const endTone: Tone = { error: "danger", device: "violet", created: "done", opened: "done" }[
    outcome
  ] as Tone;
  const y = v.pick(100, 46);
  return (
    <>
      <Block
        key={`asked${s.asked}`}
        x={v.pick(232, 84)}
        y={y}
        w={v.pick(240, 130)}
        h={v.pick(66, 46)}
        size={v.pick(26, 16)}
        label={s.asked}
        tone="focus"
        from={{ x: -v.pick(120, 60), y: 0 }}
      />
      <Wire
        key="becomes"
        from={{ x: v.pick(372, 160), y }}
        to={{ x: v.pick(476, 188), y }}
        tone="focus"
        active
        arrow
      />
      <Block
        key="end"
        x={v.pick(690, 290)}
        y={y}
        w={v.pick(390, 186)}
        h={v.pick(66, 46)}
        size={v.pick(24, 14)}
        mono={false}
        label={end}
        tone={endTone}
        lift
      />
      <Board
        key="gates"
        x={v.pick(316, 200)}
        y={v.pick(342, 212)}
        size={v.pick(20, 14)}
        mono={false}
        cols={[
          { label: ko ? "관문" : "Gate", w: v.pick(236, 172) },
          { label: ko ? "결과" : "Result", w: v.pick(196, 172) },
        ]}
        rows={rows}
      />
      <Files
        v={v}
        folder={s.folder}
        hot={outcome === "created" ? trimmed : outcome === "opened" ? same : null}
        ko={ko}
      />
    </>
  );
}

function Skip({ s, v, ko }: { s: SkipState; v: StageView; ko: boolean }) {
  const act = {
    create: ko ? "만들기" : "create",
    open: ko ? "열기" : "open",
    delete: ko ? "지우기" : "delete",
  }[s.act];
  const size = v.pick(25, 16);
  const rest = FOLDER + ODD;
  const w1 = v.pick(104, 64);
  const w2 = v.pick(330, 190);
  const gap = v.pick(8, 4);
  const left = v.pick(100, 80);
  const y = v.pick(106, 50);
  const mid = v.pick({ x: 316, y: 284 }, { x: 200, y: 160 });
  const out = v.pick({ x: 316, y: 430 }, { x: 200, y: 268 });
  return (
    <>
      <Say
        key={`act${s.act}`}
        x={v.pick(690, 38)}
        y={y}
        text={act}
        size={v.pick(26, 15)}
        tone="focus"
      />
      {s.raw ? (
        <Block
          key="prefix"
          x={left + w1 / 2}
          y={y}
          w={w1}
          h={v.pick(64, 46)}
          size={size}
          label={RAW_PREFIX}
          tone="violet"
          lift
          from={{ x: 0, y: -v.pick(80, 50) }}
        />
      ) : null}
      <Block
        key="path"
        x={left + w1 + gap + w2 / 2}
        y={y}
        w={w2}
        h={v.pick(64, 46)}
        size={size}
        label={rest}
        tone="dark"
      />
      <Wire
        key="tidy"
        from={{ x: mid.x, y: y + v.pick(42, 32) }}
        to={{ x: mid.x, y: mid.y - v.pick(58, 42) }}
        tone={s.raw ? "violet" : "active"}
        active
        arrow
      />
      <Block
        key="looked"
        x={mid.x}
        y={mid.y}
        w={v.pick(432, 300)}
        h={v.pick(76, 54)}
        size={v.pick(26, 17)}
        label={s.looked}
        sub={
          s.raw
            ? ko
              ? "다듬지 않은 이름 그대로"
              : "the name as it is, not tidied"
            : ko
              ? "끝의 점을 자른 이름"
              : "the name with the dot cut off"
        }
        tone={s.raw ? "violet" : "active"}
      />
      <Wire
        key="result"
        from={{ x: out.x, y: mid.y + v.pick(46, 33) }}
        to={{ x: out.x, y: out.y - v.pick(52, 38) }}
        tone={s.ok ? "done" : "danger"}
        active
        arrow
      />
      <Block
        key="verdict"
        x={out.x}
        y={out.y}
        w={v.pick(432, 300)}
        h={v.pick(66, 48)}
        size={v.pick(24, 15)}
        mono={false}
        label={
          s.ok
            ? s.act === "create"
              ? ko
                ? "만들었다"
                : "created"
              : ko
                ? "지웠다"
                : "deleted"
            : ko
              ? "그런 파일이 없다 (오류 2)"
              : "no such file (error 2)"
        }
        tone={s.ok ? "done" : "danger"}
        lift
      />
      <Files v={v} folder={s.folder} hot={s.act === "create" ? ODD : null} ko={ko} />
    </>
  );
}

export function WindowsFileNamesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "이름이 파일이 되기까지" : "From a name to a file"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "gates" ? Gates({ s, v, ko }) : Skip({ s, v, ko }))}
    </ScenePlayer>
  );
}
