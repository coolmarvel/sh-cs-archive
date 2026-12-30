// "apt update 는 아무것도 깔지 않는다: 목록과 패키지" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const APT_UPDATE_THEN_INSTALL_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "보안 판이 나왔다는 소식을 듣고 `apt update` 만 돌렸다. 지금 이 컴퓨터는?",
      en: "You hear of a security update and run only `apt update`. What about this computer now?",
    },
    choices: [
      { ko: "새 판이 깔려 돌고 있다", en: "The new version is installed and running" },
      {
        ko: "새 판이 있다는 것만 알고, 깔린 것은 옛 판이다",
        en: "It knows about the new version, but the old one is installed",
      },
      {
        ko: "새 판이 깔렸고 다시 켜면 바뀐다",
        en: "The new version is installed and takes over after a restart",
      },
      { ko: "옛 판이 지워졌다", en: "The old version has been removed" },
    ],
    answer: 1,
    explanation: {
      ko: "`apt update` 는 목록만 받습니다. 새 판을 까는 것은 이어서 돌리는 `apt upgrade` 입니다.",
      en: "`apt update` fetches only the list. Installing the new version is up to `apt upgrade`, which you run next.",
    },
  },
  {
    prompt: {
      ko: "갓 띄운 우분투 컨테이너에서 `apt install jq` 가 `Unable to locate package jq` 로 끝났다. `jq` 는 우분투의 저장소에 있다. 까닭은?",
      en: "In a fresh Ubuntu container `apt install jq` ends in `Unable to locate package jq`. `jq` is in Ubuntu's repository. Why does this happen?",
    },
    choices: [
      { ko: "인터넷이 끊겼다", en: "The network is down" },
      { ko: "root 가 아니다", en: "You are not root" },
      { ko: "이 컴퓨터에 아직 목록이 없다", en: "This machine has no list yet" },
      { ko: "저장소가 요청을 거절했다", en: "The repository refused the request" },
    ],
    answer: 2,
    explanation: {
      ko: "이미지에는 목록이 들어 있지 않습니다. `apt` 는 빈 목록만 보고 답하며, 저장소에는 묻지도 않습니다. `apt update` 를 먼저 합니다.",
      en: "The image comes without a list. `apt` answers from the empty list without asking the repository. Run `apt update` first.",
    },
  },
  {
    prompt: {
      ko: "Dockerfile 에 `RUN apt-get update` 와 `RUN apt-get install -y cron` 이 따로 있다. 반년 뒤 둘째 줄에 `jq` 를 더해 같은 컴퓨터에서 다시 만들었더니 `404` 가 나왔다. 까닭은?",
      en: "A Dockerfile has `RUN apt-get update` and `RUN apt-get install -y cron` on separate lines. Half a year later you add `jq` to the second line, build again on the same machine, and get `404`. Why?",
    },
    choices: [
      {
        ko: "첫 줄은 지난번 결과를 그대로 써서 목록이 반년 전 것이다",
        en: "The first line reused last time's result, so the list is half a year old",
      },
      {
        ko: "`jq` 와 `cron` 은 함께 깔 수 없다",
        en: "`jq` and `cron` cannot be installed together",
      },
      { ko: "`-y` 는 패키지 하나에만 듣는다", en: "`-y` works for one package only" },
      {
        ko: "도커 안에서는 저장소에 접속할 수 없다",
        en: "Repositories cannot be reached from inside Docker",
      },
    ],
    answer: 0,
    explanation: {
      ko: "바뀌지 않은 줄은 다시 돌지 않습니다. 낡은 목록에 적힌 파일을 달라고 했는데 저장소는 이미 새 판으로 바꾸어 두었습니다. 두 줄을 한 줄로 합칩니다.",
      en: "Unchanged lines do not run again. The old list named a file that the repository has since replaced. Put both commands on one line.",
    },
  },
  {
    prompt: {
      ko: "`apt update` 가 `Hit:1 http://archive.ubuntu.com/ubuntu resolute InRelease` 를 찍었다. 무슨 뜻인가?",
      en: "`apt update` prints `Hit:1 http://archive.ubuntu.com/ubuntu resolute InRelease`. What does it mean?",
    },
    choices: [
      { ko: "받다가 실패했다", en: "Fetching failed" },
      { ko: "새 목록을 받았다", en: "A new list was fetched" },
      { ko: "저장소가 이 컴퓨터를 막았다", en: "The repository blocked this machine" },
      {
        ko: "바뀐 것이 없어 가진 것을 그대로 쓴다",
        en: "Nothing has changed, so the copy at hand is kept",
      },
    ],
    answer: 3,
    explanation: {
      ko: "저장소가 바뀌지 않았다(304)고 답한 것입니다. 새로 받았으면 `Get`, 실패했으면 `Err` 라고 찍습니다.",
      en: "The repository answered that it has not changed (304). A fresh download prints `Get`, and a failure prints `Err`.",
    },
  },
];
