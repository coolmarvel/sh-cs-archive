// "ISN: 시작 번호 고르기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const INITIAL_SEQUENCE_NUMBER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "연결마다 늘 1000번에서 시작한다면 생기는 일은?",
      en: "What would happen if every connection started at 1000?",
    },
    choices: [
      { ko: "번호가 모자라 연결을 못 맺는다", en: "Numbers run out and no connection can open" },
      { ko: "두 컴퓨터가 서로를 찾지 못한다", en: "The two computers cannot find each other" },
      {
        ko: "지난 연결의 늦은 조각이 새 연결의 데이터로 섞일 수 있다",
        en: "A late segment of an old connection may be mixed in as new data",
      },
      {
        ko: "데이터를 1000바이트까지만 보낼 수 있다",
        en: "At most 1000 bytes of data can be sent",
      },
    ],
    answer: 2,
    explanation: {
      ko: "같은 주소와 포트로 다시 연결하면 옛 조각의 번호가 새 연결이 받는 범위에 들어맞는다. 번호만 봐서는 옛것인지 알 수 없다. 시작 번호를 시계에 맞춰 옮기면 옛 번호는 범위 밖이 된다.",
      en: "If the same addresses and ports connect again, an old segment's number fits the range the new connection accepts. The number alone cannot show that it is old. Moving the start with a clock puts the old numbers outside the range.",
    },
  },
  {
    prompt: {
      ko: "시계만으로는 막지 못해 비밀 값을 더한다. 무엇을 막으려는 것인가?",
      en: "A clock alone does not stop something, so a secret is added. What is it meant to stop?",
    },
    choices: [
      {
        ko: "번호를 짐작해 꾸민 조각을 끼워 넣는 공격",
        en: "An attack that guesses the number and slips in a forged segment",
      },
      { ko: "조각이 길에서 사라지는 것", en: "Segments getting lost on the way" },
      { ko: "두 컴퓨터의 시계가 어긋나는 것", en: "The two computers' clocks drifting apart" },
      { ko: "통신을 엿보는 것", en: "Someone reading the traffic" },
    ],
    answer: 0,
    explanation: {
      ko: "시계는 누구에게나 똑같이 가서, 먼저 접속해 번호를 하나 보면 다음 번호를 맞힐 수 있다. 네 값과 비밀 키로 만든 값을 더하면 바깥에서 계산할 수 없다. 내용을 엿보는 것은 막지 못한다. 그것은 TLS 의 일이다.",
      en: "A clock runs the same for everyone, so connecting once and looking at the number is enough to guess the next. A value made from the four values and a secret key cannot be computed from outside. It does not stop anyone from reading the traffic; that is the job of TLS.",
    },
  },
  {
    prompt: {
      ko: "tcpdump 로 본 첫 확인이 ack 1 이다. 무슨 뜻인가?",
      en: "In tcpdump, the first acknowledgment shows ack 1. What does that mean?",
    },
    choices: [
      { ko: "서버가 0번에서 시작했다", en: "The server started at 0" },
      { ko: "1바이트를 받았다", en: "One byte was received" },
      { ko: "연결이 잘못 맺어졌다", en: "The connection was set up incorrectly" },
      {
        ko: "도구가 시작 번호를 0 으로 놓고 보여 준다",
        en: "The tool treats the starting number as 0",
      },
    ],
    answer: 3,
    explanation: {
      ko: "tcpdump 와 Wireshark 는 읽기 쉽게 상대 번호를 보여 준다. 조각에 실제로 적힌 번호는 훨씬 큰 수다. tcpdump 에 -S 를 주면 진짜 번호가 나온다.",
      en: "tcpdump and Wireshark show relative numbers to make reading easier. The number actually in the segment is much larger. Give tcpdump -S to see the real one.",
    },
  },
];
