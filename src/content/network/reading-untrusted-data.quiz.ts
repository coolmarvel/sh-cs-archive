// "믿지 못할 자료를 읽을 때" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const READING_UNTRUSTED_DATA_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "요청 본문을 10MB 까지만 받는 서버가 있다. 압축된 본문도 받아 풀어서 쓴다. 무엇이 더 필요한가?",
      en: "A server accepts request bodies of up to 10 MB. It also accepts compressed bodies and unpacks them. What else does it need?",
    },
    choices: [
      { ko: "받는 크기를 20MB 로 늘리기", en: "Raising the accepted size to 20 MB" },
      { ko: "더 필요한 것이 없다", en: "Nothing else" },
      {
        ko: "다 푼 다음 크기를 재서 기록하기",
        en: "Measuring and logging the size once everything is unpacked",
      },
      {
        ko: "푼 크기에도 상한을 두고 푸는 도중에 멈추기",
        en: "A limit on the unpacked size too, applied while unpacking",
      },
    ],
    answer: 3,
    explanation: {
      ko: "gzip 은 천 배쯤까지 불어날 수 있고, 더 크게 불어나는 압축도 있습니다. 받은 10MB 가 풀면 10GB 가 될 수 있으니, 푸는 동안 세다가 상한에서 멈춰야 합니다. 다 풀고 나서 재면 이미 늦습니다.",
      en: "Data compressed with gzip can grow about a thousandfold, and with some other methods even more. The 10 MB received could become 10 GB, so count while unpacking and stop at the limit. Measuring after everything is unpacked is too late.",
    },
  },
  {
    prompt: {
      ko: "받을 것을 모두 받은 자료다. 앞 네 바이트에 적힌 길이는 2,000,000 인데 그 뒤로 50바이트뿐이다. 읽는 프로그램이 할 일은?",
      en: "All of the data has arrived. The first four bytes give a length of 2,000,000, but only 50 bytes follow. What should the reading program do?",
    },
    choices: [
      {
        ko: "2,000,000바이트를 잡아 두고 나머지를 0 으로 채운다",
        en: "Set aside 2,000,000 bytes and fill the rest with 0s",
      },
      {
        ko: "메모리를 잡기 전에 틀린 자료로 보고 거절한다",
        en: "Refuse it as bad data before setting any memory aside",
      },
      { ko: "모자란 바이트가 올 때까지 계속 기다린다", en: "Keep waiting for the missing bytes" },
      { ko: "길이를 50 으로 고쳐 읽는다", en: "Change the length to 50 and read on" },
    ],
    answer: 1,
    explanation: {
      ko: "더 올 것이 없으니 길이가 틀렸거나 자료가 잘린 것입니다. 짐작으로 고치면 그 뒤를 엉뚱하게 읽습니다. 견주는 일은 메모리를 잡기 전에 합니다.",
      en: "Nothing more is coming, so either the length is wrong or the data was cut off. Fixing it by guessing leads to reading the rest wrong. The comparison comes before any memory is set aside.",
    },
  },
  {
    prompt: {
      ko: "바깥에서 온 자료를 되살리는 기능에 넘기기만 했는데 명령이 실행되었다. 어떤 일이 있었을까?",
      en: "Data from outside was only passed to a feature that rebuilds it, and yet a command ran. What probably happened?",
    },
    choices: [
      { ko: "글자를 적는 표가 달랐다", en: "A different table was used for the letters" },
      {
        ko: "자료가 너무 커서 메모리가 모자랐다",
        en: "The data was so big that memory ran out",
      },
      {
        ko: "자료가 적은 종류를 만들면서 그 종류에 딸린 코드가 실행되었다",
        en: "The kind named in the data was made, and code belonging to that kind ran",
      },
      { ko: "바이트의 차례가 뒤집혔다", en: "The bytes were in the opposite order" },
    ],
    answer: 2,
    explanation: {
      ko: "무엇을 만들지를 보낸 쪽이 고르게 둔 탓입니다. 값만 담는 형식을 쓰거나, 만들 수 있는 종류를 읽는 쪽이 정해 두면 막힙니다.",
      en: "The sender was allowed to choose what gets made. Using a format that holds only values, or letting the reader fix the kinds that may be made, stops it.",
    },
  },
  {
    prompt: {
      ko: '`{"quantity": -3}` 이 오류 없이 읽혔다. 무엇을 말해 주나?',
      en: '`{"quantity": -3}` was read without an error. What does that tell you?',
    },
    choices: [
      {
        ko: "형식이 맞다는 것뿐이다. 값의 범위는 따로 확인한다",
        en: "Only that the format is right. The range has to be checked separately",
      },
      { ko: "JSON 읽기가 고장 났다", en: "The JSON reader is broken" },
      { ko: "값을 그대로 써도 안전하다", en: "The value is safe to use as it is" },
      { ko: "보낸 쪽을 믿어도 된다", en: "The sender can be trusted" },
    ],
    answer: 0,
    explanation: {
      ko: "음수도 JSON 의 수라서 형식으로는 흠이 없습니다. 개수가 음수일 수 없다는 것은 프로그램이 아는 사실이니, 읽은 다음에 직접 확인해야 합니다.",
      en: "A negative number is a valid JSON number, so the format is flawless. That a quantity can't be negative is something your program knows, so it has to check after reading.",
    },
  },
];
