// "일부러 만든 충돌: 한 칸에 몰아넣는 공격" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-006)
import type { QuizQuestion } from "@/lib/quiz";

export const HASH_FLOODING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "보통의 키는 고르게 흩는 해시인데도 이런 공격이 통합니다. 까닭은 무엇일까요?",
      en: "The hash spreads ordinary keys evenly, and yet such an attack works. Why?",
    },
    choices: [
      { ko: "키가 너무 많으면 해시가 틀려져서", en: "With too many keys the hash comes out wrong" },
      {
        ko: "계산법을 알면 부딪히는 키만 골라 보낼 수 있어서",
        en: "Knowing the calculation, one can pick out keys that collide",
      },
      {
        ko: "표가 받은 키를 정렬하느라 느려서",
        en: "The table is slowed down by sorting the keys",
      },
      {
        ko: "공격자가 표의 칸을 직접 고칠 수 있어서",
        en: "The attacker can edit the cells directly",
      },
    ],
    answer: 1,
    explanation: {
      ko: "고르게 흩어진다는 것은 아무 키나 올 때의 이야기다. 계산법이 알려져 있으면 미리 계산해 보고 같은 칸으로 가는 키만 모을 수 있다.",
      en: "Spreading evenly is about keys that come as they may. If the calculation is known, someone can try it beforehand and collect only keys that go to the same cell.",
    },
  },
  {
    prompt: {
      ko: "해시가 모두 같은 키를 1만 개 넣다가 3만 개로 늘렸습니다. 넣으며 견주는 횟수는 약 몇 배가 될까요?",
      en: "Instead of 10,000 keys with the same hash, 30,000 are put in. By about how much does the number of comparisons grow?",
    },
    choices: [
      { ko: "그대로다", en: "Not at all" },
      { ko: "3배", en: "3 times" },
      { ko: "6배", en: "6 times" },
      { ko: "9배", en: "9 times" },
    ],
    answer: 3,
    explanation: {
      ko: "n x (n - 1) / 2 는 약 5천만에서 약 4억 5천만으로 는다. 키가 3배면 넣기도 3배이고, 그때마다 훑는 사슬도 3배다.",
      en: "n x (n - 1) / 2 goes from about 50 million to about 450 million. With 3 times the keys there are 3 times the insertions, and each one goes through a chain 3 times as long.",
    },
  },
  {
    prompt: {
      ko: "해시를 다 구한 뒤 끝에 비밀 수를 더하기만 하면 어떻게 될까요?",
      en: "What if the secret number is simply added at the end, after the hash is finished?",
    },
    choices: [
      {
        ko: "해시가 같던 키는 여전히 같아서 소용이 없다",
        en: "Keys with the same hash still have the same hash, so it does not help",
      },
      {
        ko: "글자마다 섞는 것과 똑같이 막아 준다",
        en: "It protects just as well as mixing it into each letter",
      },
      {
        ko: "같은 키의 해시가 찾을 때마다 달라진다",
        en: "The same key gets a different hash at each lookup",
      },
      { ko: "모든 키가 0번 칸으로 간다", en: "All keys go to cell 0" },
    ],
    answer: 0,
    explanation: {
      ko: "57 이던 낱말은 모두 57 + 비밀 수가 된다. 칸이 옮겨질 뿐 여전히 함께 몰린다. 비밀 수는 글자를 섞는 계산 안에 들어가야 한다.",
      en: "Every word that gave 57 now gives 57 + secret. The pile moves to another cell but stays a pile. The secret has to go into the mixing of the letters.",
    },
  },
  {
    prompt: {
      ko: "비밀 수가 없는 빠른 해시를 써도 괜찮은 표는 무엇일까요?",
      en: "Which table is fine with a fast hash that has no secret?",
    },
    choices: [
      {
        ko: "방문자가 정한 별명을 키로 쓰는 표",
        en: "One keyed by nicknames that visitors choose",
      },
      { ko: "올라온 파일의 이름을 키로 쓰는 표", en: "One keyed by the names of uploaded files" },
      {
        ko: "프로그램이 1 부터 스스로 매긴 번호를 키로 쓰는 표",
        en: "One keyed by numbers the program itself hands out, starting from 1",
      },
      {
        ko: "받은 요청에 적힌 항목 이름을 키로 쓰는 표",
        en: "One keyed by field names found in requests",
      },
    ],
    answer: 2,
    explanation: {
      ko: "프로그램이 매긴 번호는 밖에서 고를 수 없다. 나머지는 모두 낯선 사람이 키를 정하니, 부딪히는 키만 골라 보낼 수 있다.",
      en: "Nobody outside can choose numbers the program hands out. In the other three, strangers choose the keys, so they could send only keys that collide.",
    },
  },
];
