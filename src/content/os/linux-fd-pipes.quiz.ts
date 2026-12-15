// 리눅스 파일 서술자, 리다이렉션, 파이프 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const LINUX_FD_PIPES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "./run.sh 2>&1 > out.txt 를 실행했다. run.sh 가 표준 오류로 찍은 줄은 어디로 가나?",
      en: "You run ./run.sh 2>&1 > out.txt. Where do the lines run.sh prints to standard error go?",
    },
    choices: [
      { ko: "out.txt", en: "out.txt" },
      { ko: "터미널", en: "The terminal" },
      { ko: "out.txt 와 터미널 둘 다", en: "Both out.txt and the terminal" },
      { ko: "어디에도 가지 않는다", en: "Nowhere" },
    ],
    answer: 1,
    explanation: {
      ko: "리다이렉션은 왼쪽부터 처리한다. 2>&1 이 먼저라 2번은 그때 1번이 가리키던 터미널을 복제하고, 그다음 > out.txt 가 1번만 파일로 바꾼다. 2번은 1번을 따라가지 않는다.",
      en: "Redirections are processed left to right. 2>&1 comes first, so 2 copies what 1 points to at that moment, the terminal. Then > out.txt moves only 1 to the file. 2 does not follow 1.",
    },
  },
  {
    prompt: {
      ko: "0, 1, 2 만 열린 프로세스가 close(0) 을 한 뒤 파일을 하나 연다. open 이 돌려주는 번호는?",
      en: "A process with only 0, 1 and 2 open calls close(0) and then opens a file. Which number does open return?",
    },
    choices: [
      { ko: "0", en: "0" },
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
      { ko: "아무 번호나 커널 마음대로", en: "Any number the kernel likes" },
    ],
    answer: 0,
    explanation: {
      ko: "open 은 그 프로세스에서 지금 열려 있지 않은 가장 작은 번호를 돌려준다. 0 이 비었으니 0 이다. 그래서 3 이 아니다.",
      en: "open returns the lowest-numbered descriptor not currently open in the process. 0 is free, so it returns 0, not 3.",
    },
  },
  {
    prompt: {
      ko: "세 줄짜리 파일 data.txt 에 sort data.txt > data.txt 를 실행했다. 끝난 뒤 data.txt 는?",
      en: "You run sort data.txt > data.txt on a three-line file. What is in data.txt afterwards?",
    },
    choices: [
      { ko: "정렬된 세 줄", en: "The three lines, sorted" },
      { ko: "원래 세 줄 그대로", en: "The original three lines, unchanged" },
      { ko: "빈 파일", en: "Nothing: the file is empty" },
      {
        ko: "원래 세 줄 뒤에 정렬된 세 줄",
        en: "The original lines followed by the sorted lines",
      },
    ],
    answer: 2,
    explanation: {
      ko: "셸이 sort 를 실행하기 전에 > data.txt 를 처리하며 파일을 크기 0 으로 자른다. sort 는 이미 빈 파일을 읽으니 아무것도 쓰지 않는다. sort -o data.txt data.txt 나 임시 파일을 쓴다.",
      en: "The shell handles > data.txt before running sort, truncating the file to zero size. sort reads an already empty file and writes nothing. Use sort -o data.txt data.txt or a temporary file.",
    },
  },
  {
    prompt: {
      ko: "bash 에서 yes | head -1 뒤에 echo ${PIPESTATUS[@]} 를 하면 141 0 이 나온다. 141 의 뜻은?",
      en: "In bash, echo ${PIPESTATUS[@]} after yes | head -1 prints 141 0. What does 141 mean?",
    },
    choices: [
      { ko: "yes 가 141줄을 썼다", en: "yes wrote 141 lines" },
      { ko: "head 가 오류로 끝났다", en: "head exited with an error" },
      { ko: "파이프 버퍼가 141바이트다", en: "The pipe buffer is 141 bytes" },
      {
        ko: "yes 가 SIGPIPE(13번)로 끝났다. 128 + 13",
        en: "yes was killed by SIGPIPE (13): 128 + 13",
      },
    ],
    answer: 3,
    explanation: {
      ko: "head 가 한 줄을 읽고 끝나 읽는 끝이 모두 닫혔다. 그 뒤 yes 가 쓰자 SIGPIPE 를 받았다. bash 는 신호 N 으로 끝난 명령의 종료 상태를 128+N 으로 적는다. head 의 0 은 정상 종료다.",
      en: "head read one line and exited, closing every read end. yes then wrote and received SIGPIPE. bash reports a command killed by signal N as 128+N. head's 0 is a normal exit.",
    },
  },
  {
    prompt: {
      ko: "프로그램이 pipe 를 만들고 fork 해 자식이 읽게 했다. 부모는 쓰고 나서 쓰는 끝을 닫았는데 자식의 read 가 끝나지 않는다. 가장 그럴듯한 이유는?",
      en: "A program creates a pipe and forks a child to read from it. The parent writes and closes its write end, yet the child's read never finishes. What is the most likely reason?",
    },
    choices: [
      {
        ko: "파이프 버퍼가 가득 찼다",
        en: "The pipe buffer is full",
      },
      {
        ko: "자식이 물려받은 자기 쓰는 끝을 닫지 않았다",
        en: "The child never closed the copy of the write end it inherited",
      },
      {
        ko: "부모가 읽는 끝을 닫았다",
        en: "The parent closed its read end",
      },
      {
        ko: "자식이 SIGPIPE 를 받았다",
        en: "The child received SIGPIPE",
      },
    ],
    answer: 1,
    explanation: {
      ko: "읽는 쪽은 쓰는 끝을 가리키는 서술자가 모두 닫혀야 EOF 를 받는다. fork 로 자식도 쓰는 끝의 복사본을 가졌으니 자식이 그것을 닫지 않으면 쓰는 끝이 하나 남아 영원히 기다린다.",
      en: "A reader sees EOF only when every descriptor for the write end is closed. fork gave the child its own copy of the write end; if the child keeps it open, one write end remains and the read waits forever.",
    },
  },
  {
    prompt: {
      ko: "일반 사용자가 sudo echo hi > /root/note 를 쳤더니 Permission denied 가 났다. 왜인가?",
      en: "An ordinary user types sudo echo hi > /root/note and gets Permission denied. Why?",
    },
    choices: [
      {
        ko: "sudo 가 echo 를 root 로 실행하지 않는다",
        en: "sudo does not run echo as root",
      },
      {
        ko: "/root 에는 root 도 쓸 수 없다",
        en: "Not even root can write in /root",
      },
      {
        ko: "> /root/note 는 sudo 가 아니라 일반 사용자인 지금 셸이 연다",
        en: "> /root/note is opened by your current shell, an ordinary user, not by sudo",
      },
      {
        ko: "echo 는 파일에 쓸 수 없는 명령이다",
        en: "echo cannot write to files",
      },
    ],
    answer: 2,
    explanation: {
      ko: "리다이렉션은 명령을 실행하기 전에 셸이 한다. 셸은 일반 사용자라 /root/note 를 열지 못하고, sudo 는 실행조차 되지 않는다. echo hi | sudo tee /root/note 처럼 root 가 파일을 열게 한다.",
      en: "The shell performs redirections before running the command. Your shell is an ordinary user and cannot open /root/note, so sudo never runs. Let root open the file, as in echo hi | sudo tee /root/note.",
    },
  },
];
