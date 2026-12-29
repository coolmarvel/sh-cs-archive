// 주 서버를 잃고 대기 서버를 올릴 때, 옛 주 서버가 돌아올 때, 미리 정해 놓고 자리를 바꿀 때 (DB-008).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { Two } from "./two";

export type ServerName = "primary" | "standby" | "oldPrimary" | "newPrimary" | "newStandby";
/** 두 서버에 다 있다, 한 서버에만 있다, 새 주 서버에 없거나 서로 어긋난다 */
export type OrderLook = "both" | "one" | "lost";
export interface ServerView {
  name: ServerName;
  on: boolean;
  /** 제대로 끄는 중: 쓰기는 그만 받고 남은 로그를 보낸다 */
  closing: boolean;
  orders: readonly { id: number; look: OrderLook }[];
}
export interface AppView {
  /** 지금 보는 서버 */
  to: number;
  /** 그 서버가 답한다 */
  ok: boolean;
}
export interface PromotionState {
  servers: readonly [ServerView, ServerView];
  /** 하나면 가운데, 둘이면 서버 옆에 하나씩 */
  apps: readonly AppView[];
  /** 지금 건너가는 주문과 방향 */
  crossing: { order: number; from: number } | null;
}

export function scenarios(locale: Locale): Scenario<PromotionState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: PromotionState[],
    captions: string[],
  ): Scenario<PromotionState> => ({
    label,
    frames: captions.map((caption, i): Frame<PromotionState> => ({ state: states[i], caption })),
  });
  const see = (
    t: Two,
    names: readonly [ServerName, ServerName],
    apps: readonly number[],
    look: {
      crossing?: PromotionState["crossing"];
      lost?: readonly number[];
      closing?: number;
    } = {},
  ): PromotionState => {
    const view = (i: number): ServerView => ({
      name: names[i],
      on: t.at(i).on,
      closing: look.closing === i,
      orders: t.at(i).orders.map((id) => ({
        id,
        look: look.lost?.includes(id) ? "lost" : t.shared(id) ? "both" : "one",
      })),
    });
    return {
      servers: [view(0), view(1)],
      apps: apps.map((to) => ({
        to,
        ok: t.at(to).on && t.at(to).role === "primary" && look.closing !== to,
      })),
      crossing: look.crossing ?? null,
    };
  };

  const BEFORE = ["primary", "standby"] as const;
  const AFTER = ["oldPrimary", "newPrimary"] as const;

  const lost = new Two([1, 2]);
  const failover = [see(lost, BEFORE, [0])];
  lost.order(0, 3);
  failover.push(see(lost, BEFORE, [0]));
  lost.power(0, false);
  failover.push(see(lost, BEFORE, [0]));
  lost.promote(1);
  failover.push(see(lost, AFTER, [0]));
  lost.order(1, 4);
  failover.push(see(lost, AFTER, [1]), see(lost, AFTER, [1], { lost: [3] }));

  const twin = new Two([1, 2]).order(0, 3).power(0, false).promote(1);
  const both = [see(twin, AFTER, [0, 1], { lost: [3] })];
  twin.power(0, true);
  both.push(see(twin, AFTER, [0, 1], { lost: [3] }));
  twin.order(0, 5).order(1, 4);
  both.push(see(twin, AFTER, [0, 1], { lost: [3] }), see(twin, AFTER, [0, 1], { lost: [3, 5, 4] }));
  twin.power(0, false);
  both.push(see(twin, AFTER, [1, 1], { lost: [3, 5, 4] }));

  const plan = new Two([1, 2]).order(0, 3);
  const swap = [see(plan, BEFORE, [0])];
  plan.follow(0, 1);
  swap.push(see(plan, BEFORE, [0], { crossing: { order: 3, from: 0 }, closing: 0 }));
  plan.power(0, false).promote(1);
  swap.push(see(plan, AFTER, [0]));
  plan.order(1, 4);
  swap.push(see(plan, AFTER, [1]));
  plan.demote(0).power(0, true).follow(1, 0);
  swap.push(see(plan, ["newStandby", "newPrimary"], [1], { crossing: { order: 4, from: 1 } }));

  return [
    make(ko ? "주 서버를 잃으면" : "Losing the primary", failover, [
      ko
        ? "앱은 주 서버에 주문을 넣습니다. 주문 1과 2는 대기 서버에도 있습니다."
        : "The app sends its orders to the primary. Orders 1 and 2 are on the standby as well.",
      ko
        ? "주문 3도 확정했다고 답했습니다. 아직 대기 서버로 건너가지는 않았습니다."
        : "Order 3 has been confirmed too. It has not crossed to the standby yet.",
      ko
        ? "주 서버를 잃었습니다. 대기 서버는 쓰기를 거절하니, 앱은 주문을 넣을 곳이 없습니다."
        : "The primary is lost. The standby refuses writes, so the app has nowhere to send orders.",
      ko
        ? "대기 서버를 승격합니다. 받은 로그를 끝까지 다시 하고, 이제부터 쓰기를 받습니다."
        : "The standby is promoted. It replays all the log it has received and takes writes from now on.",
      ko
        ? "앱이 새 주 서버를 보게 합니다. 주문 4부터 여기에 쌓입니다."
        : "The app is pointed at the new primary. From order 4 on, everything goes there.",
      ko
        ? "확정했다고 답했던 주문 3이 새 주 서버에는 없습니다. 건너가지 못한 만큼 잃었습니다."
        : "Order 3, which had been confirmed, is not on the new primary. What had not crossed is lost.",
    ]),
    make(ko ? "옛 주 서버가 돌아오면" : "The old one returns", both, [
      ko
        ? "승격한 뒤입니다. 앱 2는 새 주 서버를 보지만, 앱 1은 아직 옛 주소를 봅니다."
        : "After the promotion, app 2 uses the new primary, but app 1 still has the old address.",
      ko
        ? "옛 주 서버가 다시 켜졌습니다. 승격한 것을 모르니, 여전히 저를 주 서버로 압니다."
        : "The old primary comes back on. It knows nothing of the promotion and still acts as the primary.",
      ko
        ? "앱 1의 주문 5는 옛 주 서버에, 앱 2의 주문 4는 새 주 서버에 확정됩니다."
        : "Order 5 from app 1 commits on the old primary, and order 4 from app 2 on the new one.",
      ko
        ? "두 서버에 서로 다른 주문이 쌓였습니다. 저절로 합쳐지지 않습니다."
        : "The two servers now hold different orders, and nothing merges them by itself.",
      ko
        ? "옛 주 서버를 끄고 앱 1도 돌립니다. 끄는 일은 승격하기 전에 했어야 합니다."
        : "The old primary is shut off and app 1 moves over. The shutdown should have come before the promotion.",
    ]),
    make(ko ? "미리 정한 교대" : "A planned switch", swap, [
      ko
        ? "주 서버를 손보려고 자리를 바꿉니다. 주문 3은 아직 건너가지 않았습니다."
        : "The primary needs maintenance, so the two will trade places. Order 3 has not crossed yet.",
      ko
        ? "주 서버부터 제대로 끕니다. 쓰기를 그만 받고, 남은 로그를 보낸 뒤에 멈춥니다."
        : "The primary is shut down first. It stops taking writes and sends the rest of the log before it ends.",
      ko
        ? "대기 서버가 다 받았는지 확인하고 승격합니다. 확정한 주문이 모두 있습니다."
        : "Once we have checked that the standby has it all, it is promoted. Every confirmed order is there.",
      ko
        ? "앱을 새 주 서버로 돌립니다. 주문 4가 들어옵니다."
        : "The app is pointed at the new primary, and order 4 comes in.",
      ko
        ? "옛 주 서버를 대기 서버로 켭니다. 없는 주문 4만 이어 받으면 됩니다."
        : "The old primary is started as a standby. It only has to receive order 4, the one it lacks.",
    ]),
  ];
}

export const SERVER_NAMES: Record<Locale, Record<ServerName, string>> = {
  ko: {
    primary: "주 서버",
    standby: "대기 서버",
    oldPrimary: "옛 주 서버",
    newPrimary: "새 주 서버",
    newStandby: "새 대기 서버",
  },
  en: {
    primary: "primary",
    standby: "standby",
    oldPrimary: "old primary",
    newPrimary: "new primary",
    newStandby: "new standby",
  },
};

export function describe(s: PromotionState): string {
  const looks = { both: "", one: "(여기에만)", lost: "(어긋남)" } as const;
  return [
    ...s.servers.map(
      (x) =>
        `${SERVER_NAMES.ko[x.name]}${x.closing ? "(끄는 중)" : x.on ? "" : "(꺼짐)"} 주문 ${x.orders.map((o) => `${o.id}${looks[o.look]}`).join(" ")}`,
    ),
    ...s.apps.map(
      (a, i) =>
        `${s.apps.length > 1 ? `앱 ${i + 1}${i === 0 ? "은" : "는"}` : "앱은"} ${SERVER_NAMES.ko[s.servers[a.to].name]}를 봄${a.ok ? "" : ", 쓰지 못함"}`,
    ),
    s.crossing ? `주문 ${s.crossing.order} 건너감` : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
