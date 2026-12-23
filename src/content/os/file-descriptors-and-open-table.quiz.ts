// 파일 서술자: 번호표와 열린 파일 설명 레슨의 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const FILE_DESCRIPTORS_AND_OPEN_TABLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "0, 1, 2 만 열린 프로세스가 close(0) 을 부른 직후 open 으로 파일 하나를 열었다. 돌려받는 번호는?",
      en: "A process with only 0, 1, and 2 open calls close(0) and immediately calls open() on a file. Which descriptor number is returned?",
    },
    choices: [
      { ko: "0", en: "0" },
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
      { ko: "커널이 임의로 고른 번호", en: "An arbitrary number chosen by the kernel" },
    ],
    answer: 0,
    explanation: {
      ko: "open(2) 은 프로세스 표에서 지금 열려 있지 않은 가장 작은 음이 아닌 정수를 돌려준다. 0 이 비었으므로 3 이 아니라 0 이다.",
      en: "open(2) always returns the lowest-numbered descriptor not currently open in the process. Because 0 is free, it returns 0 rather than 3.",
    },
  },
  {
    prompt: {
      ko: "같은 빈 파일을 open 으로 두 번 열어 얻은 fd 3, 4 로 먼저 3 에 AAAA 를 쓰고 4 에 BB 를 썼다. 파일 내용은?",
      en: "You open the same empty file twice to get fd 3 and fd 4, write AAAA to fd 3, then write BB to fd 4. What is in the file?",
    },
    choices: [
      { ko: "AAAABB", en: "AAAABB" },
      { ko: "BBAA", en: "BBAA" },
      { ko: "BB", en: "BB" },
      { ko: "AAAA", en: "AAAA" },
    ],
    answer: 1,
    explanation: {
      ko: "open 을 두 번 부르면 열린 파일 설명(오프셋)이 두 개 생긴다. fd 4 의 오프셋은 여전히 0 이므로 앞 두 바이트를 덮어써 BBAA 가 된다.",
      en: "Calling open twice creates two independent open file descriptions. fd 4 still has offset 0, so BB overwrites the first two bytes, leaving BBAA.",
    },
  },
  {
    prompt: {
      ko: "open 한 번으로 얻은 fd 3 을 dup(3) 으로 복제해 fd 4 를 얻었다. 3 에 AAAA 를 쓴 뒤 4 에 BB 를 쓰면 어떻게 되나?",
      en: "You call open once to get fd 3, duplicate it with dup(3) to get fd 4, write AAAA to fd 3, and then write BB to fd 4. What happens?",
    },
    choices: [
      { ko: "오프셋이 따로라 BBAA 가 된다", en: "Offsets are separate, leaving BBAA" },
      { ko: "두 번호가 같은 파일이라 EBUSY 오류가 난다", en: "Writing fails with EBUSY" },
      {
        ko: "같은 열린 파일 설명을 공유하므로 오프셋 4 뒤로 이어 써 AAAABB 가 된다",
        en: "They share one open file description, so BB appends at offset 4 to give AAAABB",
      },
      {
        ko: "dup 은 읽기 전용이라 write 가 실패한다",
        en: "dup makes fd 4 read-only so write fails",
      },
    ],
    answer: 2,
    explanation: {
      ko: "dup 으로 복제한 번호는 원본과 같은 커널 열린 파일 설명을 가리키므로 파일 오프셋을 함께 쓴다.",
      en: "A descriptor created by dup refers to the exact same kernel open file description and therefore shares its file offset.",
    },
  },
  {
    prompt: {
      ko: "프로세스가 열린 파일이나 소켓을 닫지 않아 RLIMIT_NOFILE 한도에 다다랐을 때 새 open 이 돌려주는 오류는?",
      en: "When a process leaks open files or sockets until reaching RLIMIT_NOFILE, which error does the next open() return?",
    },
    choices: [
      { ko: "ENOENT (2)", en: "ENOENT (2)" },
      { ko: "EACCES (13)", en: "EACCES (13)" },
      { ko: "EPIPE (32)", en: "EPIPE (32)" },
      { ko: "EMFILE (24)", en: "EMFILE (24)" },
    ],
    answer: 3,
    explanation: {
      ko: "프로세스당 열린 파일 서술자 한도(RLIMIT_NOFILE)에 닿으면 커널은 EMFILE(Too many open files, x86-64 리눅스 24)을 돌려준다.",
      en: "Reaching the per-process open descriptor limit (RLIMIT_NOFILE) causes the kernel to fail with EMFILE (Too many open files, errno 24 on x86-64 Linux).",
    },
  },
];
