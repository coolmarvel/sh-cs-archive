// 앱 하나가 서버 둘에 붙어 있는 배치: 왼쪽이 앱, 오른쪽 위와 아래가 서버다 (DB-008).
import { Cross, Device, Pill, Wire, Zone, type StageView, type Tone } from "@/components/stage";

export function appServers(v: StageView) {
  const y = [v.pick(140, 112), v.pick(400, 348)] as const;
  const zone = { x: v.pick(612, 244), w: v.pick(616, 288), h: v.pick(200, 196) };
  return {
    y,
    zone,
    app: { x: v.pick(116, 48), y: v.pick(270, 230), size: v.pick(130, 64) },
    /** 서버 칸 안의 왼쪽 자리와 가운데, 오른쪽 자리 */
    x: (i: number) => zone.x + v.pick([-196, 4, 204], [-90, 2, 94])[i],
    box: { w: v.pick(174, 84), h: v.pick(84, 62) },
    inside: (i: number) => y[i] + v.pick(14, 12),
    /** 앱과 서버를 잇는 선의 두 끝 */
    line: (i: number) => ({
      from: { x: v.pick([194, 178], [78, 76])[i], y: v.pick([226, 302], [196, 256])[i] },
      to: { x: v.pick(294, 97), y: y[i] + v.pick([10, -10], [34, -34])[i] },
    }),
    /** 선 위의 글. i 는 어느 서버로 가는 선인가 */
    onLine: (i: number) => ({ x: v.pick(222, 50), y: v.pick([150, 390], [146, 314])[i] }),
  };
}
export type AppServers = ReturnType<typeof appServers>;

export interface LineLook {
  text?: string;
  tone: Tone;
  /** 답이 돌아오는 쪽으로 흐른다 */
  back?: boolean;
  refused?: boolean;
}

export function drawApp(
  v: StageView,
  L: AppServers,
  names: readonly [string, string],
  lines: readonly [LineLook | null, LineLook | null],
  appLabel: string,
) {
  return [
    ...names.map((name, i) => (
      <Zone
        key={`zone-${i}`}
        x={L.zone.x}
        y={L.y[i]}
        w={L.zone.w}
        h={L.zone.h}
        size={v.pick(18, 13)}
        label={name}
      />
    )),
    ...lines.flatMap((look, i) => {
      const { from, to } = L.line(i);
      const [a, b] = look?.back ? [to, from] : [from, to];
      return [
        <Wire
          key={`line-${i}`}
          from={a}
          to={b}
          tone={look?.tone}
          active={Boolean(look)}
          arrow={Boolean(look)}
        />,
        look?.refused ? (
          <Cross
            key={`cross-${i}`}
            x={(from.x + to.x) / 2}
            y={(from.y + to.y) / 2}
            r={v.pick(15, 9)}
          />
        ) : null,
        look?.text ? (
          <Pill
            key={`text-${i}`}
            {...L.onLine(i)}
            size={v.pick(18, 12.5)}
            text={look.text}
            tone={look.tone}
          />
        ) : null,
      ];
    }),
    <Device key="app" kind="pc" {...L.app} label={appLabel} tone="active" />,
  ];
}
