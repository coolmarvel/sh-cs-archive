// "서버가 빠져도 자리를 지키는 셈" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CONSISTENT_HASHING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "이름을 셈한 값을 서버의 수로 나눈 나머지로 고른다. 나머지 0, 1, 2, 3 이 차례로 s1, s2, s3, s4 다. s4 가 빠져 이제 3으로 나눈다. 값이 10 인 그림은?",
      en: "The remainder of a name's value by the number of servers picks the server: 0, 1, 2, 3 are s1, s2, s3, s4. s4 is gone, so now you divide by 3. What happens to the picture with the value 10?",
    },
    choices: [
      {
        ko: "s3 에 그대로 있다",
        en: "It stays on s3.",
      },
      {
        ko: "s4 에서 s1 로 옮긴다",
        en: "It moves from s4 to s1.",
      },
      {
        ko: "s3 에서 s2 로 옮긴다",
        en: "It moves from s3 to s2.",
      },
      {
        ko: "맡을 서버가 없어진다",
        en: "No server holds it any more.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "10을 4로 나눈 나머지는 2 라서 s3 였고, 3으로 나눈 나머지는 1 이라 s2 입니다. s4 가 맡던 것이 아닌데도 자리를 옮깁니다.",
      en: "10 leaves 2 when divided by 4, so it was on s3, and 1 when divided by 3, so now it is on s2. It moves even though s4 never held it.",
    },
  },
  {
    prompt: {
      ko: "이름과 서버를 모두 고리에 놓고, 시계 방향으로 처음 만나는 서버에 맡긴다. 서버 하나가 빠졌고 남은 서버의 자리는 그대로다. 자리를 옮기는 이름은?",
      en: "Names and servers sit on a ring, and each name belongs to the first server clockwise. One server is taken away, and the others keep their seats. Which names move?",
    },
    choices: [
      {
        ko: "빠진 서버가 맡던 것만",
        en: "Only those the missing server held",
      },
      {
        ko: "모든 이름",
        en: "All of them",
      },
      {
        ko: "빠진 서버보다 값이 큰 것 모두",
        en: "All those with a value larger than the missing server's",
      },
      {
        ko: "아무것도 옮기지 않는다",
        en: "None of them",
      },
    ],
    answer: 0,
    explanation: {
      ko: "다른 이름이 처음 만나던 서버는 그 자리에 그대로 있습니다. 빠진 서버를 만나던 이름만 조금 더 가서 다음 서버를 만납니다.",
      en: "For all other names, the first server they met is still there. Only names that used to meet the missing one go on to the next.",
    },
  },
  {
    prompt: {
      ko: "서버마다 고리에 자리를 하나만 두지 않고 여럿 두는 까닭은?",
      en: "Why give each server many seats on the ring instead of one?",
    },
    choices: [
      {
        ko: "그림 한 장을 여러 서버에 나눠 담으려고",
        en: "To keep one picture on several servers",
      },
      {
        ko: "서버를 고르는 셈을 더 빨리 하려고",
        en: "To make the sum that picks a server faster",
      },
      {
        ko: "서버가 빠져도 그 자리를 남겨 두려고",
        en: "To keep its seats when a server is taken away",
      },
      {
        ko: "몫을 고르게 하고, 빠진 서버의 몫도 여럿에게 흩으려고",
        en: "To make the shares even and scatter the share of a missing server",
      },
    ],
    answer: 3,
    explanation: {
      ko: "자리가 하나면 간격이 넓은 서버가 많이 맡고, 빠진 서버의 몫은 바로 다음 서버 하나에 모두 얹힙니다. 자리가 여럿이면 둘 다 나아집니다.",
      en: "With one seat, a server with a wide gap holds a lot, and the whole share of a missing server lands on the next one. More seats ease both.",
    },
  },
  {
    prompt: {
      ko: "이름을 셈해 서버를 고르고 있는데 그림 한 장이 갑자기 인기를 끈다. 따로 정한 한도는 없다. 어떻게 되나?",
      en: "Servers are picked by a sum over the name, with no cap on any of them. One picture suddenly becomes popular. What happens?",
    },
    choices: [
      {
        ko: "요청마다 다른 서버로 흩어진다",
        en: "Its requests scatter over all servers.",
      },
      {
        ko: "그 그림의 요청이 모두 한 서버로 몰린다",
        en: "All requests for it pile onto one server.",
      },
      {
        ko: "가장 한가한 서버로 저절로 옮겨 간다",
        en: "It moves by itself to the least busy server.",
      },
      {
        ko: "그 그림을 맡은 서버의 자리가 늘어난다",
        en: "The server that holds it gets more seats.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "같은 이름은 늘 같은 값이 되고, 같은 값은 늘 같은 서버로 갑니다. 그래서 한 서버가 동시에 맡는 요청에 한도를 두기도 합니다.",
      en: "The same name always gives the same value, and the same value always goes to the same server. That is why some balancers cap how much one server handles at a time.",
    },
  },
];
