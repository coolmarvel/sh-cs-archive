"use client";

// 리눅스 경로 장면: 위 띠에 경로 조각 사슬(마운트 장면은 친 명령), 왼쪽에 예시 시스템의 디렉터리 나무,
// 오른쪽에 마운트 표와 지금 상태(찾는 곳, 지금 항목, 파일 시스템).
// 줄 앞 색 칩은 그 항목이 들어 있는 파일 시스템이고 마운트 표의 칩과 같은 색이다.
// 지금 항목이 든 파일 시스템의 마운트 지점과 마운트 표 줄을 점선으로 잇는다.
// 지금 줄을 가리키는 강조 막대만 Motion 으로 움직인다. 넓은 배치(640)와 좁은 배치(400, 마운트 표와 지금 상태를
// 나무 아래에)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import type { Locale } from "@/lib/i18n/config";
import {
  FS_SHORT,
  MOUNTS,
  RESOLVE_SCENARIOS,
  mountFrames,
  resolveFrames,
  type FsRow,
  type FsState,
  type ResolveId,
} from "./frames";
import {
  BAND_BASE,
  BAND_TOP,
  BAR_X,
  CHIP_GAP,
  CHIP_H,
  MOUNT_ROW,
  NARROW,
  ROW_H,
  WIDE,
  chainChips,
  monoWidth,
  mountLink,
  rowBaseline,
  rowX,
  treeGuides,
  type PathsLayout,
} from "./layout";

export type LinuxScenarioId = ResolveId | "mount";

const LABELS: Record<Locale, Record<LinuxScenarioId, string>> = {
  ko: {
    usb: "USB",
    proc: "/proc/self",
    relative: "상대 경로",
    missing: "없는 이름",
    mount: "마운트",
  },
  en: { usb: "USB", proc: "/proc/self", relative: "Relative", missing: "Missing", mount: "Mount" },
};

const TEXT = {
  ko: {
    path: "경로",
    mounts: "마운트 표",
    target: "위치",
    source: "장치",
    type: "종류",
    lookup: "찾는 곳",
    entry: "지금 항목",
    fs: "파일 시스템",
    hidden: "(가려짐)",
    device: "(장치)",
    kind: {
      root: "뿌리 디렉터리",
      dir: "디렉터리",
      file: "일반 파일",
      link: "심볼릭 링크",
      device: "장치 파일",
      mount: "마운트 지점",
      hidden: "마운트에 가려진 파일",
      missing: "없음",
    },
  },
  en: {
    path: "Path",
    mounts: "Mount table",
    target: "Target",
    source: "Source",
    type: "Type",
    lookup: "Lookup in",
    entry: "Current entry",
    fs: "Filesystem",
    hidden: "(hidden)",
    device: "(device)",
    kind: {
      root: "root directory",
      dir: "directory",
      file: "regular file",
      link: "symbolic link",
      device: "device file",
      mount: "mount point",
      hidden: "hidden by a mount",
      missing: "not found",
    },
  },
} as const;

function rowLabel(row: FsRow, locale: Locale): string {
  if (row.kind === "link") return `${row.name} -> ${row.target}`;
  if (row.hidden) return `${row.name} ${TEXT[locale].hidden}`;
  if (row.kind === "device") return `${row.name} ${TEXT[locale].device}`;
  return row.name;
}

function nameClass(row: FsRow, state: FsState): string {
  if (row.hidden) return "stage-tree-name stage-tree-name--hidden";
  if (row.path === state.current) return "stage-tree-name stage-tree-name--current";
  if (state.visited.includes(row.path)) return "stage-tree-name stage-tree-name--visited";
  return "stage-tree-name";
}

/** 지금 항목이 무엇인지 한 줄 */
function entryKind(state: FsState, row: FsRow | undefined, locale: Locale): string {
  const k = TEXT[locale].kind;
  if (state.error) return `${state.chain?.name ?? ""}: ${k.missing} (${state.error})`;
  if (!row) return "";
  if (row.path === "/") return k.root;
  if (row.hidden) return k.hidden;
  if (row.kind === "link") return `${k.link} -> ${row.target}`;
  const mount = Object.values(MOUNTS).find((m) => m.target === row.path);
  if (mount) return `${k.mount} (${mount.type})`;
  return k[row.kind];
}

function Band({ state, locale }: { state: FsState; locale: Locale }) {
  const t = TEXT[locale];
  if (state.command) {
    const text = `$ ${state.command}`;
    return (
      <g>
        <rect
          className="stage-command"
          x={BAR_X}
          y={BAND_TOP}
          width={monoWidth(text, 13) + 20}
          height={CHIP_H}
        />
        <text className="stage-command-label" x={BAR_X + 10} y={BAND_BASE}>
          {text}
        </text>
      </g>
    );
  }
  if (!state.chain) return null;
  const startX = BAR_X + monoWidth(t.path, 13) + 12;
  const chips = chainChips(state, startX);
  return (
    <g>
      <text className="stage-label stage-label--small" x={BAR_X} y={BAND_BASE}>
        {t.path}
      </text>
      {chips.map((c, i) => (
        <g key={`${i}-${c.text}`}>
          <rect
            className={`stage-chip stage-chip--${c.state}`}
            x={c.x}
            y={BAND_TOP}
            width={c.w}
            height={CHIP_H}
          />
          <text className="stage-chip-label" x={c.x + c.w / 2} y={BAND_BASE}>
            {c.text}
          </text>
          {/* 조각 사이 구분자 "/" (시작점 뒤에는 두지 않는다) */}
          {i > 0 && i < chips.length - 1 ? (
            <text className="stage-chip-sep" x={c.x + c.w + CHIP_GAP / 2} y={BAND_BASE}>
              /
            </text>
          ) : null}
        </g>
      ))}
    </g>
  );
}

function LinuxStage({
  state,
  label,
  locale,
  l,
  className,
}: {
  state: FsState;
  label: string;
  locale: Locale;
  l: PathsLayout;
  className: string;
}) {
  const t = TEXT[locale];
  const index = state.rows.findIndex((r) => r.path === state.current);
  const row = index >= 0 ? state.rows[index] : undefined;
  const active = state.activeFs ? MOUNTS[state.activeFs] : null;
  const guides = treeGuides(state);
  // 지금 파일 시스템의 마운트 지점 줄과 마운트 표 줄을 잇는다
  const pointIndex = active ? state.rows.findIndex((r) => r.path === active.target) : -1;
  const tableIndex = active ? state.mounts.indexOf(active.fs) : -1;
  const link =
    pointIndex >= 0 && tableIndex >= 0
      ? mountLink(
          l,
          pointIndex,
          state.rows[pointIndex],
          rowLabel(state.rows[pointIndex], locale),
          tableIndex,
        )
      : null;

  const info: { label: string; value: string; note?: string }[] = [];
  const valueX = l.infoValueX ?? l.panelX;
  if (state.lookup !== null) info.push({ label: t.lookup, value: state.lookup });
  if (state.current !== null)
    info.push({ label: t.entry, value: state.current, note: entryKind(state, row, locale) });
  if (active)
    info.push({
      label: t.fs,
      value: `${active.type} (${active.source})`,
      note: FS_SHORT[active.fs][locale],
    });

  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      <Band state={state} locale={locale} />

      {index >= 0 ? (
        <motion.rect
          className={state.error ? "stage-tree-bar stage-tree-bar--error" : "stage-tree-bar"}
          x={BAR_X}
          width={l.barW}
          height={ROW_H}
          initial={false}
          animate={{ y: rowBaseline(index) - 14 }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
        />
      ) : null}
      {guides.map((g) => (
        <path
          key={`g-${g.path}`}
          className={`stage-tree-guide${g.walked ? " stage-tree-guide--walked" : ""}${g.hidden ? " stage-tree-guide--hidden" : ""}`}
          d={`M${g.x} ${g.y1} V${g.y2} H${g.x2}`}
        />
      ))}
      {state.rows.map((r, i) => {
        const x = rowX(r);
        const y = rowBaseline(i);
        return (
          <g key={r.path}>
            <rect
              className={`stage-fs stage-fs--${r.fs}${r.hidden ? " stage-fs--hidden" : ""}`}
              x={x}
              y={y - 10}
              width={10}
              height={10}
            />
            <text className={nameClass(r, state)} x={x + 16} y={y}>
              {rowLabel(r, locale)}
            </text>
          </g>
        );
      })}

      {link ? <path className="stage-mount-link" d={link.d} /> : null}

      <text className="stage-label stage-label--small" x={l.panelX} y={l.mountTitleY}>
        {t.mounts}
      </text>
      <text className="stage-table-head" x={l.panelX + 16} y={l.mountHeadY}>
        {t.target}
      </text>
      <text className="stage-table-head" x={l.colSource} y={l.mountHeadY}>
        {t.source}
      </text>
      <text className="stage-table-head" x={l.colType} y={l.mountHeadY}>
        {t.type}
      </text>
      {state.mounts.map((id, i) => {
        const m = MOUNTS[id];
        const y = l.mountTop + i * MOUNT_ROW;
        return (
          <g key={id}>
            {id === state.activeFs ? (
              <rect
                className="stage-mount-active"
                x={l.panelX - 6}
                y={y - 15}
                width={l.w - l.panelX + (l.narrow ? -2 : 2)}
                height={MOUNT_ROW - 1}
              />
            ) : null}
            <rect
              className={`stage-fs stage-fs--${id}`}
              x={l.panelX}
              y={y - 10}
              width={10}
              height={10}
            />
            <text className="stage-table-cell" x={l.panelX + 16} y={y}>
              {m.target}
            </text>
            <text className="stage-table-cell" x={l.colSource} y={y}>
              {m.source}
            </text>
            <text className="stage-table-cell" x={l.colType} y={y}>
              {m.type}
            </text>
          </g>
        );
      })}

      {info.map((item, i) => {
        const y = l.infoTop + i * l.infoStep;
        // 넓은 배치: 이름표, 값, 설명을 세 줄로. 좁은 배치: 이름표와 값을 한 줄에, 설명은 그 아래 줄
        const inline = l.infoValueX !== null;
        return (
          <g key={item.label}>
            <text className="stage-label stage-label--small" x={l.panelX} y={y}>
              {item.label}
            </text>
            <text className="stage-info-value" x={valueX} y={inline ? y : y + 18}>
              {item.value}
            </text>
            {item.note ? (
              <text className="stage-info-note" x={l.panelX} y={inline ? y + 16 : y + 33}>
                {item.note}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

export function LinuxPathsDemo({
  scenarios = ["usb", "proc", "relative", "missing"],
  title,
}: {
  scenarios?: LinuxScenarioId[];
  title?: { ko: string; en: string };
}) {
  const locale = useLocale();
  const m = useMessages().player;
  const ko = locale === "ko";
  const [preset, setPreset] = useState(useStillChoice());
  const id = scenarios[preset];
  const resolve = RESOLVE_SCENARIOS.find((s) => s.id === id);
  const frames = useMemo(
    () => (resolve ? resolveFrames(resolve, locale) : mountFrames(locale)),
    [resolve, locale],
  );
  const heading =
    title?.[locale] ??
    (ko ? "경로 해석 따라가기 (예시 시스템)" : "Following path resolution (example system)");

  return (
    <StepPlayer
      key={id}
      title={heading}
      frames={frames}
      renderStage={(frame) => {
        const s = frame.state;
        const fs = s.activeFs ? MOUNTS[s.activeFs].type : "";
        const head = s.command ? `$ ${s.command}: ` : "";
        const label = `${head}${s.current ?? ""} (${fs})${s.error ? ` ${s.error}` : ""}`;
        return (
          <>
            <LinuxStage
              state={s}
              locale={locale}
              label={label}
              l={WIDE}
              className="stage-only-wide"
            />
            <LinuxStage
              state={s}
              locale={locale}
              label={label}
              l={NARROW}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
      options={
        <>
          {scenarios.length > 1 ? (
            <>
              <span className="anim__option-label">{m.scenario}</span>
              <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
                {scenarios.map((s, i) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={i === preset}
                    onClick={() => setPreset(i)}
                  >
                    {keepText(LABELS[locale][s])}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          <code className="anim__input">
            {resolve
              ? resolve.path.startsWith("/")
                ? `open("${resolve.path}")`
                : `cwd = "${resolve.cwd}"; open("${resolve.path}")`
              : "mount /dev/sdb1 /mnt/usb; umount /mnt/usb"}
          </code>
        </>
      }
    />
  );
}
