// 받은 패키지를 믿는 길 (OS-023, CASE-749): 열쇠로 InRelease 의 서명을 맞추고, 거기 적힌 지문으로 Packages 를, 다시 거기 적힌 지문으로 .deb 를 맞춘다.
// 어디를 바꾸면 어디서 걸리는지는 작은 저장소를 만들어 apt 3.2 에게 보여 준 결과와 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 글의 지문. 진짜 지문은 훨씬 길다. 여기서는 네 자리만 보이려고 작은 셈으로 대신한다 */
export function mark(text: string): string {
  let h = 0x811c;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0)!, 0x0193) & 0xffff;
  return h.toString(16).padStart(4, "0");
}

/** 인터넷에서 받은 셋 */
export interface Received {
  /** .deb 의 내용 */
  deb: string;
  /** Packages 에 적힌 .deb 의 지문 */
  packages: string;
  /** InRelease 에 적힌 Packages 의 지문 */
  release: string;
  /** InRelease 의 서명: 누구의 열쇠로, 어떤 글에 했나 */
  sign: { by: string; over: string };
}
export const KEY = "A1";
export const listMark = ({ packages }: Received): string => mark(`shop.deb ${packages}`);

/** 저장소가 하는 일: 안쪽부터 지문을 적어 올라가고 마지막에 한 번 서명한다 */
export function publish(deb: string, by: string): Received {
  const packages = mark(deb);
  const release = mark(`shop.deb ${packages}`);
  return { deb, packages, release, sign: { by, over: release } };
}

export type Verdict = "ok" | "BADSIG" | "NO_PUBKEY" | "Hash Sum mismatch";
/** apt 가 하는 일: 바깥부터 하나씩 맞춰 본다 */
export const verdicts = (r: Received): [Verdict, Verdict, Verdict] => [
  r.sign.by !== KEY ? "NO_PUBKEY" : r.sign.over !== r.release ? "BADSIG" : "ok",
  r.release === listMark(r) ? "ok" : "Hash Sum mismatch",
  r.packages === mark(r.deb) ? "ok" : "Hash Sum mismatch",
];

export const HONEST = publish("shop 1.2", KEY);
const EVIL = publish("shop 1.2 + evil", "E9");

export interface TrustState {
  command: "apt update" | "apt install shop";
  got: Received;
  /** 맞춰 본 수. 0 이면 아직 */
  checked: 0 | 1 | 2 | 3;
  /** 마지막에 모두를 돌아본다 */
  done: boolean;
}

export const describe = ({ command, got, checked, done }: TrustState): string =>
  [
    command,
    `key ${KEY}, signed by ${got.sign.by}`,
    `InRelease says ${got.release}, Packages is ${listMark(got)}`,
    `Packages says ${got.packages}, shop.deb is ${mark(got.deb)}`,
    ...verdicts(got).slice(0, checked),
    ...(done ? ["done"] : []),
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<TrustState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const at = (
    got: Received,
    checked: TrustState["checked"],
    ko: string,
    en: string,
    command: TrustState["command"] = "apt update",
    done = false,
  ): Frame<TrustState> => ({ state: { command, got, checked, done }, caption: say(ko, en) });

  const debOnly: Received = { ...HONEST, deb: EVIL.deb };
  const withList: Received = { ...debOnly, packages: EVIL.packages };
  const withRelease: Received = { ...withList, release: EVIL.release };
  return [
    {
      label: say("믿음이 이어지는 길", "How trust is handed on"),
      frames: [
        at(
          HONEST,
          0,
          "열쇠는 처음부터 내 컴퓨터에 있습니다. 나머지 셋은 받은 것이라 아직 믿을 수 없습니다.",
          "The key was on my machine from the start. The other three came over the network: no trust yet.",
        ),
        at(
          HONEST,
          1,
          "InRelease 의 서명을 열쇠로 맞춰 봅니다. 맞으니 저장소가 쓴 그대로입니다.",
          "The signature on InRelease is checked with the key. It fits: this is what the repository wrote.",
        ),
        at(
          HONEST,
          2,
          "거기에 Packages 의 지문이 적혀 있습니다. 받은 것을 재어 보니 같습니다.",
          "It notes the fingerprint of Packages. The one I received measures the same.",
        ),
        at(
          HONEST,
          3,
          "Packages 에는 패키지마다 지문이 적혀 있습니다. 받은 파일도 같습니다.",
          "Packages notes a fingerprint for every package. The file I received matches as well.",
          "apt install shop",
        ),
        at(
          HONEST,
          3,
          "서명은 하나인데 저장소의 모든 파일로 이어집니다. 그래서 http 로 받아도 됩니다.",
          "One signature reaches every file in the repository. That is why plain http is good enough.",
          "apt install shop",
          true,
        ),
      ],
    },
    {
      label: say("파일을 바꿔치기하면", "If the file is swapped"),
      frames: [
        at(
          debOnly,
          2,
          "길에서 누가 shop.deb 를 제 것으로 바꿨습니다. 앞의 둘은 그대로입니다.",
          "Someone on the way swapped shop.deb for their own. The two before it are untouched.",
          "apt install shop",
        ),
        at(
          debOnly,
          3,
          "목록에 적힌 지문과 다릅니다. apt 는 이 파일을 깔지 않습니다.",
          "It differs from the fingerprint in the list. apt does not install the file.",
          "apt install shop",
        ),
        at(
          withList,
          1,
          "이번에는 Packages 까지 고쳐 둘의 지문을 맞춰 두었습니다.",
          "This time Packages was changed too, so that those two agree.",
        ),
        at(
          withList,
          2,
          "고친 만큼 Packages 의 지문도 달라졌습니다. 한 칸 앞에서 걸립니다.",
          "But changing Packages changed its own fingerprint. It is caught one step earlier.",
        ),
      ],
    },
    {
      label: say("서명한 글까지 고치면", "If the signed text is changed"),
      frames: [
        at(
          withRelease,
          0,
          "InRelease 까지 고쳤습니다. 이제 지문은 모두 서로 맞습니다.",
          "InRelease was changed as well. Now all the fingerprints agree with one another.",
        ),
        at(
          withRelease,
          1,
          "서명은 고치기 전의 글에 한 것이라 맞지 않습니다.",
          "The signature was made for the original text, so it no longer fits.",
        ),
        at(
          EVIL,
          0,
          "그래서 제 열쇠로 새로 서명했습니다. 글과 서명은 서로 맞습니다.",
          "So the attacker signs again with their own key. Text and signature now fit each other.",
        ),
        at(
          EVIL,
          1,
          "그 열쇠는 내 컴퓨터에 없습니다. 저장소의 열쇠 없이는 어디를 고쳐도 걸립니다.",
          "That key is not on my machine. Without the repository's key, every change is caught.",
        ),
      ],
    },
  ];
}
