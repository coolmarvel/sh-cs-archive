// "비밀번호는 저장되지 않는다: /etc/shadow 와 소금" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PASSWD_AND_SHADOW_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "lee 가 비밀번호를 잊었다. root 권한이 있는 관리자가 할 수 있는 일은?",
      en: "lee has forgotten the password. What can an administrator with root's rights do?",
    },
    choices: [
      {
        ko: "`/etc/shadow` 를 열어 비밀번호를 읽어 준다",
        en: "Open `/etc/shadow` and read the password out",
      },
      { ko: "소금으로 거꾸로 풀어 알려 준다", en: "Undo the mixing with the salt" },
      { ko: "새 비밀번호를 정해 준다", en: "Set a new password" },
      {
        ko: "`/etc/passwd` 의 둘째 칸을 읽어 준다",
        en: "Read out the second field of `/etc/passwd`",
      },
    ],
    answer: 2,
    explanation: {
      ko: "저장된 것은 되돌릴 수 없는 결과뿐이라 root 도 원래 비밀번호를 모릅니다. `passwd lee` 로 새로 정하면 새 소금과 새 결과가 적힙니다.",
      en: "Only an irreversible result is stored, so not even root knows the original password. `passwd lee` sets a new one, and a new salt and result are written.",
    },
  },
  {
    prompt: {
      ko: "`/etc/shadow` 에서 lee 와 park 의 소금이 다르고 결과도 다르다. 두 사람의 비밀번호에 대해 알 수 있는 것은?",
      en: "In `/etc/shadow`, lee and park have different salts and different results. What does this say about their passwords?",
    },
    choices: [
      { ko: "같은지 다른지 알 수 없다", en: "Nothing about whether they are the same" },
      { ko: "반드시 다르다", en: "They must be different" },
      { ko: "반드시 같다", en: "They must be the same" },
      { ko: "길이가 같다", en: "They have the same length" },
    ],
    answer: 0,
    explanation: {
      ko: "소금이 다르면 같은 비밀번호도 다른 결과가 나옵니다. 그래서 파일이 새어 나가도 누가 같은 비밀번호를 쓰는지 드러나지 않습니다.",
      en: "With different salts, even equal passwords give different results. So a leaked file does not reveal who shares a password.",
    },
  },
  {
    prompt: {
      ko: "우분투 서버에서 떠난 사람의 계정을 `passwd -l lee` 로 잠갔다. lee 는 전에 이 서버에 ssh 열쇠를 등록해 두었다. 이제 어떻게 되나?",
      en: "On an Ubuntu server, the account of someone who left was locked with `passwd -l lee`. lee had registered an ssh key on this server before. What now?",
    },
    choices: [
      { ko: "어떤 길로도 못 들어온다", en: "No way in works" },
      { ko: "lee 의 파일이 모두 지워진다", en: "All of lee's files are deleted" },
      { ko: "비밀번호를 치면 들어온다", en: "Typing the password works" },
      { ko: "ssh 열쇠로는 여전히 들어올 수 있다", en: "The ssh key still gets in" },
    ],
    answer: 3,
    explanation: {
      ko: "잠그기는 저장된 결과 앞에 `!` 를 붙일 뿐이고, 우분투의 ssh 는 열쇠로 들어올 때 이것을 보지 않습니다. `usermod --expiredate 1 lee` 로 계정을 만료시켜야 합니다.",
      en: "Locking only puts a `!` in front of the stored result, and ssh in Ubuntu does not look at it when a key is used. Expire the account with `usermod --expiredate 1 lee`.",
    },
  },
  {
    prompt: {
      ko: "로그인할 때마다 7밀리초씩 걸리게 일부러 느린 방식을 쓰는 까닭은?",
      en: "Why use a method that is deliberately slow and takes 7 ms at every login?",
    },
    choices: [
      { ko: "비밀번호를 더 길게 저장하려고", en: "To store longer passwords" },
      {
        ko: "파일이 샜을 때 후보를 하나씩 찍어 보는 일을 비싸게 만들려고",
        en: "To make guessing one candidate after another expensive if the file leaks",
      },
      { ko: "네트워크를 천천히 쓰려고", en: "To go easy on the network" },
      {
        ko: "나중에 비밀번호로 되돌릴 수 있게 하려고",
        en: "To be able to turn it back into the password later",
      },
    ],
    answer: 1,
    explanation: {
      ko: "한 번 로그인하는 사람에게 7밀리초는 아무것도 아니지만, 후보를 수없이 섞어 봐야 하는 쪽에는 그 시간이 모두 쌓입니다.",
      en: "For a person logging in once, 7 ms is nothing. For someone who has to mix countless candidates, all of that time adds up.",
    },
  },
];
