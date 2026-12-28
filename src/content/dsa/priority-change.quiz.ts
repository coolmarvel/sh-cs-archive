// "순위가 바뀌면: 옮기거나 새로 넣는다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-004)
import type { QuizQuestion } from "@/lib/quiz";

export const PRIORITY_CHANGE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "힙에 든 것의 순위를 고쳐 적기만 하면 어떻게 될까요?",
      en: "What happens if you only rewrite the priority of something in a heap?",
    },
    choices: [
      { ko: "힙이 알아채고 자리를 옮긴다", en: "The heap notices and moves it" },
      {
        ko: "다음에 넣거나 꺼낼 때 반드시 바로잡힌다",
        en: "The next time something is added or taken out, it is always put right",
      },
      {
        ko: "규칙이 깨진 채 남아 엉뚱한 것이 먼저 나올 수 있다",
        en: "The rule may stay broken, and the wrong one may come out first",
      },
      { ko: "언제나 아무 문제가 없다", en: "There is never any problem" },
    ],
    answer: 2,
    explanation: {
      ko: "힙은 넣고 꺼낼 때 지나가는 길만 살핀다. 고친 칸이 그 길에 없으면 어긋난 채로 남는다.",
      en: "A heap only checks the path it takes when something is added or taken out. If the changed cell is not on that path, it stays wrong.",
    },
  },
  {
    prompt: {
      ko: "작은 수가 앞서는 힙에서 순위의 수가 4 에서 9 로 커졌습니다. 그 칸에서 무엇을 할까요?",
      en: "In a heap where small numbers go first, a priority changes from 4 to 9. What do you do from that cell?",
    },
    choices: [
      { ko: "아래로 내린다", en: "Move it down" },
      { ko: "위로 올린다", en: "Move it up" },
      { ko: "맨 끝으로 보낸다", en: "Send it to the very end" },
      { ko: "그대로 둔다", en: "Leave it there" },
    ],
    answer: 0,
    explanation: {
      ko: "커진 값은 부모보다 작아질 일이 없고 자식보다 커졌을 수 있다. 꺼낼 때처럼 작은 자식과 견주며 내린다.",
      en: "A larger number cannot have become smaller than its parent, but it may be larger than a child. Move it down as in taking out, comparing it with the smaller child.",
    },
  },
  {
    prompt: {
      ko: "이름마다 칸 번호를 적어 두는 방법에서 가장 조심할 것은 무엇일까요?",
      en: "If you note the cell number for each name, what do you have to be most careful about?",
    },
    choices: [
      { ko: "번호를 적은 표를 이름 차례로 정렬해 두기", en: "Keeping the notes sorted by name" },
      { ko: "맨 위에 있는 것의 번호만 적기", en: "Noting only the number of the one at the top" },
      { ko: "하루에 한 번 표를 새로 만들기", en: "Rebuilding the notes once a day" },
      {
        ko: "자리가 바뀔 때마다 두 이름의 번호를 고치기",
        en: "Changing the numbers of both names at every swap",
      },
    ],
    answer: 3,
    explanation: {
      ko: "넣고 꺼내는 동안에도 여럿이 움직인다. 한 번이라도 빠뜨리면 다음에는 다른 이름의 칸을 고치게 된다.",
      en: "Adding and taking out move others as well. Miss it once, and next time you change the cell of some other name.",
    },
  },
  {
    prompt: {
      ko: "새로 넣고 버리는 방법을 씁니다. D 의 순위가 2 에서 6 으로 밀려 D6 을 하나 더 넣었습니다. 맞는 설명은 무엇일까요?",
      en: "You add changed items again and throw the old ones away. D went back from 2 to 6, so a D6 was added. Which is right?",
    },
    choices: [
      {
        ko: "새 D6 이 먼저 나오니 신경 쓸 것이 없다",
        en: "The new D6 comes out first, so there is nothing to watch",
      },
      {
        ko: "낡은 D2 가 먼저 나온다. 적어 둔 지금의 순위와 달라 버린다",
        en: "The old D2 comes out first, and it is thrown away because it differs from the noted priority",
      },
      {
        ko: "낡은 D2 는 힙에서 저절로 사라진다",
        en: "The old D2 disappears from the heap by itself",
      },
      {
        ko: "둘은 이름이 같아서 하나로 합쳐진다",
        en: "The two have the same name and are merged into one",
      },
    ],
    answer: 1,
    explanation: {
      ko: "앞당겨질 때는 새것이 먼저 나와 처리했다는 표시만으로 된다. 밀릴 때는 낡은 것이 먼저 나오니 지금의 순위를 적어 두고 견줘야 한다.",
      en: "When something moves forward, the new entry comes out first, and a mark for finished names is enough. When it moves back, the old one comes first, so you must compare with the current priority.",
    },
  },
];
