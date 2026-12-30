// "모두가 같은 지도를 갖는다: 링크 상태" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const LINK_STATE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "D 는 B, C 와 선으로 이어져 있고 A 와는 이어져 있지 않다. D 가 퍼뜨리는 쪽지에 없는 것은?",
      en: "D is joined to B and C by links, but not to A. What is missing from the note that D spreads?",
    },
    choices: [
      { ko: "B 로 가는 선의 비용", en: "The cost of its link to B" },
      { ko: "C 로 가는 선의 비용", en: "The cost of its link to C" },
      { ko: "제게 붙은 네트워크", en: "The network attached to it" },
      { ko: "A 까지의 거리", en: "The distance to A" },
    ],
    answer: 3,
    explanation: {
      ko: "쪽지에는 직접 보고 있는 것만 적습니다. A 까지 얼마인지는 받은 쪽이 저마다 지도에서 셈합니다.",
      en: "A note holds only what its writer sees for itself. How far it is to A is worked out by each reader on the map.",
    },
  },
  {
    prompt: {
      ko: "A 가 B 에게서 D 의 쪽지를 받아 적어 두었다. 잠시 뒤 C 에게서 번호까지 똑같은 쪽지가 또 왔다. A 는?",
      en: "A got the note of D from B and kept it. A moment later the same note, with the same number, arrives from C. What does A do?",
    },
    choices: [
      { ko: "C 까지의 비용을 더해 고쳐 적는다", en: "It adds the cost to C and corrects the note" },
      { ko: "새로 온 것이라 B 에게 다시 넘긴다", en: "It passes the newcomer on to B" },
      { ko: "이미 있으니 넘기지 않고 버린다", en: "It drops the note, as it already has it" },
      { ko: "B 와 C 가운데 싼 쪽의 것을 남긴다", en: "It keeps the one that came the cheaper way" },
    ],
    answer: 2,
    explanation: {
      ko: "같은 번호면 내용도 같습니다. 이미 가진 쪽지를 넘기지 않으니, 고리가 있는 망에서도 쪽지가 끝없이 돌지 않습니다.",
      en: "The same number means the same content. Because notes already held are not passed on, they do not circle forever even in a network with loops.",
    },
  },
  {
    prompt: {
      ko: "C 와 D 사이가 끊긴 뒤, A 의 표에서 비용이 5 에서 12 로 바뀌었다. 12 는 어디에서 나왔나?",
      en: "After the link between C and D broke, the cost in the table of A went from 5 to 12. Where does the 12 come from?",
    },
    choices: [
      { ko: "A 가 고친 지도로 스스로 셈했다", en: "A worked it out on the corrected map" },
      { ko: "B 가 거리 12 라고 알려 주었다", en: "B told A that the distance is 12" },
      { ko: "C 가 옛 비용에 7을 더해 보냈다", en: "C added 7 to the old cost and sent it" },
      { ko: "D 의 새 쪽지에 12 라고 적혀 있었다", en: "The new note of D said 12" },
    ],
    answer: 0,
    explanation: {
      ko: "새 쪽지에는 끊긴 선이 빠져 있을 뿐입니다. A 는 남은 선의 비용 10, 1, 1 을 더해 12 를 얻었습니다.",
      en: "The new notes merely lack the broken link. A added up the costs of what was left, 10, 1 and 1, and got 12.",
    },
  },
  {
    prompt: {
      ko: "모든 라우터가 같은 지도를 갖는 것이 왜 중요한가?",
      en: "Why does it matter that all routers hold the same map?",
    },
    choices: [
      {
        ko: "그래야 라우터 하나가 모두의 길을 대신 셈할 수 있어서",
        en: "It lets a single router count for everyone",
      },
      {
        ko: "저마다 따로 셈해도 다음 홉이 서로 맞물려, 패킷이 맴돌지 않아서",
        en: "Next hops then fit together though each router counts alone, and packets do not circle",
      },
      {
        ko: "지도가 같으면 모든 라우터의 라우팅 표도 똑같아져서",
        en: "It makes the routing tables of all routers identical",
      },
      {
        ko: "지도가 같으면 선이 끊겨도 쪽지를 다시 쓰지 않아도 되어서",
        en: "Notes need no rewriting after a link breaks",
      },
    ],
    answer: 1,
    explanation: {
      ko: "출발점이 저마다 달라서 표는 서로 다릅니다. 그래도 같은 지도를 같은 방법으로 셈했기 때문에, 한 라우터가 넘긴 패킷을 다음 라우터가 되돌려 보내지 않습니다.",
      en: "The tables differ, since each router starts from itself. But as they count the same map in the same way, the next router does not send a packet back.",
    },
  },
];
