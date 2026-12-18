// "ss 와 netstat 읽기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const READING_SS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "ss 에서 LISTEN 줄의 Recv-Q 가 37 이다. 뜻은?",
      en: "In ss, the line of a LISTEN socket shows Recv-Q 37. What does it mean?",
    },
    choices: [
      { ko: "아직 안 읽은 데이터가 37바이트다", en: "37 bytes have not been read yet" },
      { ko: "맺은 연결이 모두 37개다", en: "There are 37 connections in total" },
      { ko: "accept() 를 기다리는 연결이 37개다", en: "37 connections are waiting for accept()" },
      { ko: "기다리는 줄의 크기가 37 이다", en: "The size of the waiting line is 37" },
    ],
    answer: 2,
    explanation: {
      ko: "듣는 소켓의 Recv-Q 는 바이트가 아니라 줄 서 있는 연결의 수다. 줄의 크기는 Send-Q 에 나온다.",
      en: "For a listening socket, Recv-Q is not bytes but the number of connections waiting. The size of the line is in Send-Q.",
    },
  },
  {
    prompt: {
      ko: "맺은 연결의 Recv-Q 가 몇 분째 큰 값 그대로다. 먼저 의심할 곳은?",
      en: "The Recv-Q of an open connection has been high for minutes. Where do you look first?",
    },
    choices: [
      {
        ko: "데이터를 읽지 않는 이 컴퓨터의 프로그램",
        en: "The program on this computer, which is not reading",
      },
      { ko: "느린 상대 컴퓨터", en: "A slow computer on the other side" },
      { ko: "끊어진 네트워크 선", en: "A broken network cable" },
      { ko: "모자란 임시 포트", en: "A lack of ephemeral ports" },
    ],
    answer: 0,
    explanation: {
      ko: "Recv-Q 에 있는 데이터는 이미 이 컴퓨터에 도착했다. 프로그램이 읽어 가지 않아 쌓인 것이다. 상대나 길이 느리면 Send-Q 가 커진다.",
      en: "Data in Recv-Q has already arrived at this computer. It piles up because the program does not read it. A slow peer or path would show in Send-Q.",
    },
  },
  {
    prompt: {
      ko: "TIME-WAIT 줄의 프로세스 칸이 비어 있다. 까닭은?",
      en: "The process column of a TIME-WAIT line is empty. Why?",
    },
    choices: [
      { ko: "sudo 없이 봤기 때문이다", en: "Because it was run without sudo" },
      {
        ko: "프로그램이 이미 놓아서 커널만 갖고 있기 때문이다",
        en: "Because the program has let go of it and only the kernel has it",
      },
      {
        ko: "다른 컴퓨터의 소켓이기 때문이다",
        en: "Because the socket belongs to another computer",
      },
      { ko: "-n 을 붙였기 때문이다", en: "Because of the -n option" },
    ],
    answer: 1,
    explanation: {
      ko: "권한이 모자라도 프로세스 칸이 비지만, TIME-WAIT 는 sudo 로 보아도 비어 있다. 프로그램은 이미 닫았고 커널이 시간을 재고 있을 뿐이다.",
      en: "The column is also empty when you lack permission, but for TIME-WAIT it stays empty even with sudo. The program has closed it and the kernel is just running the timer.",
    },
  },
];
