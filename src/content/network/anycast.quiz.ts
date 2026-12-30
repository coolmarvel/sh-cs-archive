// "같은 주소가 여러 곳에" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ANYCAST_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서울과 런던의 서버가 같은 주소를 쓴다. 손님이 어느 쪽에 닿을지는 무엇이 정하나?",
      en: "Servers in Seoul and London use the same address. What decides which one a customer reaches?",
    },
    choices: [
      {
        ko: "손님의 PC 가 더 빨리 답한 쪽을 고른다.",
        en: "The customer's PC picks the one that answered first.",
      },
      {
        ko: "네트워크들이 저마다 고른 길이 정한다.",
        en: "The paths that the networks have chosen, each for itself.",
      },
      {
        ko: "언제나 지도 위에서 가까운 쪽이 된다.",
        en: "Always the one that is closer on the map.",
      },
      {
        ko: "두 서버가 번갈아 가며 받는다.",
        en: "The two servers take turns.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "라우터에게는 한 목적지로 가는 길이 둘일 뿐입니다. 번호 목록의 길이나 계약 같은 규칙으로 하나를 고르므로, 지도 위의 거리와 다를 수 있습니다.",
      en: "To a router these are two paths to one destination. It picks by rules such as the list of numbers or a contract, so the result can differ from the distance on a map.",
    },
  },
  {
    prompt: {
      ko: "손님이 서울과 TCP 연결을 연 뒤 길이 런던으로 바뀌었다. 이어서 보낸 조각은 어떻게 되나?",
      en: "A customer has a TCP connection to Seoul when the path changes to London. What happens to the next segment?",
    },
    choices: [
      {
        ko: "런던이 서울에서 연결을 이어받아 답한다.",
        en: "London takes over the connection from Seoul and answers.",
      },
      {
        ko: "길이 돌아올 때까지 라우터가 붙잡아 둔다.",
        en: "Routers hold it until the path changes back.",
      },
      {
        ko: "두 서버에 하나씩 닿아 답이 둘 온다.",
        en: "It reaches both servers, and two answers come back.",
      },
      {
        ko: "런던은 모르는 연결이라 끊으라고 답한다.",
        en: "London does not know the connection and answers with a reset.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "순서 번호와 받던 내용은 서울에만 있습니다. 주소가 같아도 기계는 다르므로, 연결을 새로 열어야 합니다.",
      en: "The sequence numbers and what was said so far exist only in Seoul. The address is the same but the machine is not, so a new connection is needed.",
    },
  },
  {
    prompt: {
      ko: "서울의 서버 프로그램이 멈췄는데 라우터는 멀쩡하다. 서울로 오던 손님을 런던으로 보내려면 무엇을 해야 하나?",
      en: "The server program in Seoul has stopped, but the router is fine. What sends Seoul's customers to London?",
    },
    choices: [
      {
        ko: "서울이 그 주소를 알리던 것을 거둔다.",
        en: "Seoul takes back its announcement of the address.",
      },
      {
        ko: "손님마다 런던의 주소를 새로 알려 준다.",
        en: "Give every customer the address of London.",
      },
      {
        ko: "아무것도 하지 않아도 라우터가 알아챈다.",
        en: "Nothing. The routers will notice.",
      },
      {
        ko: "런던의 서버를 껐다 켠다.",
        en: "Restart the server in London.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "라우터는 서버가 답하는지 보지 않습니다. 알리던 것이 사라져야 남은 길로 바뀝니다. 주소는 두 곳이 같으니 손님에게 알려 줄 것이 없습니다.",
      en: "Routers do not check whether the server answers. Only when the announcement is gone does traffic take the path that is left. Both places share the address, so there is nothing to tell the customers.",
    },
  },
  {
    prompt: {
      ko: "애니캐스트와 가장 잘 맞는 일은 무엇인가?",
      en: "Which job fits anycast best?",
    },
    choices: [
      {
        ko: "몇 시간씩 이어지는 원격 접속",
        en: "A remote login that stays open for hours",
      },
      {
        ko: "연결 하나로 여러 번에 나눠 올리는 큰 파일",
        en: "A big file uploaded in many parts over one connection",
      },
      {
        ko: "한 번 묻고 한 번 답하면 끝나는 이름 찾기",
        en: "Looking up a name, with one question and one answer",
      },
      {
        ko: "한 서버에만 적어 두는 장바구니",
        en: "A shopping cart kept on one server only",
      },
    ],
    answer: 2,
    explanation: {
      ko: "물음마다 따로 끝나면 다음 물음이 다른 곳에 닿아도 괜찮습니다. 오래 이어지거나 한 서버만 아는 것이 있으면, 길이 바뀔 때 끊기거나 잃습니다.",
      en: "If every question stands alone, the next one may land elsewhere. What stays open for long, or is known to one server only, is cut or lost when the path changes.",
    },
  },
];
