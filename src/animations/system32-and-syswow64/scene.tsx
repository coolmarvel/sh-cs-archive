"use client";

// System32 와 SysWOW64 (OS-003). 왼쪽(좁은 화면은 위)이 묻는 프로그램, 가운데가 리디렉터, 오른쪽(좁은 화면은 아래)이 두 폴더다.
import {
  Block,
  Cross,
  Device,
  Say,
  ScenePlayer,
  Wire,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  describe,
  resolve,
  scenarios,
  type AskState,
  type Bits,
  type Folder,
  type NameState,
} from "./frames";

const tone = (bits: Bits): "active" | "focus" => (bits === 64 ? "active" : "focus");

/** 두 폴더의 자리 */
const folderAt = (v: StageView, f: Folder) =>
  v.pick({ x: 772, y: f === "System32" ? 214 : 384 }, { x: f === "System32" ? 104 : 296, y: 322 });
const programAt = (v: StageView) => v.pick({ x: 150, y: 299 }, { x: 70, y: 186 });
const gateAt = (v: StageView) => v.pick({ x: 432, y: 299 }, { x: 262, y: 186 });

function Program({ v, bits, ko }: { v: StageView; bits: Bits; ko: boolean }) {
  const at = programAt(v);
  return (
    <Block
      key={`program${bits}`}
      x={at.x}
      y={at.y}
      w={v.pick(190, 106)}
      h={v.pick(92, 58)}
      size={v.pick(24, 15)}
      mono={false}
      label={ko ? `${bits}비트` : `${bits}-bit`}
      sub={ko ? "프로그램" : "program"}
      tone={tone(bits)}
    />
  );
}

/** 프로그램에서 관문까지, 관문에서 폴더까지의 선 */
function Path({
  v,
  to,
  color,
  broken = false,
}: {
  v: StageView;
  to: Folder | null;
  color: Tone;
  broken?: boolean;
}) {
  const p = programAt(v);
  const g = gateAt(v);
  const f = to ? folderAt(v, to) : null;
  return (
    <>
      <Wire
        key="ask"
        from={{ x: p.x + v.pick(116, 63), y: p.y }}
        to={{ x: g.x - v.pick(98, 74), y: g.y }}
        tone={color}
        active
        arrow
      />
      {f ? (
        <Wire
          key="open"
          from={v.pick(
            { x: g.x + 104, y: g.y },
            { x: g.x + (to === "System32" ? -56 : 24), y: g.y + 40 },
          )}
          to={v.pick(
            { x: f.x - 176, y: f.y },
            { x: f.x + (to === "System32" ? 24 : 0), y: f.y - 46 },
          )}
          tone={color}
          active={!broken}
          broken={broken}
          arrow
        />
      ) : null}
    </>
  );
}

function FolderBox({
  v,
  f,
  bits,
  on,
  file,
  size,
  ko,
}: {
  v: StageView;
  f: Folder;
  bits: Bits;
  on: boolean;
  /** 폴더에서 찾은 파일 이름과 그 아래 글자 */
  file?: string;
  size?: string;
  ko: boolean;
}) {
  const at = folderAt(v, f);
  return (
    <>
      <Device
        key={`folder${f}`}
        kind="folder"
        x={at.x - v.pick(118, 56)}
        y={v.pick(at.y, at.y - 14)}
        size={v.pick(80, 46)}
        tone={on ? tone(bits) : "idle"}
      />
      <Say
        key={`name${f}`}
        x={at.x + v.pick(42, 24)}
        y={at.y - v.pick(38, 24)}
        text={f}
        size={v.pick(21, 14)}
        mono
        tone={on ? tone(bits) : undefined}
      />
      <Say
        key={`bits${f}`}
        x={at.x + v.pick(42, 24)}
        y={at.y - v.pick(12, 6)}
        text={ko ? `${bits}비트용` : `${bits}-bit files`}
        size={v.pick(17, 12.5)}
        dim={!on}
      />
      {file ? (
        <Block
          key={`file${f}`}
          x={v.pick(at.x + 42, at.x)}
          y={at.y + v.pick(34, 44)}
          w={v.pick(212, 158)}
          h={v.pick(52, 42)}
          depth={v.pick(8, 5)}
          size={v.pick(19, 13)}
          label={file}
          sub={size}
          tone="done"
          lift
        />
      ) : null}
    </>
  );
}

function Ask({ s, v, ko }: { s: AskState; v: StageView; ko: boolean }) {
  const a = resolve(s.bits, s.path);
  const color = tone(s.bits);
  const file = s.path.split("\\").at(-1)!;
  const bytes = a.size?.toLocaleString("en-US");
  const gate = gateAt(v);
  const work = {
    plain: ko ? "64비트는 그냥 둔다" : "leaves 64-bit alone",
    redirected: ko ? "SysWOW64 로 돌린다" : "turns to SysWOW64",
    alias: ko ? "별명을 알아본다" : "knows this alias",
    exempt: ko ? "돌리지 않는 폴더" : "an exempt folder",
  }[a.route];
  return (
    <>
      <Block
        key={`path${s.path}`}
        x={v.cx}
        y={v.pick(84, 62)}
        w={v.pick(620, 364)}
        h={v.pick(58, 42)}
        size={v.pick(24, 14)}
        label={`C:\\Windows\\${s.path}`}
        tone={s.path.startsWith("Sysnative") ? "violet" : "dark"}
      />
      <Program v={v} bits={s.bits} ko={ko} />
      <Block
        key="gate"
        x={gate.x}
        y={gate.y}
        w={v.pick(186, 146)}
        h={v.pick(112, 62)}
        size={v.pick(21, 13.5)}
        mono={false}
        label={ko ? "리디렉터" : "redirector"}
        sub={work}
        tone={a.route === "plain" ? "dark" : a.route === "redirected" ? "focus" : "violet"}
        lift={a.route !== "plain"}
      />
      <Path v={v} to={a.folder} color={color} broken={a.size === null} />
      {(["System32", "SysWOW64"] as const).map((f) => (
        <FolderBox
          key={f}
          v={v}
          f={f}
          bits={f === "System32" ? 64 : 32}
          on={a.folder === f && a.size !== null}
          file={a.folder === f && a.size !== null ? file : undefined}
          size={ko ? `${bytes} 바이트` : `${bytes} bytes`}
          ko={ko}
        />
      ))}
      {a.size === null ? (
        <Cross
          key="none"
          x={a.folder ? folderAt(v, a.folder).x + v.pick(42, 0) : gate.x}
          y={a.folder ? folderAt(v, a.folder).y + v.pick(34, 42) : gate.y + v.pick(88, 56)}
          r={v.pick(18, 12)}
        />
      ) : null}
    </>
  );
}

function Names({ s, v, ko }: { s: NameState; v: StageView; ko: boolean }) {
  const gate = gateAt(v);
  const program = s.program ?? 32;
  const goes: Folder = s.redirector ? "SysWOW64" : "System32";
  const wrong = s.windows === 64 && program === 32 && !s.redirector;
  return (
    <>
      <Block
        key="windows"
        x={v.cx}
        y={v.pick(84, 62)}
        w={v.pick(420, 240)}
        h={v.pick(58, 42)}
        size={v.pick(24, 16)}
        mono={false}
        label={ko ? `${s.windows}비트 윈도우` : `${s.windows}-bit Windows`}
        tone={tone(s.windows)}
      />
      <Program v={v} bits={program} ko={ko} />
      <Block
        key="gate"
        x={gate.x}
        y={gate.y}
        w={v.pick(186, 146)}
        h={v.pick(112, 62)}
        size={v.pick(20, 13)}
        mono={!s.redirector}
        label={s.redirector ? (ko ? "리디렉터" : "redirector") : "System32"}
        sub={
          s.redirector
            ? ko
              ? "System32 를 돌린다"
              : "turns System32"
            : ko
              ? "라고 적어 두었다"
              : "is written in it"
        }
        tone={s.redirector ? "focus" : "dark"}
        lift={s.redirector}
      />
      <Path v={v} to={goes} color={wrong ? "danger" : tone(program)} broken={wrong} />
      <FolderBox
        v={v}
        f="System32"
        bits={s.windows}
        on={goes === "System32" && !wrong}
        file="user32.dll"
        size={ko ? `${s.windows}비트` : `${s.windows}-bit`}
        ko={ko}
      />
      {s.second ? (
        <FolderBox
          v={v}
          f="SysWOW64"
          bits={32}
          on={goes === "SysWOW64"}
          file="user32.dll"
          size={ko ? "32비트" : "32-bit"}
          ko={ko}
        />
      ) : null}
      {wrong ? (
        <Cross key="unfit" x={v.pick(576, 166)} y={v.pick(258, 250)} r={v.pick(17, 11)} />
      ) : null}
    </>
  );
}

export function System32AndSyswow64Scene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 경로가 두 폴더로 갈리는 까닭" : "How one path leads to two folders"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "ask" ? Ask({ s, v, ko }) : Names({ s, v, ko }))}
    </ScenePlayer>
  );
}
