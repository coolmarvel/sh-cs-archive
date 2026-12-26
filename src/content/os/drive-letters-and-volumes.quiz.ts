// "드라이브 문자와 볼륨" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const DRIVE_LETTERS_AND_VOLUMES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "D: 이던 볼륨의 문자를 E: 로 바꿨다. 그 볼륨에 든 파일은?",
      en: "The letter of a volume is changed from D: to E:. What about the files on it?",
    },
    choices: [
      { ko: "모두 지워진다", en: "They are all deleted" },
      {
        ko: "그대로 있고, E: 로 시작하는 경로로 열린다",
        en: "They stay, and open with a path that begins with E:",
      },
      { ko: "D: 로도 E: 로도 열린다", en: "They open through both D: and E:" },
      { ko: "C: 로 옮겨진다", en: "They are moved to C:" },
    ],
    answer: 1,
    explanation: {
      ko: "드라이브 문자는 볼륨을 가리키는 이름표다. 이름표를 바꿔 달아도 볼륨의 내용은 변하지 않는다. 대신 D: 로 적어 둔 경로는 더는 통하지 않는다.",
      en: "A drive letter is a label that points at a volume. Changing the label does not touch what is on the volume. Paths written with D:, however, no longer work.",
    },
  },
  {
    prompt: {
      ko: "D:\\ 에서 cd .. 을 여러 번 했다. 어디에 있나?",
      en: "You are at D:\\ and type cd .. several times. Where are you?",
    },
    choices: [
      { ko: "C:\\", en: "C:\\" },
      { ko: "모든 드라이브를 품는 맨 위", en: "At a top that holds all the drives" },
      { ko: "D:\\", en: "D:\\" },
      { ko: "오류가 나고 창이 닫힌다", en: "There is an error and the window closes" },
    ],
    answer: 2,
    explanation: {
      ko: "뿌리가 드라이브 문자마다 따로 있고, 뿌리 위로는 올라가지 못한다. 드라이브를 옮기려면 C: 처럼 문자를 적는다.",
      en: "Every letter has a root of its own, and nothing gets above it. To change drives you type the letter, such as C:.",
    },
  },
  {
    prompt: {
      ko: "볼륨 4 를 C:\\Mnt\\DDrive 폴더에 붙였다. 여기에 10GB 파일을 두면 어디의 자리가 줄어드나?",
      en: "Volume 4 is attached to the folder C:\\Mnt\\DDrive. A 10 GB file is put there. Which volume loses the space?",
    },
    choices: [
      { ko: "C: 의 볼륨", en: "The volume of C:" },
      { ko: "볼륨 4", en: "Volume 4" },
      { ko: "두 볼륨 모두", en: "Both volumes" },
      { ko: "아무 데도 줄지 않는다", en: "Neither of them" },
    ],
    answer: 1,
    explanation: {
      ko: "그 폴더에서부터는 볼륨 4 다. 경로가 C: 로 시작해도 파일은 볼륨 4 에 놓인다.",
      en: "From that folder on, you are on volume 4. The path begins with C:, but the file lies on volume 4.",
    },
  },
  {
    prompt: {
      ko: "내 창에서 net use Z: 로 만든 Z: 를, 다른 계정으로 도는 서비스가 열지 못한다. 까닭은?",
      en: "You made Z: with net use in your window, but a service under another account cannot open it. Why?",
    },
    choices: [
      { ko: "서비스는 네트워크를 쓸 수 없다", en: "Services cannot use the network" },
      { ko: "Z: 는 다시 켜야 생긴다", en: "Z: only appears after a restart" },
      { ko: "이런 문자는 로그인마다 따로 있다", en: "Such letters belong to one logon session" },
      { ko: "Z 는 예약된 문자다", en: "Z is a reserved letter" },
    ],
    answer: 2,
    explanation: {
      ko: "로그인한 사람이 만든 문자는 그 로그인에만 보인다. 서비스에는 \\\\server\\share 를 그대로 적어 준다.",
      en: "A letter made by someone who is logged on is visible only in that logon. Give the service \\\\server\\share itself.",
    },
  },
];
