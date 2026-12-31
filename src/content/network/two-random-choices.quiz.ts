// "둘만 뽑아 덜 바쁜 쪽으로" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TWO_RANDOM_CHOICES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버 여덟에 요청 여덟을 보내며, 누가 바쁜지 보지 않고 하나를 아무렇게나 뽑는다. 보통 어떻게 되나?",
      en: "Eight requests go to eight servers, each picking one at random without looking at who is busy. What usually happens?",
    },
    choices: [
      {
        ko: "어떤 서버는 여럿을 받고 어떤 서버는 하나도 받지 못한다",
        en: "Some servers get several, and some get none.",
      },
      {
        ko: "모든 서버가 꼭 하나씩 받는다",
        en: "Every server gets exactly one.",
      },
      {
        ko: "여덟이 모두 한 서버로 간다",
        en: "All eight go to the same server.",
      },
      {
        ko: "먼저 온 요청일수록 바쁜 서버로 간다",
        en: "The earlier a request comes, the busier its server.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "뽑기는 앞의 결과를 기억하지 않아서 같은 서버가 또 뽑힙니다. 장면에서도 노는 서버가 다섯일 때 1번과 2번에 겹쳤습니다.",
      en: "A random pick does not remember earlier ones, so the same server comes up again. In the scene, two servers were hit twice while five were idle.",
    },
  },
  {
    prompt: {
      ko: "뽑는 수를 하나에서 둘로, 다시 둘에서 셋으로 늘렸다. 가장 바쁜 서버의 짐은 어떻게 달라지나?",
      en: "You go from drawing one server to two, then from two to three. How does the load of the busiest server change?",
    },
    choices: [
      {
        ko: "늘릴 때마다 똑같은 만큼 줄어든다",
        en: "It drops by the same amount each time.",
      },
      {
        ko: "둘까지는 그대로이고 셋부터 줄어든다",
        en: "It stays the same up to two and drops from three on.",
      },
      {
        ko: "둘로 늘릴 때 크게 줄고, 셋에서는 조금만 더 줄어든다",
        en: "It drops a lot with two and only a little more with three.",
      },
      {
        ko: "뽑는 수가 늘수록 오히려 커진다",
        en: "It grows with the number of draws.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "서버 100, 요청 100 에서 4.23, 2.58, 2.05 였습니다. 둘만 견줘도 대부분의 이득을 얻습니다.",
      en: "With 100 servers and 100 requests it was 4.23, 2.58 and 2.05. Comparing two already brings most of the gain.",
    },
  },
  {
    prompt: {
      ko: "분산 장비 넷이 몇 초마다 한 번 오는 소식을 본다. 소식에서 가장 한가한 서버는 하나뿐인데, 넷이 저마다 가장 한가한 서버를 고른다. 무슨 일이 생기나?",
      en: "Four balancers read news that comes once every few seconds. The news shows one server that is less busy than all the others, and each balancer chooses the least busy server. What happens?",
    },
    choices: [
      {
        ko: "장비마다 다른 서버를 골라 고르게 나뉜다",
        en: "Each chooses a different server, so the load is even.",
      },
      {
        ko: "다음 소식이 올 때까지 모두 같은 서버로 보낸다",
        en: "All of them send to the same server until the next news comes.",
      },
      {
        ko: "소식이 올 때까지 아무 데도 보내지 않는다",
        en: "They send nothing until the news arrives.",
      },
      {
        ko: "가장 바쁜 서버로만 보낸다",
        en: "They send only to the server that was busiest in the news.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "같은 숫자를 보고 같은 규칙으로 고르니 답도 같습니다. 가장 한가하던 서버가 곧 가장 바쁜 서버가 됩니다.",
      en: "The same numbers and the same rule give the same answer. The least busy server soon becomes the busiest.",
    },
  },
  {
    prompt: {
      ko: "장비가 하나뿐이고, 제가 넘긴 연결을 모두 세고 있다. 연결의 수로 고른다면 가장 고르게 나누는 방법은?",
      en: "There is only one balancer, and it counts every connection it hands out. Going by the number of connections, which way spreads them most evenly?",
    },
    choices: [
      {
        ko: "하나만 아무렇게나 뽑는다",
        en: "Pick one at random.",
      },
      {
        ko: "둘을 뽑아 연결이 적은 쪽을 고른다",
        en: "Draw two and take the one with fewer connections.",
      },
      {
        ko: "셋을 뽑아 연결이 적은 쪽을 고른다",
        en: "Draw three and take the one with the fewest connections.",
      },
      {
        ko: "모든 서버 가운데 연결이 가장 적은 곳을 고른다",
        en: "Choose the server with the fewest connections of all.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "소식이 늦지 않으면 모두 견주는 쪽이 가장 낫습니다. 둘 뽑기는 장비가 여럿이라 소식이 늦거나 서버가 아주 많을 때 빛납니다.",
      en: "When the numbers are up to date, comparing all of them is best. Drawing two shines when several balancers have old news or there are very many servers.",
    },
  },
];
