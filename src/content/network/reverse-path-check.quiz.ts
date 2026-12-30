// "온 길을 거꾸로 따져 보기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const REVERSE_PATH_CHECK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "엄격한 거꾸로 따지기가 패킷을 들여보내는 조건은 무엇인가?",
      en: "When does the strict reverse check let a packet in?",
    },
    choices: [
      {
        ko: "보낸 주소로 돌아갈 선이 들어온 선과 같을 때",
        en: "When the way back to the source address is the link it came in on",
      },
      {
        ko: "받는 주소로 가는 길이 표에 있을 때",
        en: "When the table has a path to the destination address",
      },
      {
        ko: "보낸 주소로 돌아갈 길이 어디든 있을 때",
        en: "When there is a way back to the source address on any link",
      },
      {
        ko: "보낸 쪽이 번호를 맞게 돌려주었을 때",
        en: "When the sender has returned the right number",
      },
    ],
    answer: 0,
    explanation: {
      ko: "어디든 길이 있기만 하면 되는 것은 느슨한 검사입니다. 엄격한 검사는 들어온 선까지 따집니다.",
      en: "Being satisfied with a way back on any link is the loose check. The strict one also looks at the link the packet came in on.",
    },
  },
  {
    prompt: {
      ko: "느슨한 검사를 켠 리눅스 라우터에 기본 길이 있다. 표의 다른 줄에는 맞지 않는 주소를 적은 패킷이 고객 쪽에서 들어오면 어떻게 되나?",
      en: "A Linux router uses the loose check and has a default route. A packet arrives from a customer with a source address that no other row matches. What happens?",
    },
    choices: [
      { ko: "맞는 줄이 없으니 버린다.", en: "It is dropped, because no row matches." },
      {
        ko: "보낸 쪽에 알림을 보내고 버린다.",
        en: "It is dropped, and the sender is told.",
      },
      {
        ko: "기본 길이 모든 주소에 맞으니 통과한다.",
        en: "It passes, because the default route matches every address.",
      },
      {
        ko: "들어온 선이 기본 길의 선과 달라 버린다.",
        en: "It is dropped, because it came in on another link than the default route.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "기본 길이 있으면 어떤 주소든 돌아갈 길이 있는 셈이라 느슨한 검사가 하는 일이 없어집니다. 선이 다르다고 버리는 것은 엄격한 검사입니다.",
      en: "With a default route there is a way back to any address, so the loose check has nothing left to do. Dropping because of the link is what the strict one does.",
    },
  },
  {
    prompt: {
      ko: "통신사 둘에 이어진 라우터가 요청은 선 1 로 보내고 답은 선 2 로 받는다. 두 선에 엄격한 검사를 켜면 어떻게 되나?",
      en: "A router with two providers sends requests on link 1 and gets the replies on link 2. What happens if the strict check is on for both?",
    },
    choices: [
      {
        ko: "답이 저절로 선 1 로 옮겨 온다.",
        en: "The replies move to link 1 by themselves.",
      },
      {
        ko: "속인 것이 없는 답이 버려진다.",
        en: "Honest replies are dropped.",
      },
      {
        ko: "요청이 라우터에서 버려진다.",
        en: "The requests are dropped at the router.",
      },
      {
        ko: "남의 주소를 적은 답만 버려진다.",
        en: "Only replies with someone else's address are dropped.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "서버의 주소로 돌아갈 선은 1 인데 답은 2 로 들어왔습니다. 엄격한 검사는 이것을 속인 주소와 가려내지 못합니다.",
      en: "The way back to the server's address is link 1, but the reply came in on 2. The strict check cannot tell this from a fake address.",
    },
  },
  {
    prompt: {
      ko: "남의 주소를 적은 패킷을 가장 잘 가려낼 수 있는 곳은 어디인가?",
      en: "Where can a packet with someone else's address be recognized best?",
    },
    choices: [
      {
        ko: "패킷을 받는 서버",
        en: "At the server that receives it",
      },
      {
        ko: "통신사끼리 이어진 선",
        en: "On the links between providers",
      },
      {
        ko: "주소를 도둑맞은 사람의 PC",
        en: "On the PC of the person whose address was used",
      },
      {
        ko: "보낸 쪽 바로 앞의 라우터",
        en: "At the first router after the sender",
      },
    ],
    answer: 3,
    explanation: {
      ko: "그 선 뒤에 어떤 주소가 있어야 하는지 아는 곳이기 때문입니다. 멀어질수록 적힌 주소가 진짜인지 알 길이 없습니다.",
      en: "That router knows which addresses belong behind the link. The farther away you are, the less you can tell whether the address is real.",
    },
  },
];
