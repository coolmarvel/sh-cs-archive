// 사용자의 번호와 이름 (OS-022, CASE-737). 파일에는 임자의 번호만 있고 이름은 /etc/passwd 에서 찾아 붙인다.
// 표(번호와 이름)와 파일(번호)을 실제로 맞춰 보며 단계를 찍는다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface Person {
  uid: number;
  name: string;
}
export interface Owned {
  file: string;
  uid: number;
}

/** 번호 하나에 붙일 이름. 표에 없으면 번호를 그대로 쓴다 */
export const nameOf = (people: readonly Person[], uid: number): string =>
  people.find((p) => p.uid === uid)?.name ?? String(uid);

/** 새 사용자의 번호: 사람에게 주는 구간(1000 ~ 60000)에서 쓰이는 가장 큰 번호의 다음 */
export const nextUid = (people: readonly Person[]): number =>
  Math.max(999, ...people.map(({ uid }) => uid).filter((uid) => uid >= 1000 && uid <= 60000)) + 1;

export interface OwnerState {
  command: string;
  people: readonly Person[];
  files: readonly Owned[];
  /** 화면에 찍힌 임자. 아직이면 null */
  shown: readonly (string | null)[];
  /** 지금 번호로 이름을 찾는 파일들 */
  looking: readonly number[];
  /** 방금 바뀐 표의 줄 (번호) */
  fresh: number | null;
  end: { text: string; ok: boolean } | null;
}

export const describe = (s: OwnerState): string =>
  [
    s.command,
    s.people.map(({ uid, name }) => `${uid}=${name}`).join(" "),
    ...s.files.map(({ file, uid }, i) => `${file} ${uid} ${s.shown[i] ?? "?"}`),
    ...(s.end ? [s.end.text] : []),
  ].join(" | ");

const ROOT: Person = { uid: 0, name: "root" };
const KIM: Person = { uid: 1001, name: "kim" };
const LEE: Person = { uid: 1002, name: "lee" };

export function scenarios(locale: Locale): Scenario<OwnerState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const at = (
    part: Partial<OwnerState> & Pick<OwnerState, "command" | "people" | "files">,
    ko: string,
    en: string,
  ): Frame<OwnerState> => ({
    state: { shown: part.files.map(() => null), looking: [], fresh: null, end: null, ...part },
    caption: say(ko, en),
  });
  /** 파일마다 표에서 찾은 이름 */
  const named = (people: readonly Person[], files: readonly Owned[], n = files.length) =>
    files.map(({ uid }, i) => (i < n ? nameOf(people, uid) : null));

  const two: readonly Owned[] = [
    { file: "report.txt", uid: 1001 },
    { file: "pay.txt", uid: 1002 },
  ];
  const all = [ROOT, KIM, LEE];

  const mine: readonly Owned[] = [
    { file: "report.txt", uid: 1001 },
    { file: "plan.txt", uid: 1001 },
  ];
  const renamed = [ROOT, { ...KIM, name: "minsu" }, LEE];

  const left = [ROOT, KIM];
  const park: Person = { uid: nextUid(left), name: "park" };
  const reused = [...left, park];
  const moved = two.map((f) => (f.uid === LEE.uid ? { ...f, uid: ROOT.uid } : f));

  return [
    {
      label: say("이름이 붙는 순간", "Where the name comes from"),
      frames: [
        at(
          { command: "ls -l", people: all, files: two },
          "디스크의 파일에는 임자의 번호만 적혀 있습니다. 이름은 없습니다.",
          "On disk, a file carries only its owner's number. There is no name.",
        ),
        at(
          { command: "ls -l", people: all, files: two, looking: [0] },
          "ls 는 1001 을 읽고 /etc/passwd 에서 그 번호의 줄을 찾습니다.",
          "ls reads 1001 and looks for the line with that number in /etc/passwd.",
        ),
        at(
          { command: "ls -l", people: all, files: two, looking: [0], shown: named(all, two, 1) },
          "그 줄에 적힌 이름이 kim 입니다. 화면에는 이름이 찍힙니다.",
          "The name on that line is kim, so that is what appears on the screen.",
        ),
        at(
          { command: "ls -l", people: all, files: two, looking: [1], shown: named(all, two) },
          "둘째 파일도 같습니다. 1002 를 찾아 lee 라고 적습니다.",
          "The second file works the same way: it finds 1002 and prints lee.",
        ),
        at(
          {
            command: "ls -ln",
            people: all,
            files: two,
            shown: ["1001", "1002"],
            end: {
              text: say("파일에 든 것은 번호뿐이다", "the file holds only a number"),
              ok: true,
            },
          },
          "-n 을 붙이면 이름을 찾지 않습니다. 파일에 적힌 그대로가 나옵니다.",
          "With -n it skips the lookup and prints what the file really holds.",
        ),
      ],
    },
    {
      label: say("이름만 바꾸면", "Changing only the name"),
      frames: [
        at(
          { command: "ls -l", people: all, files: mine, looking: [0, 1], shown: named(all, mine) },
          "파일 두 개의 임자가 1001 번입니다. 표에는 kim 이라고 되어 있습니다.",
          "Two files belong to number 1001. The table says that is kim.",
        ),
        at(
          { command: "usermod -l minsu kim", people: renamed, files: mine, fresh: 1001 },
          "이름을 바꾸면 표의 한 줄만 고쳐집니다. 파일은 건드리지 않습니다.",
          "Renaming the user rewrites one line of the table. No file is touched.",
        ),
        at(
          {
            command: "ls -l",
            people: renamed,
            files: mine,
            looking: [0, 1],
            shown: named(renamed, mine),
          },
          "다시 보면 두 파일 모두 minsu 의 것입니다. 파일이 백만 개여도 같습니다.",
          "Look again and both files belong to minsu. A million files would do the same.",
        ),
        at(
          {
            command: "id kim",
            people: renamed,
            files: mine,
            shown: named(renamed, mine),
            end: {
              text: say("번호가 같으니 파일 권한도 그대로", "same number, same file access"),
              ok: true,
            },
          },
          "없어진 것은 kim 이라는 이름뿐입니다. 커널에게는 아무 일도 없었습니다.",
          "Only the name kim is gone. As far as the kernel knows, nothing happened.",
        ),
      ],
    },
    {
      label: say("지우고 새로 만들면", "Deleting, then adding"),
      frames: [
        at(
          { command: "ls -l", people: all, files: two, shown: named(all, two) },
          "lee 가 회사를 떠납니다. pay.txt 는 lee 만 읽을 수 있는 파일입니다.",
          "lee is leaving. pay.txt is a file that only lee may read.",
        ),
        at(
          {
            command: "userdel lee",
            people: left,
            files: two,
            shown: named(left, two),
            looking: [1],
          },
          "표에서 줄이 사라집니다. 파일은 남고, ls 는 번호를 그대로 보여 줍니다.",
          "The line is gone from the table. The file stays, and ls prints the bare number.",
        ),
        at(
          {
            command: "useradd park",
            people: reused,
            files: two,
            shown: named(left, two),
            fresh: park.uid,
          },
          "새 사용자는 쓰이는 가장 큰 번호의 다음 것을 받습니다. 이번에도 1002 입니다.",
          "A new user gets the number after the highest in use. It is 1002 again.",
        ),
        at(
          { command: "ls -l", people: reused, files: two, shown: named(reused, two), looking: [1] },
          "pay.txt 의 번호가 1002 이니 이제 park 의 파일로 보입니다.",
          "pay.txt still says 1002, so it now shows up as park's file.",
        ),
        at(
          {
            command: "su park -c 'cat pay.txt'",
            people: reused,
            files: two,
            shown: named(reused, two),
            looking: [1],
            end: {
              text: say("park 이 lee 의 월급표를 읽는다", "park reads lee's pay slip"),
              ok: false,
            },
          },
          "보이기만 그런 것이 아닙니다. 커널도 번호만 보므로 정말로 읽힙니다.",
          "It is not just the display. The kernel looks only at the number, so the read works.",
        ),
        at(
          {
            command: "find / -uid 1002 -exec chown -h root:root {} +",
            people: left,
            files: moved,
            shown: named(left, moved),
            looking: [1],
            end: {
              text: say("새 사용자를 만들기 전에 정리한다", "clean up before adding anyone"),
              ok: true,
            },
          },
          "사용자를 지울 때 그 번호의 파일을 찾아 임자와 그룹을 바꾸거나 지워 둡니다.",
          "When you delete a user, find the files with that number and hand over owner and group, or delete them.",
        ),
      ],
    },
  ];
}
