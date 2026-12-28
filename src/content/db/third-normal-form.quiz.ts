// "제3정규형" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const THIRD_NORMAL_FORM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "책 표의 후보 키는 책 번호 하나입니다. 책 번호를 알면 출판사를 알고, 출판사를 알면 출판사의 주소를 압니다. 어느 출판사의 책인지 그대로 알 수 있고 출판사의 주소는 한 번만 적히게, 이 표를 제3정규형으로 나누려면 어떻게 해야 할까요?",
      en: "The only candidate key of a book table is the book number. The book number determines the publisher, and the publisher determines the address of the publisher. How do we split the table into third normal form so that each book still shows its publisher, and the address of a publisher is written only once?",
    },
    choices: [
      {
        ko: "(책 번호, 주소) 표를 만들고, 책 표에서는 주소를 뺀다",
        en: "Make a table (book number, address), and drop the address from the book table",
      },
      {
        ko: "(출판사, 주소) 표를 만들고, 책 표에서는 출판사와 주소를 모두 뺀다",
        en: "Make a table (publisher, address), and drop both the publisher and the address from the book table",
      },
      {
        ko: "책마다 번호를 하나 더 매겨 그것을 기본 키로 삼는다",
        en: "Give every book one more number, and make that the primary key",
      },
      {
        ko: "(출판사, 주소) 표를 만들고, 책 표에서는 주소만 뺀다",
        en: "Make a table (publisher, address), and drop only the address from the book table",
      },
    ],
    answer: 3,
    explanation: {
      ko: "주소를 정하는 것은 책이 아니라 출판사다. 출판사와 주소를 새 표로 옮기고, 책 표에는 출판사를 남긴다. (책 번호, 주소) 로 떼어 내도 표마다는 제3정규형이지만, 같은 출판사의 주소가 책마다 또 적힌다.",
      en: "It is the publisher, not the book, that determines the address. Publisher and address move to a new table, and the publisher stays with the book. A table (book number, address) would be in third normal form too, but the address of a publisher would still be written once per book.",
    },
  },
  {
    prompt: {
      ko: "차량 표의 후보 키는 관리 번호와 번호판, 저마다 한 열입니다. 번호판을 알면 차종도 정해집니다. 차종을 번호판과 함께 새 표로 떼어 내야 제3정규형이 될까요?",
      en: "A car table has two candidate keys, the inventory number and the license plate, each a single column. The license plate also determines the model. Does the model have to move out, together with the plate, to reach third normal form?",
    },
    choices: [
      {
        ko: "그렇다. 기본 키가 아닌 열이 다른 열을 정하면 언제나 떼어 내야 한다",
        en: "Yes. A column determined by anything other than the primary key always has to move out",
      },
      {
        ko: "아니다. 번호판도 후보 키라, 한 번호판의 차종은 한 줄에만 적힌다",
        en: "No. The license plate is a candidate key too, so the model for one plate is written in one row only",
      },
      {
        ko: "그렇다. 후보 키가 둘이면 표도 둘이어야 한다",
        en: "Yes. With two candidate keys there have to be two tables",
      },
      {
        ko: "아니다. 차종은 나중에 바뀌지 않는 값이기 때문이다",
        en: "No. The model is a value that never changes later on",
      },
    ],
    answer: 1,
    explanation: {
      ko: "말썽이 되는 것은 키가 아닌 열이 다른 열을 정할 때다. 번호판은 줄마다 다른 후보 키라서, 차종을 거기서 알아내더라도 같은 사실이 되풀이되지 않는다.",
      en: "Trouble comes when a column that is not a key determines another one. The license plate is a candidate key and differs in every row, so even if the model is known from it, no fact is repeated.",
    },
  },
  {
    prompt: {
      ko: "진료 기록 표의 후보 키는 진료 번호 하나이고, 환자 열과 '그날 잰 몸무게' 열이 있습니다. 같은 환자가 여러 줄에 나옵니다. 몸무게를 (환자, 몸무게) 표로 떼어 내도 될까요?",
      en: "The only candidate key of a table of clinic visits is the visit number. It also has the patient and the weight measured on that day. The same patient shows up in many rows. Can the weight be moved out to a table (patient, weight)?",
    },
    choices: [
      {
        ko: "된다. 환자를 알면 그 표의 몸무게도 정해지기 때문이다",
        en: "Yes, because the patient determines the weight in that table",
      },
      {
        ko: "된다. 같은 환자가 여러 번 나오면 그 옆의 열은 언제나 사본이다",
        en: "Yes, because the columns next to a patient who shows up several times are always copies",
      },
      {
        ko: "안 된다. 몸무게는 진료마다 다를 수 있어, 환자가 정하는 값이 아니다",
        en: "No, because the weight can differ from visit to visit, so the patient does not determine it",
      },
      {
        ko: "안 된다. 숫자가 든 열은 다른 표로 떼어 낼 수 없다",
        en: "No, because a column of numbers cannot be moved to another table",
      },
    ],
    answer: 2,
    explanation: {
      ko: "'그날 잰 몸무게' 는 진료 한 번에 대한 사실이라 진료 번호가 곧장 정한다. (환자, 몸무게) 표로 옮기면 어느 날의 몸무게인지 알 수 없게 된다.",
      en: "The weight measured on that day is a fact about one visit, so the visit number determines it directly. Moved to a table (patient, weight), it would no longer say which day it is from.",
    },
  },
  {
    prompt: {
      ko: "열이 A, B, C 셋인 제1정규형 표가 넷 있습니다. 적힌 후보 키와 규칙이 전부일 때, 제2정규형이지만 제3정규형은 아닌 표는 무엇일까요?",
      en: "Here are four tables in first normal form, each with the columns A, B and C. If the candidate keys and rules shown are all there is, which table is in second normal form but not in third?",
    },
    choices: [
      {
        ko: "후보 키는 A. A 를 알면 B 를 알고, B 를 알면 C 를 안다",
        en: "The candidate key is A. A determines B, and B determines C",
      },
      {
        ko: "후보 키는 (A, B). A 를 알면 C 를 안다",
        en: "The candidate key is (A, B). A determines C",
      },
      {
        ko: "후보 키는 A. A 를 알면 B 와 C 를 안다",
        en: "The candidate key is A. A determines B and C",
      },
      {
        ko: "후보 키는 (A, B). A 와 B 를 모두 알면 C 를 안다",
        en: "The candidate key is (A, B). A and B together determine C",
      },
    ],
    answer: 0,
    explanation: {
      ko: "키가 A 한 열이면 부분 종속은 없다. 그런데 키가 아닌 B 가 C 를 정하니 이행 종속이 있다. 키의 일부인 A 가 C 를 정하는 표는 제2정규형부터 아니고, 나머지 둘은 키만 다른 열을 정하니 제3정규형이다.",
      en: "With the single column A as the key, there is no partial dependency. But B, which is not a key, determines C, so there is a transitive one. The table where A, a part of the key, determines C is not even in second normal form. In the other two only the key determines other columns, so they are in third.",
    },
  },
];
