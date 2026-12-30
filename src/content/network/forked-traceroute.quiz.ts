// "없는 길이 보이는 traceroute" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const FORKED_TRACEROUTE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`traceroute -q 1` 의 둘째 줄에 A1, 셋째 줄에 B2 가 찍혔다. 확실히 말할 수 있는 것은 무엇인가?",
      en: "`traceroute -q 1` printed A1 on line two and B2 on line three. What can you say for sure?",
    },
    choices: [
      { ko: "A1 과 B2 는 선 하나로 이어져 있다.", en: "A1 and B2 are joined by one link." },
      {
        ko: "TTL 2 인 탐침은 A1 에서, TTL 3 인 다른 탐침은 B2 에서 끝났다.",
        en: "The probe with TTL 2 ended at A1, and another probe with TTL 3 ended at B2.",
      },
      {
        ko: "모든 패킷이 A1 을 지난 다음 B2 를 지난다.",
        en: "Every packet passes A1 and then B2.",
      },
      {
        ko: "재는 사이에 길이 바뀌었다.",
        en: "The path changed while measuring.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "줄마다 다른 탐침이 얻은 답입니다. 두 탐침이 다른 길로 갔을 수 있으니, 두 라우터가 이어져 있다고는 말할 수 없습니다.",
      en: "Each line is the answer to a different probe. The two may have taken different paths, so you cannot say that the routers are connected.",
    },
  },
  {
    prompt: {
      ko: "`traceroute` 가 탐침마다 받는 포트를 하나씩 올리는 까닭은 무엇인가?",
      en: "Why does `traceroute` raise the destination port by one with every probe?",
    },
    choices: [
      {
        ko: "돌아온 답이 어느 탐침의 것인지 가려내려고",
        en: "To tell which probe an answer belongs to",
      },
      {
        ko: "길이 갈라진 곳을 모두 찾아내려고",
        en: "To find every place where the path splits",
      },
      {
        ko: "서버에서 열린 포트를 찾아내려고",
        en: "To find a port that is open on the server",
      },
      {
        ko: "라우터가 탐침을 더 빨리 넘기게 하려고",
        en: "To make routers forward the probes faster",
      },
    ],
    answer: 0,
    explanation: {
      ko: "라우터는 버린 패킷의 앞부분을 답에 담아 줍니다. 거기 적힌 포트가 번호표입니다. 갈라진 길이 보이는 것은 그 덕분에 생긴 뜻밖의 결과입니다.",
      en: "A router puts the first part of the dropped packet into its answer, and the port in there is the ticket number. That the branches show up is a side effect.",
    },
  },
  {
    prompt: {
      ko: "포트까지 셈해 길을 고르는 라우터가 있다. 한 길만 따라가며 재려면 어떻게 하나?",
      en: "A router on the way picks the path from the ports too. How do you trace a single path?",
    },
    choices: [
      { ko: "홉마다 탐침을 더 많이 보낸다.", en: "Send more probes per hop." },
      { ko: "기다리는 시간을 늘린다.", en: "Wait longer for the answers." },
      {
        ko: "TTL 을 1 이 아니라 2 씩 올린다.",
        en: "Raise the TTL by two and not by one.",
      },
      {
        ko: "모든 탐침의 보낸 포트와 받는 포트를 똑같이 둔다.",
        en: "Give every probe the same source and destination port.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "셈에 들어가는 값이 같으면 고르는 길도 같습니다. 포트를 바꿔 가며 되풀이하면 다른 갈래도 하나씩 볼 수 있습니다.",
      en: "If the values in the sum are the same, the chosen path is the same. Change the port and repeat, and you see the other branches one by one.",
    },
  },
  {
    prompt: {
      ko: "셋씩 보낸 `traceroute` 의 한 줄에 주소가 둘 찍혔다. 가장 알맞은 풀이는 무엇인가?",
      en: "With three probes per hop, one line of `traceroute` shows two addresses. What is the best reading?",
    },
    choices: [
      {
        ko: "그 라우터가 고장 나 주소를 잘못 알렸다.",
        en: "That router is broken and reported a wrong address.",
      },
      {
        ko: "같은 라우터의 카드 둘이 번갈아 답했다는 뜻으로만 볼 수 있다.",
        en: "It can only mean that two cards of one router answered in turns.",
      },
      {
        ko: "그 앞에서 길이 갈라져 탐침들이 다른 라우터에 닿았다.",
        en: "The path split before that point, and the probes reached different routers.",
      },
      {
        ko: "서버가 두 대라 그 줄부터 다른 서버로 갔다.",
        en: "There are two servers, and from that line on they went to different ones.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "흐름마다 길을 나누는 라우터가 앞에 있으면 흔히 이렇게 보입니다. 고장이 아닙니다. 드물게는 재는 사이에 길이 바뀌었을 수도 있습니다.",
      en: "This is common when a router before it splits traffic by flow, and it is not a fault. Now and then the path may have changed while you were measuring.",
    },
  },
];
