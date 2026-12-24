"use client";

// 디렉터리의 r, w, x 와 파일 삭제 권한 (레슨 directory-rwx-and-delete).
import {
  Block,
  Cross,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type DirRwxState } from "./frames";

function actors(s: DirRwxState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;
  const zW = v.pick(840, 376);
  const topH = v.pick(150, 138);
  const botH = v.pick(154, 140);
  const g1 = v.pick(46, 30);
  const g2 = v.pick(26, 20);
  const total = topH + g1 + botH + g2 + pillH;
  const startY = (v.h - total) / 2;
  const topY = startY + topH / 2;
  const botY = startY + topH + g1 + botH / 2;
  const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

  const bw = v.pick(300, 166);
  const bh = v.pick(70, 58);
  const gap = v.pick(360, 184);
  const xL = spread(v.cx, 2, gap, 0);
  const xR = spread(v.cx, 2, gap, 1);
  const topBoxY = topY + v.pick(14, 14);
  const botBoxY = botY - v.pick(12, 12);
  const botLblY = botY + botH / 2 - v.pick(18, 14);

  return (
    <>
      <Zone
        key="z-fs"
        x={v.cx}
        y={topY}
        w={zW}
        h={topH}
        label={ko ? "디렉터리와 안의 파일 권한" : "Directory & inner file permissions"}
        tone={s.verdictTone}
        on
      />
      <Block
        key="b-dir"
        x={xL}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.dirTone}
        lift
        label={s.dirLabel}
        sub={s.dirSub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-file"
        x={xR}
        y={topBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.fileTone}
        dim={s.fileTone === "ghost"}
        label={s.fileLabel}
        sub={s.fileSub}
        size={v.pick(16, 12)}
      />

      <Zone key="z-ops" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
      <Say
        key="ops-lbl"
        x={v.cx}
        y={botLblY}
        size={v.pick(16, 13)}
        text={ko ? "두 명령의 실행 결과 비교" : "Results of the two commands"}
      />
      <Block
        key="b-opa"
        x={xL}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.opATone}
        lift={s.opATone !== "dark"}
        label={s.opALabel}
        sub={s.opASub}
        size={v.pick(16, 12)}
      />
      <Block
        key="b-opb"
        x={xR}
        y={botBoxY}
        w={bw}
        h={bh}
        depth={v.pick(8, 4)}
        tone={s.opBTone}
        lift={s.opBTone !== "dark"}
        label={s.opBLabel}
        sub={s.opBSub}
        size={v.pick(16, 12)}
      />

      <Wire
        key="w-a"
        from={{ x: xL, y: topBoxY + bh / 2 + 4 }}
        to={{ x: xL, y: botBoxY - bh / 2 - 4 }}
        tone={s.opABlocked ? "danger" : s.opATone === "dark" ? "idle" : "done"}
        broken={s.opABlocked}
        active={!s.opABlocked && s.opATone !== "dark"}
        arrow
      />
      {s.opABlocked ? (
        <Cross key="x-a" x={xL} y={(topBoxY + botBoxY) / 2} r={v.pick(14, 11)} />
      ) : null}

      <Wire
        key="w-b"
        from={{ x: xR, y: topBoxY + bh / 2 + 4 }}
        to={{ x: xR, y: botBoxY - bh / 2 - 4 }}
        tone={
          s.opBBlocked
            ? "danger"
            : s.opBTone === "dark"
              ? "idle"
              : s.opBTone === "done"
                ? "done"
                : "active"
        }
        broken={s.opBBlocked}
        active={!s.opBBlocked && s.opBTone !== "dark"}
        arrow
      />
      {s.opBBlocked ? (
        <Cross key="x-b" x={xR} y={(topBoxY + botBoxY) / 2} r={v.pick(14, 11)} />
      ) : null}

      <Pill
        key="verdict"
        x={v.cx}
        y={pillY}
        size={pillSize}
        tone={s.verdictTone}
        text={s.verdict}
      />
    </>
  );
}

export function DirectoryRwxAndDeleteScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "디렉터리 r, w, x 와 삭제 권한" : "Directory r, w, x & delete permission"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
