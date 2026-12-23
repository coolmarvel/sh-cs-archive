// 리다이렉션: 셸이 실행 전에 fd 표를 고치는 법 레슨의 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const SHELL_REDIRECTION_AND_DUP2_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "세 줄짜리 파일 data.txt 에 sort data.txt > data.txt 를 실행했다. 끝난 뒤 data.txt 는?",
      en: "You run sort data.txt > data.txt on a three-line file. What is inside data.txt afterwards?",
    },
    choices: [
      { ko: "정렬된 세 줄", en: "The three lines, sorted" },
      { ko: "원래 세 줄 그대로", en: "The original three lines unchanged" },
      { ko: "빈 파일 (0바이트)", en: "An empty file (0 bytes)" },
      {
        ko: "원래 세 줄 뒤에 정렬된 세 줄",
        en: "The original lines followed by the sorted lines",
      },
    ],
    answer: 2,
    explanation: {
      ko: "셸이 sort 를 실행하기 전에 > data.txt(O_TRUNC) 로 파일을 크기 0 으로 자른다. sort 는 이미 비워진 파일을 읽으므로 빈 파일이 남는다.",
      en: "Before launching sort, the shell handles > data.txt (O_TRUNC), truncating it to 0 bytes. sort then reads an empty file and writes nothing.",
    },
  },
  {
    prompt: {
      ko: "일반 사용자가 sudo echo hi > /root/note 를 실행했을 때 Permission denied 가 나는 까닭은?",
      en: "Why does an ordinary user get Permission denied when running sudo echo hi > /root/note?",
    },
    choices: [
      { ko: "sudo 는 echo 명령을 root 로 실행할 수 없다", en: "sudo cannot run echo as root" },
      {
        ko: "> /root/note 를 여는 주체가 sudo 가 아니라 일반 사용자인 현재 셸이기 때문이다",
        en: "Because your unprivileged shell opens > /root/note before sudo even starts",
      },
      {
        ko: "echo 는 파일 리다이렉션을 지원하지 않는다",
        en: "echo does not support file redirection",
      },
      { ko: "/root 디렉터리는 root 도 쓸 수 없다", en: "Not even root can write to /root" },
    ],
    answer: 1,
    explanation: {
      ko: "리다이렉션은 명령 실행 전에 현재 셸이 수행한다. 일반 사용자 셸이 /root/note 열기에 실패해 sudo 는 실행조차 되지 않는다. echo hi | sudo tee /root/note 처럼 root 가 파일을 열게 해야 한다.",
      en: "Your current unprivileged shell performs redirections before running the command, failing to open /root/note so sudo never starts. Pipe into sudo tee or use sudo sh -c instead.",
    },
  },
  {
    prompt: {
      ko: "셸이 자식 프로세스에서 cmd > out.txt 를 준비할 때 open 으로 fd 3 을 얻은 직후 dup2(3, 1) 이 하는 일은?",
      en: "While preparing cmd > out.txt in the forked child after open returns fd 3, what does dup2(3, 1) do?",
    },
    choices: [
      {
        ko: "열려 있던 1번(터미널)을 먼저 닫고 1번이 3번과 같은 out.txt 를 가리키게 한다",
        en: "Closes the open terminal on fd 1 first and points fd 1 to the same out.txt description as fd 3",
      },
      {
        ko: "out.txt 내용을 1번 터미널로 복사한 뒤 3번을 지운다",
        en: "Copies out.txt bytes to the terminal and deletes fd 3",
      },
      {
        ko: "부모 셸의 1번까지 영구적으로 out.txt 로 바꾼다",
        en: "Permanently switches the parent shell's fd 1 to out.txt too",
      },
      {
        ko: "1번이 이미 열려 있으므로 EEXIST 오류를 돌려준다",
        en: "Fails with EEXIST because fd 1 is already open",
      },
    ],
    answer: 0,
    explanation: {
      ko: "dup2(3, 1) 은 대상 번호 1 이 열려 있으면 먼저 닫고 3 번의 열린 파일 설명 참조를 1 번에 복사한다. 자식 표만 바뀌므로 부모 셸은 그대로다.",
      en: "dup2(3, 1) closes newfd 1 if open and copies fd 3's open file description reference into slot 1, leaving the parent shell untouched.",
    },
  },
  {
    prompt: {
      ko: "현재 셸 자체의 fd 표에 3번으로 log.txt 를 열어 두고 이후 명령들에서 >&3 으로 계속 쓰고 싶을 때 쓰는 구문은?",
      en: "Which shell syntax opens log.txt on fd 3 of the current shell itself so later commands can write with >&3?",
    },
    choices: [
      { ko: "cat 3> log.txt", en: "cat 3> log.txt" },
      { ko: "open 3 log.txt", en: "open 3 log.txt" },
      { ko: "dup2 3 log.txt", en: "dup2 3 log.txt" },
      { ko: "exec 3> log.txt", en: "exec 3> log.txt" },
    ],
    answer: 3,
    explanation: {
      ko: "명령 이름 없이 exec 와 함께 리다이렉션을 쓰면 자식을 띄우지 않고 현재 셸 자신의 fd 표를 수정한다. 다 쓰면 exec 3>&- 로 닫는다.",
      en: "Using exec with redirections and no command name modifies the current shell's own fd table directly; close it later with exec 3>&-.",
    },
  },
];
