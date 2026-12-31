// "스위치 고리" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SWITCH_LOOP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "스위치 셋이 고리로 이어져 있고 스패닝 트리는 꺼져 있다. A 가 모두에게 한 번 물으면 C 는 그 말을 몇 번 듣나?",
      en: "Three switches are joined in a loop with spanning tree off. A sends one broadcast. How many times does C hear it?",
    },
    choices: [
      { ko: "한 번", en: "Once" },
      { ko: "두 번. 양쪽 길로 하나씩 온다", en: "Twice, once from each side" },
      {
        ko: "고리를 끊을 때까지 계속",
        en: "Again and again, until the loop is broken",
      },
      {
        ko: "듣지 못한다. 스위치가 고리를 알아채고 버린다",
        en: "Never. The switches notice the loop and drop it",
      },
    ],
    answer: 2,
    explanation: {
      ko: "사본 둘이 서로 반대로 계속 돌고, C 는 지나갈 때마다 듣습니다. 스위치는 본 프레임인지 기억하지 않으므로 스스로 멈추는 일이 없습니다.",
      en: "Two copies keep going around in opposite directions, and C hears each pass. A switch does not remember frames it has seen, so nothing ever stops them.",
    },
  },
  {
    prompt: {
      ko: "고리가 도는 동안 S2 의 MAC 표에서 A 의 자리가 계속 바뀐다. 까닭은?",
      en: "While the loop runs, the place of A in S2's MAC table keeps changing. Why?",
    },
    choices: [
      {
        ko: "출발지가 A 인 사본이 양쪽 포트로 번갈아 들어온다",
        en: "Copies with A as the source arrive on both ports in turn",
      },
      { ko: "A 가 선을 자꾸 옮겨 꽂는다", en: "A keeps moving its cable" },
      { ko: "표가 가득 차서 줄이 지워진다", en: "The table is full, so entries are deleted" },
      {
        ko: "다른 스위치가 제 표를 보내 덮어쓴다",
        en: "Another switch sends its table and overwrites this one",
      },
    ],
    answer: 0,
    explanation: {
      ko: "스위치는 출발지가 들어온 포트를 그 주소의 자리로 적습니다. 사본이 양쪽에서 오니 적을 때마다 바뀌고, A 에게 가는 프레임까지 엉뚱한 쪽으로 나갑니다.",
      en: "A switch notes the port on which a source address came in. With copies arriving from both sides the note changes every time, and even frames meant for A go the wrong way.",
    },
  },
  {
    prompt: {
      ko: "IP 패킷은 길을 잃고 돌아도 결국 사라진다. 고리를 도는 이더넷 프레임은 왜 사라지지 않나?",
      en: "An IP packet that goes in circles disappears in the end. Why does an Ethernet frame in a loop not?",
    },
    choices: [
      {
        ko: "프레임은 너무 짧아서 버릴 수 없다",
        en: "Frames are too short to be dropped",
      },
      {
        ko: "남은 횟수를 적는 칸이 없고, 스위치도 세지 않는다",
        en: "It has no field for a remaining count, and switches do not count either",
      },
      {
        ko: "FCS 가 맞는 프레임은 버리지 못하게 정해져 있다",
        en: "A frame with a correct FCS must never be dropped",
      },
      {
        ko: "스위치가 사라진 프레임을 다시 만든다",
        en: "Switches recreate frames that are lost",
      },
    ],
    answer: 1,
    explanation: {
      ko: "IP 에는 라우터를 지날 때마다 줄어드는 TTL 이 있습니다. 이더넷 헤더에는 그런 칸이 없어서, 고리에 들어온 프레임은 끊어 줄 때까지 돕니다.",
      en: "IP has a TTL that shrinks at every router. The Ethernet header has no such field, so a frame in a loop goes around until something breaks the loop.",
    },
  },
  {
    prompt: {
      ko: "고리를 이룬 선 하나를 뽑았다. 그다음 일로 맞는 것은?",
      en: "You pull one of the cables that form the loop. What happens next?",
    },
    choices: [
      {
        ko: "사본은 계속 돌고, 스위치를 모두 껐다 켜야 멈춘다",
        en: "The copies keep going until every switch is restarted",
      },
      {
        ko: "사본도 사라지고 잘못 적힌 표도 그 순간 바로잡힌다",
        en: "The copies vanish and the wrong entries are corrected at that instant",
      },
      {
        ko: "A 가 다시는 통신하지 못한다",
        en: "A can never communicate again",
      },
      {
        ko: "사본은 사라지고, 잘못 적힌 자리는 A 가 다시 말할 때 바로잡힌다",
        en: "The copies vanish, and the wrong entries are corrected when A next speaks",
      },
    ],
    answer: 3,
    explanation: {
      ko: "돌 길이 없으니 사본은 곧 끊깁니다. 표에 남은 틀린 자리는 A 의 프레임이 그 스위치를 지나갈 때 새로 적히고, 그러지 않아도 시간이 지나면 지워집니다.",
      en: "With no ring left, the copies come to a dead end. A wrong entry is rewritten when a frame from A next passes that switch. Failing that, it is deleted after a while.",
    },
  },
];
