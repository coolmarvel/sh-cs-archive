"use client";

// .reg 파일 (OS-008). 왼쪽(좁은 화면은 위)이 레지스트리의 키, 오른쪽(아래)이 파일이다.
// 선의 방향이 내보내기와 가져오기를 가른다. 둘째 시나리오는 파일의 줄을 하나씩 짚으며 키가 바뀌는 것을 보인다.
import { Block, Board, ScenePlayer, Wire, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  CLEAN,
  KEY,
  LINES,
  TEMP,
  describe,
  scenarios,
  type LinesState,
  type RestoreState,
} from "./frames";

/** 장면에 적는 짧은 이름. 파일에는 긴 이름을 그대로 쓴다 */
const SHORT = "HKCU\\Software\\App";
function Restore({ s, v, ko }: { s: RestoreState; v: StageView; ko: boolean }) {
  const values = Object.entries(s.registry[KEY]);
  const cleaned = s.file.length === CLEAN.length;
  const exporting = s.act === "export";
  const importing = s.act === "import";
  const reg = { x: v.pick(212, 200), y: v.pick(276, 116) };
  const file = { x: v.pick(698, 200), y: v.pick(276, 352) };
  const size = v.pick(22, 14);
  const color = (name: string): Tone => {
    if (!s.now.includes(name)) return "dark";
    if (s.act === "edit") return "focus";
    if (s.act === "look") return "danger";
    return exporting ? "active" : "done";
  };
  // 머리말은 두 파일에서 같으므로 장면에서는 뺀다
  const lines = s.file.slice(1);
  const wire = v.narrow
    ? { a: { x: 200, y: 202 }, b: { x: 200, y: 254 } }
    : { a: { x: 410, y: 300 }, b: { x: 468, y: 300 } };
  return (
    <>
      <Board
        key="registry"
        x={reg.x}
        y={reg.y}
        size={size}
        slots={3}
        title={SHORT}
        cols={[
          { label: ko ? "이름" : "name", w: v.pick(182, 170) },
          { label: ko ? "데이터" : "data", w: v.pick(178, 150) },
        ]}
        rows={values.map(([name, data]) => ({
          key: name,
          cells: [name, data],
          tone: color(name),
          lift: s.now.includes(name),
        }))}
      />
      <Board
        key="file"
        x={file.x}
        y={file.y}
        size={size}
        slots={CLEAN.length - 1}
        title="app.reg"
        cols={[{ label: ko ? "머리말 아래의 줄" : "lines below the header", w: v.pick(436, 330) }]}
        rows={lines.map((line, i) => {
          const first = cleaned && i === 0;
          const named = s.now.some((n) => line.startsWith(`"${n}"=`));
          const used = (importing || exporting) && (named || first);
          return {
            key: line,
            cells: [line],
            tone: first ? "danger" : used ? (exporting ? "active" : "done") : "dark",
            lift: used,
            dim: s.act === "edit" || s.act === "look",
          };
        })}
      />
      {exporting ? <Wire key="out" from={wire.a} to={wire.b} tone="active" active arrow /> : null}
      {importing ? <Wire key="in" from={wire.b} to={wire.a} tone="done" active arrow /> : null}
    </>
  );
}

function Lines({ s, v, ko }: { s: LinesState; v: StageView; ko: boolean }) {
  const values = Object.entries(s.registry[KEY]);
  const erased = s.now !== null && s.now !== KEY && !(s.now in s.registry[KEY]);
  const size = v.pick(19, 14);
  const file = { x: v.pick(300, 196), y: v.pick(270, 116) };
  const reg = { x: v.pick(772, 196), y: v.pick(214, 318) };
  const temp = { y: v.pick(424, 428) };
  // 표의 줄 높이(boards.tsx)를 글자 크기로 되짚어, 선이 이번 줄에서 나가 바뀐 자리로 간다
  const lineY = file.y + size * (2.4 * s.at - 3.075);
  const slotY = (i: number) => reg.y + size * (0.525 + 2.4 * i);
  const hit = s.now === TEMP ? temp.y : slotY(s.now === "Old" ? 1 : 0);
  const tone = (i: number): Tone => {
    if (i !== s.at) return "dark";
    if (LINES[i].includes("=-") || LINES[i].startsWith("[-")) return "danger";
    return i === 0 ? "focus" : LINES[i].startsWith("[") ? "active" : "done";
  };
  return (
    <>
      <Board
        key="file"
        x={file.x}
        y={file.y}
        size={size}
        slots={LINES.length}
        title="app.reg"
        cols={[
          {
            label: ko ? "위에서부터 한 줄씩" : "from the top, one line at a time",
            w: v.pick(500, 364),
          },
        ]}
        rows={LINES.map((line, i) => ({
          key: line,
          cells: [line],
          tone: tone(i),
          lift: i === s.at,
          dim: i > s.at,
        }))}
      />
      <Board
        key="registry"
        x={reg.x}
        y={reg.y}
        size={size}
        slots={2}
        title={SHORT}
        cols={[
          { label: ko ? "이름" : "name", w: v.pick(140, 170) },
          { label: ko ? "데이터" : "data", w: v.pick(140, 150) },
        ]}
        rows={values.map(([name, data]) => ({
          key: name,
          cells: [name, data],
          tone: s.now === name ? "done" : s.now === KEY ? "active" : "dark",
          lift: s.now === name,
        }))}
      />
      <Block
        key={`temp${TEMP in s.registry}`}
        x={reg.x}
        y={temp.y}
        w={v.pick(280, 320)}
        h={v.pick(64, 34)}
        size={v.pick(19, 14)}
        label={TEMP in s.registry ? `${SHORT.slice(SHORT.lastIndexOf("\\") + 1)}\\Temp` : undefined}
        sub={TEMP in s.registry && !v.narrow ? (ko ? "안쪽 키" : "a key inside") : undefined}
        tone={TEMP in s.registry ? "idle" : "ghost"}
      />
      {s.at > 0 && !v.narrow ? (
        <Wire
          key={`act${s.at}`}
          from={{ x: 566, y: lineY }}
          to={{ x: 620, y: hit }}
          tone={erased ? "danger" : s.now === KEY ? "active" : "done"}
          active
          arrow
        />
      ) : null}
    </>
  );
}

export function RegistryRegFilesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "내보내기와 가져오기" : "Export and import"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "restore" ? Restore({ s, v, ko }) : Lines({ s, v, ko }))}
    </ScenePlayer>
  );
}
