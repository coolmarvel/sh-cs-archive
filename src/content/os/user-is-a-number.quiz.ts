// "사용자: 파일에는 이름이 아니라 번호가 적힌다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const USER_IS_A_NUMBER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "kim 의 파일이 만 개 있다. `usermod -l minsu kim` 으로 이름을 바꾸면 그 파일 가운데 몇 개가 고쳐지나?",
      en: "kim owns ten thousand files. If the name is changed with `usermod -l minsu kim`, how many of those files are rewritten?",
    },
    choices: [
      { ko: "만 개 모두", en: "All ten thousand" },
      { ko: "홈 폴더 안의 것만", en: "Only those in the home folder" },
      { ko: "하나도 고쳐지지 않는다", en: "None of them" },
      { ko: "kim 이 다음에 여는 것부터 하나씩", en: "Each one the next time it is opened" },
    ],
    answer: 2,
    explanation: {
      ko: "파일에는 번호 1001 만 적혀 있어 고칠 것이 없습니다. 명단의 한 줄만 바뀌고, 다음에 `ls` 가 그 줄에서 새 이름을 찾습니다.",
      en: "The files hold only the number 1001, so there is nothing to rewrite. One line of the list changes, and the next `ls` finds the new name there.",
    },
  },
  {
    prompt: {
      ko: "`ls -l` 의 임자 자리에 이름이 아니라 `1002` 가 찍혔다. 가장 그럴듯한 까닭은?",
      en: "Where `ls -l` normally shows the owner's name, it prints `1002`. What is the most likely reason?",
    },
    choices: [
      { ko: "명단에 1002 번인 사용자가 없다", en: "No user on the list has the number 1002" },
      { ko: "파일이 망가졌다", en: "The file is damaged" },
      { ko: "읽을 권한이 없는 파일이다", en: "You have no right to read the file" },
      { ko: "임자가 root 다", en: "The owner is root" },
    ],
    answer: 0,
    explanation: {
      ko: "`ls` 는 번호를 읽어 명단에서 이름을 찾고, 없으면 번호를 그대로 찍습니다. 사용자를 지웠거나 다른 컴퓨터에서 온 파일일 때 흔히 봅니다.",
      en: "`ls` reads the number and looks for a name; with no match it prints the number as it is. You see this after a user was deleted or when files come from another computer.",
    },
  },
  {
    prompt: {
      ko: "번호가 가장 큰 사용자 lee(1002)를 지우고 곧바로 `useradd park` 을 했다. `/srv` 에 남은 lee 의 `rw-------` 파일을 park 은?",
      en: "lee (1002), the user with the highest number, is deleted, and `useradd park` follows at once. lee left a `rw-------` file in `/srv`. What can park do with it?",
    },
    choices: [
      { ko: "이름이 다르니 열지 못한다", en: "Nothing, since the name is different" },
      {
        ko: "읽을 수 있다. 같은 번호 1002 를 받았다",
        en: "Read it, because park received the same number, 1002",
      },
      { ko: "파일은 lee 와 함께 지워졌다", en: "The file was deleted along with lee" },
      {
        ko: "root 만 열 수 있게 바뀌었다",
        en: "It has been changed so that only root can open it",
      },
    ],
    answer: 1,
    explanation: {
      ko: "커널은 파일의 1002 와 park 의 1002 를 견줄 뿐입니다. 사용자를 지우기 전에 `sudo find / -user lee` 로 파일을 찾아 임자와 그룹을 넘기거나 지워 둡니다.",
      en: "The kernel just compares the 1002 on the file with park's 1002. Before deleting a user, find their files with `sudo find / -user lee` and hand over owner and group, or delete them.",
    },
  },
  {
    prompt: {
      ko: "누군가 이름이 `helper` 이고 번호가 0 인 계정을 몰래 만들어 두었다. 이 계정으로 로그인한 사람이 할 수 있는 일은?",
      en: "Someone has quietly created an account named `helper` with the number 0. What can a person logged in to it do?",
    },
    choices: [
      {
        ko: "이름이 root 가 아니니 일반 사용자와 같다",
        en: "As much as an ordinary user, since it is not named root",
      },
      { ko: "남의 파일을 읽기만 한다", en: "Read other people's files, but not change them" },
      { ko: "`/etc/passwd` 만 고칠 수 있다", en: "Change `/etc/passwd` only" },
      { ko: "root 가 하는 일을 모두 한다", en: "Everything root can do" },
    ],
    answer: 3,
    explanation: {
      ko: "커널이 보는 것은 번호 0 입니다. 그래서 점검할 때는 이름이 아니라 번호가 0 인 줄이 하나뿐인지 `/etc/passwd` 에서 봅니다.",
      en: "What the kernel sees is the number 0. That is why a check of `/etc/passwd` looks not at names but at whether there is only one line with the number 0.",
    },
  },
];
