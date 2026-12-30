"use client";

// 컨테이너의 root (OS-022): 왼쪽이 컨테이너 안에서 보이는 사용자, 가운데가 디스크에 적힌 번호, 오른쪽이 밖에서 보이는 임자다.
// 아래 표가 안의 번호를 밖의 번호로 옮긴다(/proc/self/uid_map 그대로). 주황이 방금 쓴 줄이다.
import { Block, Board, Cross, Pill, Wire, Zone, lay, scene, type Tone } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "안의 번호가 디스크와 밖에서 읽히는 길", en: "How an inside number reads outside" },
  { scenarios, describe },
  (s, v, ko) => {
    const say = (a: string, b: string) => (ko ? a : b);
    const [inside, disk, outside] = lay(
      v.cx,
      v.pick([250, 230, 250], [116, 112, 116]),
      v.pick(75, 16),
    );
    const row = { y: v.pick(198, 160), h: v.pick(164, 142) };
    const low = row.y + v.pick(18, 13);
    const box = { w: v.pick(174, 92), h: v.pick(88, 72) };
    const tag = v.pick(18, 12);
    const noName = say("이름 없음", "no name");
    const map = v.pick({ y: 368, size: 18 }, { y: 312, size: 13 });
    /** 밖에서 보이는 임자 때문에 못 하게 된 일이 있으면 빨강 */
    const seen: Tone = s.verdict?.ok === false ? "danger" : "done";
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(68, 46)}
          w={v.pick(620, 350)}
          h={v.pick(50, 42)}
          size={v.pick(22, s.command.length > 38 ? 12.5 : 13.5)}
          label={`$ ${s.command}`}
          tone="dark"
        />
        <Zone
          key="inside"
          x={inside.x}
          w={inside.w}
          {...row}
          size={tag}
          label={say("컨테이너 안", "inside")}
          tone="active"
        />
        <Zone
          key="disk"
          x={disk.x}
          w={disk.w}
          {...row}
          size={tag}
          label={say("디스크의 파일", "file on disk")}
        />
        <Zone
          key="outside"
          x={outside.x}
          w={outside.w}
          {...row}
          size={tag}
          label={say("밖에서 보면", "seen outside")}
        />
        {s.file ? (
          <Wire
            key={`write-${s.file.name}-${s.inside.uid}`}
            from={{ x: inside.x, y: low }}
            to={{ x: disk.x, y: low }}
            arrow={!s.blocked}
            active
            broken={s.blocked}
            tone={s.blocked ? "danger" : "focus"}
          />
        ) : null}
        {s.outside ? (
          <Wire
            key={`look-${s.outside.uid}`}
            from={{ x: disk.x, y: low }}
            to={{ x: outside.x, y: low }}
            arrow
            active
            tone={seen}
          />
        ) : null}
        <Block
          key={`inside-${s.inside.uid}`}
          x={inside.x}
          y={low}
          {...box}
          size={v.pick(28, 18)}
          mono={false}
          label={String(s.inside.uid)}
          sub={s.inside.name ?? noName}
          tone="active"
        />
        {s.file ? (
          <Block
            key={`file-${s.file.name}-${s.file.owner}`}
            x={disk.x}
            y={low}
            {...box}
            size={v.pick(28, 18)}
            mono={false}
            label={String(s.file.owner)}
            sub={s.file.name}
            tone={s.blocked ? "danger" : "focus"}
          />
        ) : (
          <Block key="file-none" x={disk.x} y={low} {...box} tone="ghost" />
        )}
        {s.outside ? (
          <Block
            key={`outside-${s.outside.uid}`}
            x={outside.x}
            y={low}
            {...box}
            size={v.pick(28, 18)}
            mono={false}
            label={String(s.outside.uid)}
            sub={s.outside.name ?? noName}
            tone={seen}
          />
        ) : (
          <Block key="outside-none" x={outside.x} y={low} {...box} tone="ghost" />
        )}
        {s.blocked ? (
          <Cross key="stop" x={(inside.x + disk.x) / 2} y={low} r={v.pick(13, 8)} />
        ) : null}
        <Board
          key="map"
          x={v.cx}
          y={map.y}
          size={map.size}
          slots={2}
          title={say("번호를 옮기는 표", "the number map")}
          cols={[
            { label: say("안의 번호", "inside"), w: v.pick(180, 110) },
            { label: say("밖의 번호", "outside"), w: v.pick(180, 110) },
            { label: say("몇 개", "how many"), w: v.pick(200, 124) },
          ]}
          rows={s.map.map(({ inside: a, outside: b, count }, i) => ({
            key: `${a}-${b}`,
            cells: [String(a), String(b), String(count)],
            tone: s.used === i ? "focus" : "dark",
            lift: s.used === i,
          }))}
        />
        {s.verdict ? (
          <Pill
            key={`verdict-${s.verdict.text}`}
            x={v.cx}
            y={v.pick(476, 408)}
            size={v.pick(20, 13.5)}
            text={s.verdict.text}
            tone={s.verdict.ok ? "done" : "danger"}
          />
        ) : null}
      </>
    );
  },
);
