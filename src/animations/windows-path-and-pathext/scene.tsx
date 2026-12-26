"use client";

// 명령을 찾는 차례 (OS-005). 줄이 폴더, 칸이 확장자다. 위 줄부터, 한 줄 안에서는 왼쪽 칸부터 본다.
import { Block, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  describe,
  FOLDERS,
  PATHEXT,
  scenarios,
  type Ext,
  type Folder,
  type SearchState,
} from "./frames";

const rowAt = (v: StageView, i: number) => v.pick(206 + i * 84, 152 + i * 78);
const colAt = (v: StageView, i: number) => v.pick(400 + i * 146, 152 + i * 68);

function Cell({
  s,
  v,
  ko,
  folder,
  ext,
  row,
  col,
}: {
  s: SearchState;
  v: StageView;
  ko: boolean;
  folder: Folder;
  ext: Ext;
  row: number;
  col: number;
}) {
  const there = s.files[folder]?.includes(ext) ?? false;
  const run = s.run?.folder === folder && s.run.ext === ext;
  const rank = s.list.findIndex((h) => h.folder === folder && h.ext === ext);
  // 찾으면 거기서 멈춘다: 같은 줄이라도 찾은 칸보다 뒤의 칸은 보지 않았다
  const beyond = s.run?.folder === folder && col > PATHEXT.indexOf(s.run.ext);
  const seen = row < s.passed && !beyond;
  const missed = !run && rank < 0 && s.run !== null;
  const at = { x: colAt(v, col), y: rowAt(v, row) };
  const tone: Tone = run ? "done" : rank >= 0 ? (rank ? "focus" : "done") : "idle";
  if (!there)
    return (
      <Block
        key={`${folder}${ext}`}
        {...at}
        w={v.pick(126, 60)}
        h={v.pick(56, 48)}
        size={v.pick(17, 12.5)}
        mono={false}
        label={seen ? (ko ? "없음" : "none") : undefined}
        tone="ghost"
        dim={!seen}
      />
    );
  return (
    <Block
      key={`${folder}${ext}`}
      {...at}
      w={v.pick(126, 60)}
      h={v.pick(56, 48)}
      depth={v.pick(9, 5)}
      size={v.pick(20, 14)}
      label={v.pick(`tool${ext}`, ext)}
      sub={
        run
          ? ko
            ? "실행"
            : "runs"
          : rank >= 0
            ? ko
              ? `${rank + 1}번`
              : `no. ${rank + 1}`
            : undefined
      }
      tone={tone}
      lift={run || rank === 0}
      dim={missed}
    />
  );
}

function Search({ s, v, ko }: { s: SearchState; v: StageView; ko: boolean }) {
  return (
    <>
      <Block
        key={`command${s.command}`}
        x={v.cx}
        y={v.pick(74, 44)}
        w={v.pick(420, 280)}
        h={v.pick(58, 42)}
        size={v.pick(25, 16)}
        label={s.command}
        tone={s.exact ? "violet" : "dark"}
      />
      <Say
        key="heading"
        x={v.pick(178, 66)}
        y={v.pick(148, 104)}
        text="PATHEXT"
        size={v.pick(19, 13)}
        mono
        dim={s.exact}
      />
      {PATHEXT.map((ext, i) => (
        <Say
          key={`heading${ext}`}
          x={colAt(v, i)}
          y={v.pick(148, 104)}
          text={ext}
          size={v.pick(19, 13)}
          mono
          dim={s.exact}
        />
      ))}
      {FOLDERS.map((folder, i) => (
        <Block
          key={folder}
          x={v.pick(178, 66)}
          y={rowAt(v, i)}
          w={v.pick(236, 96)}
          h={v.pick(56, 48)}
          depth={v.pick(9, 5)}
          size={v.pick(20, 13)}
          label={folder}
          sub={i ? `PATH ${i}` : ko ? "지금 폴더" : "current"}
          tone={s.look === folder ? "active" : "dark"}
          lift={s.look === folder}
          dim={s.exact ? s.run?.folder !== folder : s.run !== null && i >= s.passed}
        />
      ))}
      {FOLDERS.map((folder, row) =>
        PATHEXT.map((ext, col) => (
          <Cell key={`${folder}${ext}`} {...{ s, v, ko, folder, ext, row, col }} />
        )),
      )}
    </>
  );
}

export function WindowsPathAndPathextScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "이름만 친 명령을 찾는 차례" : "The search for a command by name"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => Search({ s, v, ko })}
    </ScenePlayer>
  );
}
