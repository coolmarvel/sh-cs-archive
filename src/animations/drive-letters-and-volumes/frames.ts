// 드라이브 문자와 볼륨 (OS-003). 첫 시나리오는 문자에서 볼륨을 찾아가고 이름표를 바꿔 달아 본다.
// 둘째는 볼륨을 다른 볼륨의 빈 폴더에 붙인 것(탑재된 폴더)을 지나가는 경로다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type VolumeId = 3 | 4;
export const volumeName = (id: VolumeId) => `HarddiskVolume${id}`;

export interface Label {
  letter: string;
  volume: VolumeId;
}

/** 볼륨에 든 것. 이름표를 바꿔도 변하지 않는다 */
export const CONTENT: Record<VolumeId, readonly string[]> = {
  3: ["\\Windows", "\\Mnt\\DDrive"],
  4: ["\\data\\report.txt", "\\photos\\cat.jpg"],
};

/** 문자 하나와 그 뒤의 경로로 파일을 찾는다. 이름표가 없으면 null */
export function find(labels: readonly Label[], path: string): { volume: VolumeId } | null {
  const hit = labels.find((l) => l.letter === path.slice(0, 2).toUpperCase());
  return hit && CONTENT[hit.volume].includes(path.slice(2)) ? { volume: hit.volume } : null;
}

export interface LettersState {
  kind: "letters";
  path: string;
  labels: Label[];
  /** 어디까지 찾았나 */
  reached: "path" | "label" | "volume" | "missing";
  /** 이번에 바꿔 단 이름표 */
  moved: boolean;
}

export interface FolderState {
  kind: "folder";
  /** 경로의 조각들 */
  parts: string[];
  /** 앞에서부터 따라간 조각의 수 */
  walked: number;
  /** 지금 있는 볼륨. 아직 시작하지 않았으면 null */
  at: VolumeId | null;
  /** 볼륨 4 로 건너가는 중 */
  crossing: boolean;
}

export type DriveState = LettersState | FolderState;

const HOME: Label[] = [
  { letter: "C:", volume: 3 },
  { letter: "D:", volume: 4 },
];
const RENAMED: Label[] = [
  { letter: "C:", volume: 3 },
  { letter: "E:", volume: 4 },
];
export const FOLDER_PATH = ["C:", "Mnt", "DDrive", "photos", "cat.jpg"];
export const DIRECT_PATH = ["D:", "photos", "cat.jpg"];

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: DriveState): string {
  if (s.kind === "folder")
    return `${s.parts.join("\\")} | walked ${s.walked} of ${s.parts.length} | on ${s.at ? volumeName(s.at) : "nothing yet"}${s.crossing ? " | crossing" : ""}`;
  const labels = s.labels.map((l) => `${l.letter} -> ${volumeName(l.volume)}`).join(", ");
  return `${s.path} | ${labels} | ${s.reached}`;
}

export function scenarios(locale: Locale): Scenario<DriveState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (state: DriveState, ko: string, en: string): Frame<DriveState> => ({
    state,
    caption: say(ko, en),
  });
  const OLD = "D:\\data\\report.txt";
  const NEW = "E:\\data\\report.txt";
  const letters = (more: Partial<LettersState>): LettersState => ({
    kind: "letters",
    path: OLD,
    labels: HOME,
    reached: "path",
    moved: false,
    ...more,
  });
  const folder = (more: Partial<FolderState>): FolderState => ({
    kind: "folder",
    parts: FOLDER_PATH,
    walked: 0,
    at: null,
    crossing: false,
    ...more,
  });
  return [
    {
      label: say("이름표 따라가기", "Following a letter"),
      frames: [
        step(
          letters({}),
          "파일을 하나 엽니다. 경로가 D: 로 시작합니다. 원통 둘은 이 컴퓨터의 볼륨입니다.",
          "We open a file. Its path begins with D:. The two cylinders are the volumes of this computer.",
        ),
        step(
          letters({ reached: "label" }),
          "윈도우는 목록에서 D: 를 찾습니다. HarddiskVolume4 를 가리키는 이름표입니다.",
          "Windows looks D: up in a list. It is a label that points at HarddiskVolume4.",
        ),
        step(
          letters({ reached: "volume" }),
          "문자의 일은 여기까지입니다. 나머지는 그 볼륨의 뿌리에서부터 찾습니다.",
          "That is all the letter does. The rest is looked up from the root of that volume.",
        ),
        step(
          letters({ labels: RENAMED, moved: true }),
          "그 볼륨의 이름표를 E: 로 바꿔 답니다. 볼륨에 든 파일은 그대로입니다.",
          "Now we give that volume the label E: instead. The files on the volume stay as they are.",
        ),
        step(
          letters({ labels: RENAMED, reached: "missing" }),
          "옛 경로로 열면 실패합니다. 파일은 있는데 목록에 D: 가 없습니다.",
          "Opening the old path fails. The file is there, but the list has no D: any more.",
        ),
        step(
          letters({ labels: RENAMED, path: NEW, reached: "volume" }),
          "앞을 E: 로 고치면 같은 파일이 열립니다. 문자는 디스크가 아니라 이름표입니다.",
          "Change the front to E: and the same file opens. A letter is a label, not a disk.",
        ),
      ],
    },
    {
      label: say("폴더에 붙이기", "Attached to a folder"),
      frames: [
        step(
          folder({}),
          "볼륨 4 를 D: 뿐 아니라 C: 의 빈 폴더 \\Mnt\\DDrive 에도 붙여 두었습니다.",
          "Besides D:, volume 4 is also attached to the empty folder \\Mnt\\DDrive of C:.",
        ),
        step(
          folder({ walked: 3, at: 3 }),
          "C: 의 볼륨 3 에서 Mnt, DDrive 를 차례로 따라갑니다.",
          "On volume 3, the one behind C:, we follow Mnt and then DDrive.",
        ),
        step(
          folder({ walked: 3, at: 3, crossing: true }),
          "DDrive 에는 파일 대신 표시가 하나 있습니다. 여기서부터 볼륨 4 라는 뜻입니다.",
          "In place of files, DDrive holds a marker. It says that volume 4 begins here.",
        ),
        step(
          folder({ walked: 5, at: 4 }),
          "나머지 photos\\cat.jpg 는 볼륨 4 의 뿌리에서부터 찾습니다.",
          "The rest, photos\\cat.jpg, is looked up from the root of volume 4.",
        ),
        step(
          folder({ parts: DIRECT_PATH, walked: 3, at: 4 }),
          "D: 로 열어도 같은 파일입니다. 볼륨 하나에 가는 길이 둘입니다.",
          "Opened through D: it is the same file. One volume, two roads to it.",
        ),
      ],
    },
  ];
}
