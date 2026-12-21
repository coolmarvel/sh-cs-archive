// "소켓과 파일 디스크립터" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SOCKET_DESCRIPTOR_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "0, 1, 2, 3, 4번을 쓰던 프로그램이 3번을 닫고 새 소켓을 열었다. 새 소켓의 번호는?",
      en: "A program using numbers 0 to 4 closes 3 and opens a new socket. Which number does the socket get?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "5", en: "5" },
      { ko: "0", en: "0" },
      { ko: "운영체제가 무작위로 고른다", en: "The OS picks one at random" },
    ],
    answer: 0,
    explanation: {
      ko: "새 번호는 그 프로세스에서 비어 있는 가장 작은 수다. 3번이 비었으니 3번을 받는다.",
      en: "A new number is the lowest one that is free in the process. 3 is free, so it gets 3.",
    },
  },
  {
    prompt: {
      ko: "프로그램 A 와 B 가 모두 3번 파일 디스크립터를 갖고 있다. 둘의 관계는?",
      en: "Programs A and B both have file descriptor 3. How are the two related?",
    },
    choices: [
      { ko: "같은 소켓을 나눠 쓴다", en: "They share one socket" },
      { ko: "둘 다 같은 포트를 쓴다", en: "Both use the same port" },
      { ko: "아무 상관이 없다", en: "They are unrelated" },
      { ko: "나중에 연 쪽이 앞의 것을 밀어낸다", en: "The later one pushes out the earlier one" },
    ],
    answer: 2,
    explanation: {
      ko: "번호표는 프로세스마다 따로다. 번호가 같아도 저마다 다른 물건을 가리킬 수 있다.",
      en: "Every process has its own table. The same number can point to different things in each.",
    },
  },
  {
    prompt: {
      ko: "며칠째 도는 서버가 오류가 난 연결의 소켓을 닫지 않고 넘어간다. 결국 어떻게 될까?",
      en: "A server that has run for days skips close() on sockets whose connection failed. What happens in the end?",
    },
    choices: [
      {
        ko: "커널이 쓰지 않는 소켓을 곧바로 알아서 닫아 준다",
        en: "The kernel soon closes the unused sockets by itself",
      },
      {
        ko: "번호가 한도에 닿아 socket() 과 open() 이 EMFILE 로 실패한다",
        en: "The numbers reach the limit and socket() and open() fail with EMFILE",
      },
      {
        ko: "닫지 않은 소켓의 번호를 다른 프로세스가 가져간다",
        en: "Other processes take over the numbers of the unclosed sockets",
      },
      {
        ko: "새 소켓은 열리지만 파일은 열리지 않는다",
        en: "New sockets still open, but files do not",
      },
    ],
    answer: 1,
    explanation: {
      ko: "프로세스마다 열 수 있는 번호에 한도(RLIMIT_NOFILE)가 있고, 넘으려 하면 EMFILE(Too many open files)이다. 커널은 프로세스가 끝날 때에야 남은 번호를 닫는다. 소켓과 파일은 같은 번호표를 쓰므로 둘 다 막힌다.",
      en: "Each process has a limit on its open numbers (RLIMIT_NOFILE), and going past it gives EMFILE (Too many open files). The kernel closes leftover numbers only when the process ends. Sockets and files share one table of numbers, so both are blocked.",
    },
  },
];
