"use client";

// 리눅스 권한 장면 두 개.
// PermissionsDemo: 위에 프로세스(사용자, 그룹)와 연 경로, 가운데 경로 칸마다 소유자:그룹과 모드 글자(종류 + 세 묶음),
//   고른 묶음 테두리와 본 비트 칸(통과 파랑, 거부 빨강), 아래에 이번 칸의 판단 세 단계(소유자인가, 그룹에 있나, 비트).
// UmaskDemo: 9비트 칸 표. 754 풀기, 요청 & ~umask, 빼기와 비교.
// 둘 다 넓은 배치와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  KLASS_SHIFT,
  accessFrames,
  modeFrames,
  modeString,
  octal,
  tripleString,
  type AccessScenario,
  type AccessState,
  type BitRow,
  type Klass,
  type ModeScenario,
  type ModeState,
} from "./frames";
import {
  ACCESS_NARROW,
  ACCESS_WIDE,
  BIT_CELL,
  BIT_GAP,
  BIT_H,
  MODE_CELL,
  MODE_NARROW,
  MODE_WIDE,
  PATH_X,
  STRIP_STEP_H,
  bitX,
  chosenY,
  modeCellX,
  modeHeight,
  stripBoxes,
  verdictX,
  type AccessLayout,
  type ModeLayout,
} from "./layout";

const KLASSES: Klass[] = ["owner", "group", "other"];

export const ACCESS_TEXT = {
  ko: {
    proc: (user: string, groups: readonly string[]) =>
      `프로세스: 사용자 ${user}, 그룹 ${groups.join(", ")}`,
    request: 'open("/srv/team/report.txt", 읽기)',
    klass: { owner: "소유자", group: "그룹", other: "그 밖" } as Record<Klass, string>,
    pass: (need: string) => `${need} 통과`,
    deny: (need: string) => `${need} 거부`,
    skipped: "보지 않음",
    isOwner: (owner: string, yes: boolean) => `소유자(${owner})인가: ${yes ? "예" : "아니오"}`,
    inGroup: (group: string, yes: boolean | null) =>
      yes === null ? "그룹은 묻지 않음" : `그룹 ${group} 에 있나: ${yes ? "예" : "아니오"}`,
    bit: (k: string, triple: string, need: string, ok: boolean) =>
      `${k} ${triple} 의 ${need}: ${ok ? "있음" : "없음"}`,
    open: "열림: 파일 서술자를 돌려준다",
    eacces: "EACCES (Permission denied)",
  },
  en: {
    proc: (user: string, groups: readonly string[]) =>
      `Process: user ${user}, groups ${groups.join(", ")}`,
    request: 'open("/srv/team/report.txt", read)',
    klass: { owner: "owner", group: "group", other: "others" } as Record<Klass, string>,
    pass: (need: string) => `${need} pass`,
    deny: (need: string) => `${need} refused`,
    skipped: "not checked",
    isOwner: (owner: string, yes: boolean) => `owner (${owner})? ${yes ? "yes" : "no"}`,
    inGroup: (group: string, yes: boolean | null) =>
      yes === null ? "group not asked" : `in group ${group}? ${yes ? "yes" : "no"}`,
    bit: (k: string, triple: string, need: string, ok: boolean) =>
      `${k} ${triple}, ${need}: ${ok ? "set" : "missing"}`,
    open: "Opened: a file descriptor is returned",
    eacces: "EACCES (Permission denied)",
  },
} as const;

export const ACCESS_LABELS: Record<Locale, Record<AccessScenario, string>> = {
  ko: { group: "그룹으로 통과", owner: "소유자 묶음만", dir: "길목에서 막힘" },
  en: {
    group: "Via group",
    owner: "Owner class only",
    dir: "Blocked on the way",
  },
};

function AccessStage({
  state,
  locale,
  label,
  l,
  className,
}: {
  state: AccessState;
  locale: Locale;
  label: string;
  l: AccessLayout;
  className: string;
}) {
  const t = ACCESS_TEXT[locale];
  const d = state.decision;
  const cur = state.current;
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      <text className="stage-perm-proc" x={PATH_X} y={l.procY}>
        {t.proc(state.proc.user, state.proc.groups)}
      </text>
      <text
        className="stage-perm-request"
        x={l.requestX}
        y={l.requestY}
        textAnchor={l.requestEnd ? "end" : "start"}
      >
        {t.request}
      </text>
      {KLASSES.map((k, i) => (
        <text
          key={k}
          className="stage-perm-head"
          x={modeCellX(l, i, 1) + MODE_CELL / 2}
          y={l.headY}
        >
          {t.klass[k]}
        </text>
      ))}
      {state.entries.map((e, row) => {
        const y = l.rowY + row * l.rowH;
        const st = state.status[row];
        const k = state.klass[row];
        const need = e.dir ? "x" : "r";
        const mode = (e.dir ? "d" : "-") + modeString(e.mode);
        return (
          <g key={e.path} className={st === "skipped" ? "stage-perm-row--skipped" : undefined}>
            {cur === row ? (
              <rect className="stage-perm-bar" x={4} y={y} width={4} height={l.barH} />
            ) : null}
            <text
              className={`stage-perm-path${cur === row ? " stage-perm-path--current" : ""}`}
              x={PATH_X}
              y={y + l.pathDy}
            >
              {e.path}
            </text>
            <text className="stage-perm-owner" x={l.ownerX} y={y + l.pathDy}>
              {`${e.owner}:${e.group}`}
            </text>
            {/* 종류 글자 */}
            <rect
              className="stage-perm-cell stage-perm-cell--type"
              x={l.modeX}
              y={y + l.cellDy}
              width={MODE_CELL}
              height={24}
            />
            <text className="stage-perm-char" x={l.modeX + MODE_CELL / 2} y={y + l.charDy}>
              {mode[0]}
            </text>
            {KLASSES.map((kk, g) =>
              [0, 1, 2].map((b) => {
                const ch = mode[1 + g * 3 + b];
                const chosen = k === kk && st !== "todo";
                const tested = chosen && ((need === "x" && b === 2) || (need === "r" && b === 0));
                const cls = tested
                  ? st === "pass"
                    ? " stage-perm-cell--pass"
                    : " stage-perm-cell--deny"
                  : "";
                return (
                  <g key={`${kk}${b}`}>
                    <rect
                      className={`stage-perm-cell${cls}`}
                      x={modeCellX(l, g, b)}
                      y={y + l.cellDy}
                      width={MODE_CELL}
                      height={24}
                    />
                    <text
                      className="stage-perm-char"
                      x={modeCellX(l, g, b) + MODE_CELL / 2}
                      y={y + l.charDy}
                    >
                      {ch}
                    </text>
                  </g>
                );
              }),
            )}
            {k && st !== "todo" ? (
              <rect
                className="stage-perm-chosen"
                x={modeCellX(l, KLASSES.indexOf(k), 0) - 3}
                y={y + chosenY(l)}
                width={MODE_CELL * 3 + 6}
                height={30}
              />
            ) : null}
            <text
              className={`stage-perm-status stage-perm-status--${st}`}
              x={l.statusX}
              y={y + l.charDy}
            >
              {st === "pass"
                ? t.pass(need)
                : st === "deny"
                  ? t.deny(need)
                  : st === "skipped"
                    ? t.skipped
                    : ""}
            </text>
          </g>
        );
      })}

      {/* 아래 띠: 이번 칸의 판단 세 단계, 끝나면 결과 */}
      {state.result !== "pending" ? (
        <text
          className={`stage-perm-result stage-perm-result--${state.result}`}
          x={l.w / 2}
          y={l.stripY + 19}
        >
          {state.result === "open" ? t.open : t.eacces}
        </text>
      ) : d && cur !== null ? (
        (() => {
          const e = state.entries[cur];
          const parts = [
            { text: t.isOwner(e.owner, d.ownerMatch), on: d.ownerMatch },
            { text: t.inGroup(e.group, d.groupMatch), on: d.groupMatch === true },
            {
              text: t.bit(
                t.klass[d.klass],
                tripleString((e.mode >> KLASS_SHIFT[d.klass]) & 7),
                d.need,
                d.ok,
              ),
              on: true,
              ok: d.ok,
            },
          ];
          return stripBoxes(l).map((box, i) => (
            <g key={i}>
              <rect
                className={`stage-perm-step${parts[i].on ? " stage-perm-step--on" : ""}${i === 2 && !d.ok ? " stage-perm-step--deny" : ""}`}
                x={box.x}
                y={box.y}
                width={box.w}
                height={STRIP_STEP_H}
              />
              <text className="stage-perm-step-label" x={box.x + box.w / 2} y={box.y + 18}>
                {parts[i].text}
              </text>
            </g>
          ));
        })()
      ) : null}
    </svg>
  );
}

export function PermissionsDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: AccessScenario[] = ["group", "owner", "dir"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => accessFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "커널의 권한 검사: 경로 칸마다 한 부류만 본다 (예시 시스템)"
      : "The kernel's permission check: one class per path entry (example system)");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      renderStage={(frame) => {
        const s = frame.state;
        // 장면 요약(스크린 리더, e2e): "/srv/team: other deny", 끝나면 "open" 또는 "eacces"
        const label =
          s.result !== "pending"
            ? s.result
            : s.current === null
              ? "start"
              : `${s.entries[s.current].path}: ${s.klass[s.current]} ${s.status[s.current]}`;
        return (
          <>
            <AccessStage
              state={s}
              locale={locale}
              label={label}
              l={ACCESS_WIDE}
              className="stage-only-wide"
            />
            <AccessStage
              state={s}
              locale={locale}
              label={label}
              l={ACCESS_NARROW}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
      options={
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
                {keepText(ACCESS_LABELS[locale][s])}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}

/* ---------- 숫자 모드와 umask ---------- */

export const MODE_TEXT = {
  ko: {
    row: {
      digits: (b: number) => `숫자 ${octal(b)}`,
      binary: () => "2진수",
      request: (b: number) => `요청 0${octal(b)}`,
      umask: (b: number) => `umask ${octal(b)}`,
      notUmask: (b: number) => `~umask ${octal(b)}`,
      result: (b: number) => `결과 ${octal(b)}`,
      minus: (b: number) => `빼기 ${octal(b)}`,
    },
    wrong: "틀림",
    same: "같음",
  },
  en: {
    row: {
      digits: (b: number) => `digits ${octal(b)}`,
      binary: () => "binary",
      request: (b: number) => `request 0${octal(b)}`,
      umask: (b: number) => `umask ${octal(b)}`,
      notUmask: (b: number) => `~umask ${octal(b)}`,
      result: (b: number) => `result ${octal(b)}`,
      minus: (b: number) => `subtract ${octal(b)}`,
    },
    wrong: "wrong",
    same: "same",
  },
} as const;

export const MODE_LABELS: Record<Locale, Record<ModeScenario, string>> = {
  ko: { "754": "754 풀기", "022": "umask 022", "027": "umask 027", "033": "umask 033" },
  en: { "754": "Decode 754", "022": "umask 022", "027": "umask 027", "033": "umask 033" },
};

const LETTERS = "rwx";

function bitText(row: BitRow, i: number, letters: boolean): string {
  const on = (row.bits >> (8 - i)) & 1;
  if (
    letters &&
    (row.kind === "result" ||
      row.kind === "binary" ||
      row.kind === "request" ||
      row.kind === "minus")
  )
    return on ? LETTERS[i % 3] : "-";
  return String(on);
}

function ModeStage({
  state,
  locale,
  label,
  l,
  className,
}: {
  state: ModeState;
  locale: Locale;
  label: string;
  l: ModeLayout;
  className: string;
}) {
  const t = MODE_TEXT[locale];
  const kl = ACCESS_TEXT[locale].klass;
  const result = state.rows.find((r) => r.kind === "result");
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${modeHeight(l, state.scenario === "754" ? 2 : 5)}`}
      role="img"
      aria-label={label}
    >
      {KLASSES.map((k, g) => (
        <g key={k}>
          <text className="stage-perm-head" x={bitX(l, g, 1) + BIT_CELL / 2} y={22}>
            {kl[k]}
          </text>
          {[0, 1, 2].map((b) => (
            <text
              key={b}
              className="stage-perm-head stage-perm-head--bit"
              x={bitX(l, g, b) + BIT_CELL / 2}
              y={40}
            >
              {`${LETTERS[b]} ${4 >> b}`}
            </text>
          ))}
        </g>
      ))}
      {state.rows.map((row, r) => {
        const y = l.rowY + r * l.rowH;
        const wrong = row.kind === "minus" && result && row.bits !== result.bits;
        return (
          <g key={`${row.kind}${r}`}>
            <text
              className={`stage-perm-rowlabel${row.fresh ? " stage-perm-rowlabel--fresh" : ""}`}
              x={l.labelX}
              y={y + l.labelDy}
            >
              {t.row[row.kind](row.bits)}
            </text>
            {row.kind === "digits"
              ? KLASSES.map((k, g) => (
                  <g key={k}>
                    <rect
                      className="stage-bit stage-bit--digit"
                      x={bitX(l, g, 0)}
                      y={y + l.cellDy}
                      width={BIT_CELL * 3 + BIT_GAP * 2}
                      height={BIT_H}
                    />
                    <text
                      className="stage-bit-label"
                      x={bitX(l, g, 1) + BIT_CELL / 2}
                      y={y + l.charDy}
                    >
                      {(row.bits >> KLASS_SHIFT[k]) & 7}
                    </text>
                  </g>
                ))
              : Array.from({ length: 9 }, (_, i) => {
                  const g = Math.floor(i / 3);
                  const b = i % 3;
                  const on = (row.bits >> (8 - i)) & 1;
                  const cls =
                    row.kind === "umask" && on
                      ? " stage-bit--off"
                      : on
                        ? row.kind === "result" || row.kind === "binary"
                          ? " stage-bit--result"
                          : row.kind === "minus"
                            ? " stage-bit--wrong"
                            : " stage-bit--on"
                        : "";
                  return (
                    <g key={i}>
                      <rect
                        className={`stage-bit${cls}`}
                        x={bitX(l, g, b)}
                        y={y + l.cellDy}
                        width={BIT_CELL}
                        height={BIT_H}
                      />
                      <text
                        className={`stage-bit-label${on ? "" : " stage-bit-label--zero"}`}
                        x={bitX(l, g, b) + BIT_CELL / 2}
                        y={y + l.charDy}
                      >
                        {bitText(row, i, state.showLetters)}
                      </text>
                    </g>
                  );
                })}
            {row.kind === "minus" ? (
              <text
                className={`stage-perm-verdict${wrong ? " stage-perm-verdict--wrong" : ""}`}
                x={verdictX(l)}
                y={y + l.charDy}
              >
                {wrong ? t.wrong : t.same}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

export function UmaskDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: ModeScenario[] = ["754", "022", "027", "033"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => modeFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "숫자 모드와 umask 를 비트로 계산하기"
      : "Numeric modes and umask, bit by bit");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      renderStage={(frame) => {
        const s = frame.state;
        const last = s.rows[s.rows.length - 1];
        const label = `${scenario}: ${last.kind} ${octal(last.bits)}`;
        return (
          <>
            <ModeStage
              state={s}
              locale={locale}
              label={label}
              l={MODE_WIDE}
              className="stage-only-wide"
            />
            <ModeStage
              state={s}
              locale={locale}
              label={label}
              l={MODE_NARROW}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
      options={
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
                {keepText(MODE_LABELS[locale][s])}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
