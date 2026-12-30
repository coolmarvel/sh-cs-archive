// "sudo 는 어떻게 root 가 되나" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const HOW_SUDO_BECOMES_ROOT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "우분투에서 kim 이 `sudo id` 를 쳤더니 비밀번호를 묻는다. 누구의 비밀번호를 쳐야 하나?",
      en: "In Ubuntu, kim types `sudo id` and is asked for a password. Whose password is it?",
    },
    choices: [
      { ko: "root 의 것", en: "root's" },
      { ko: "컴퓨터를 설치한 사람의 것", en: "The one of whoever installed the computer" },
      { ko: "그룹 sudo 의 것", en: "The one of the group sudo" },
      { ko: "kim 자신의 것", en: "kim's own" },
    ],
    answer: 3,
    explanation: {
      ko: "sudo 는 그 자리에 앉은 사람이 정말 kim 인지 확인할 뿐입니다. root 가 되어도 되는지는 비밀번호가 아니라 규칙이 정합니다.",
      en: "sudo only checks that the person at the keyboard really is kim. Whether kim may become root is decided by the rules, not by the password.",
    },
  },
  {
    prompt: {
      ko: "`sudo id -u` 가 `0` 을 찍었다. 바로 이어서 같은 셸에 `id -u` 를 치면? 이 셸의 사용자는 1001 번이다.",
      en: "`sudo id -u` printed `0`. What does `id -u` print right after that in the same shell? The user of this shell has the number 1001.",
    },
    choices: [
      { ko: "`0`. 15분 동안은 root 다", en: "`0`, as the shell is root for 15 minutes" },
      { ko: "`1001`", en: "`1001`" },
      { ko: "비밀번호를 다시 묻는다", en: "It asks for the password again" },
      { ko: "`Permission denied`", en: "`Permission denied`" },
    ],
    answer: 1,
    explanation: {
      ko: "root 로 돈 것은 sudo 가 띄운 `id` 하나입니다. 15분은 다시 묻지 않는 시간이지 셸이 root 인 시간이 아닙니다.",
      en: "Only the one `id` that sudo started ran as root. The 15 minutes are how long it does not ask again, not how long the shell is root.",
    },
  },
  {
    prompt: {
      ko: "`sudo` 파일에서 s 표시(setuid)를 떼면 어떻게 되나? 일반 사용자가 띄운다고 하자.",
      en: "What happens if the s mark (setuid) is removed from the file `sudo`? Assume an ordinary user starts it.",
    },
    choices: [
      { ko: "비밀번호를 묻지 않게 된다", en: "It stops asking for the password" },
      { ko: "조금 느려질 뿐이다", en: "It only becomes a little slower" },
      {
        ko: "부른 사람의 번호로 떠서 root 가 될 힘이 없다",
        en: "It starts under the caller's number and has no power to become root",
      },
      { ko: "root 만 sudo 를 지울 수 있게 된다", en: "Only root can delete sudo from then on" },
    ],
    answer: 2,
    explanation: {
      ko: "규칙 파일을 여는 것도, 번호를 0 으로 바꾸는 것도 root 의 힘이 있어야 합니다. 그 힘은 s 표시에서 옵니다.",
      en: "Both opening the rule file and changing the numbers to 0 take root's power, and that power comes from the s mark.",
    },
  },
  {
    prompt: {
      ko: "sudo 를 깐 그대로 쓰는 컴퓨터에서 관리자가 `sudo -i` 로 셸을 띄우고 그 안에서 `rm /etc/motd` 를 쳤다. sudo 의 기록에 남는 것은?",
      en: "On a machine with sudo as installed, an administrator starts a shell with `sudo -i` and types `rm /etc/motd` inside it. What does sudo's log contain?",
    },
    choices: [
      { ko: "셸을 띄웠다는 것만", en: "Only that a shell was started" },
      {
        ko: "`rm /etc/motd` 까지 한 줄씩",
        en: "Everything, `rm /etc/motd` included, line by line",
      },
      { ko: "아무것도 남지 않는다", en: "Nothing at all" },
      { ko: "지워진 파일의 내용", en: "The contents of the deleted file" },
    ],
    answer: 0,
    explanation: {
      ko: "따로 정하지 않으면 sudo 는 제가 띄운 명령만 적습니다. 명령마다 남기려면 셸을 띄우지 말고 `sudo rm /etc/motd` 처럼 하나씩 부릅니다.",
      en: "Unless told otherwise, sudo records only the commands it starts itself. To have each one logged, call them one by one, as in `sudo rm /etc/motd`, instead of starting a shell.",
    },
  },
];
