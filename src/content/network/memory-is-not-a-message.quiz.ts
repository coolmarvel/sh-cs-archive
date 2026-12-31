// "메모리의 모습을 그대로 보내면" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const MEMORY_IS_NOT_A_MESSAGE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "이름이 든 자료를 메모리에 있는 그대로 파일에 저장했다. 다음 날 프로그램을 다시 켜서 읽으니 이름 자리에 엉뚱한 것이 나온다. 가장 그럴듯한 까닭은?",
      en: "A record with a name was saved to a file exactly as it was in memory. The next day the program is started again and reads the file, and the name comes out as something else. What is the most likely reason?",
    },
    choices: [
      { ko: "파일에는 글자를 저장할 수 없다", en: "A file can't store letters" },
      { ko: "하루가 지나 바이트가 상했다", en: "The bytes went bad overnight" },
      {
        ko: "파일에 적힌 것은 이름이 아니라 이름이 있던 주소다",
        en: "The file holds the address where the name was, not the name",
      },
      { ko: "이름이 너무 길었다", en: "The name was too long" },
    ],
    answer: 2,
    explanation: {
      ko: "주소는 그때의 메모리에서만 통합니다. 다시 켠 프로그램에서는 같은 주소에 다른 것이 있거나 아무것도 없습니다. 이름의 글자를 적어야 합니다.",
      en: "An address only works in the memory of that moment. After a restart, the same address holds something else or nothing. The letters of the name have to be written instead.",
    },
  },
  {
    prompt: {
      ko: "1바이트, 4바이트, 1바이트인 값 셋을 이 차례로 두었더니 메모리에서 열두 바이트였다. 나머지 여섯 바이트는 무엇인가?",
      en: "Three values of 1, 4 and 1 bytes, kept in this order, took twelve bytes in memory. What are the other six bytes?",
    },
    choices: [
      {
        ko: "자리를 맞추려고 비워 둔 칸",
        en: "Cells left empty to line the values up",
      },
      { ko: "값마다 붙은 길이", en: "The length attached to each value" },
      { ko: "값의 이름", en: "The names of the values" },
      { ko: "만일을 위한 사본", en: "A spare copy" },
    ],
    answer: 0,
    explanation: {
      ko: "4바이트 값을 4의 배수인 주소에 두려고 앞에 셋, 전체를 4의 배수로 맞추려고 뒤에 셋을 비웠습니다. 뜻이 없는 칸이라 보낼 까닭도 없습니다.",
      en: "Three are left empty in front so that the 4-byte value sits at a multiple of 4, and three at the end so that the whole is a multiple of 4. They mean nothing, so there is no reason to send them.",
    },
  },
  {
    prompt: {
      ko: "작은 쪽부터 적은 4바이트 수 `E8 03 00 00` 을 받은 프로그램이 큰 쪽부터 읽었다. 어떻게 되나?",
      en: "A program receives the 4-byte number `E8 03 00 00`, written little end first, and reads it big end first. What happens?",
    },
    choices: [
      { ko: "읽다가 오류가 난다", en: "Reading fails with an error" },
      { ko: "그대로 1000 으로 읽힌다", en: "It still reads as 1000" },
      { ko: "0 으로 읽힌다", en: "It reads as 0" },
      { ko: "오류 없이 다른 수가 된다", en: "It becomes a different number, without any error" },
    ],
    answer: 3,
    explanation: {
      ko: "어떤 네 바이트든 수로 읽을 수 있어서 오류가 나지 않습니다. 3892510720 이라는 큰 수가 조용히 나옵니다. 그래서 차례를 약속에 적어 둡니다.",
      en: "Any four bytes can be read as a number, so there is no error. Out comes 3892510720 without a word. That is why the order belongs in the agreement.",
    },
  },
  {
    prompt: {
      ko: "이름 다음에 나이를 이어 적어 보낸다. 받는 쪽이 이름을 정확히 떼어 읽으려면 글자 말고 무엇을 더 알아야 하나?",
      en: "A name is sent with an age right after it. Besides the letters, what does the receiver need to know to pick out the name exactly?",
    },
    choices: [
      { ko: "보낸 쪽 메모리의 주소", en: "The address in the sender's memory" },
      { ko: "이름이 어디서 끝나는지", en: "Where the name ends" },
      { ko: "보낸 쪽에 있던 빈칸의 수", en: "How many empty cells the sender had" },
      { ko: "보낸 시각", en: "When it was sent" },
    ],
    answer: 1,
    explanation: {
      ko: "길이를 앞에 적거나 끝을 표시하기로 약속합니다. 장면에서는 글자 앞에 길이 3 을 적어, 그만큼만 이름으로 가져왔습니다.",
      en: "The two sides agree to write the length in front or to mark the end. In the scene, the length 3 in front of the letters says how many to take as the name.",
    },
  },
];
