// "제1정규형" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const FIRST_NORMAL_FORM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "직원 표의 한 칸에 할 줄 아는 악기를 '기타, 피아노' 처럼 쉼표로 이어 적었습니다. LIKE '%기타%' 로 기타 치는 직원을 찾을 때 생길 수 있는 일은 무엇일까요?",
      en: "In a staff table, one cell lists the instruments a person plays, such as 'guitar, piano'. What can happen when LIKE '%guitar%' is used to find the guitar players?",
    },
    choices: [
      {
        ko: "쉼표가 든 칸은 견줄 수 없어서 오류가 난다",
        en: "Cells with a comma cannot be compared, so there is an error",
      },
      {
        ko: "베이스기타만 적힌 직원도 함께 나온다",
        en: "A person who plays only the bass guitar comes back too",
      },
      {
        ko: "기타가 맨 앞에 적힌 직원만 나온다",
        en: "Only people with the guitar at the start of the list come back",
      },
      {
        ko: "악기 이름이 정확히 '기타' 하나인 직원만 나온다",
        en: "Only people whose cell says exactly 'guitar' come back",
      },
    ],
    answer: 1,
    explanation: {
      ko: "데이터베이스는 칸 안의 글자만 본다. '베이스기타' 에도 '기타' 라는 글자가 들어 있으니 걸린다. 오류가 나지 않아 틀린 줄이 섞인 것을 모르기 쉽다.",
      en: "The database looks only at the letters in the cell. 'bass guitar' contains the letters 'guitar', so it matches. There is no error, which makes the wrong row easy to miss.",
    },
  },
  {
    prompt: {
      ko: "글 표에 tag1, tag2, tag3 열이 있고, '요리' 가 붙은 글은 세 열을 모두 물어 찾습니다. 태그를 넷까지 붙일 수 있게 tag4 열을 더했습니다. 찾는 질의를 고치지 않으면 어떻게 될까요?",
      en: "A table of posts has the columns tag1, tag2 and tag3, and posts tagged 'cooking' are found by asking about all three. Now a tag4 column is added to allow a fourth tag. What happens if the query is not changed?",
    },
    choices: [
      {
        ko: "tag4 를 묻지 않았다는 오류가 난다",
        en: "There is an error, because tag4 was not asked about",
      },
      {
        ko: "데이터베이스가 tag4 도 알아서 함께 찾는다",
        en: "The database looks in tag4 as well, on its own",
      },
      {
        ko: "tag4 가 빈 글은 모두 답에서 빠진다",
        en: "Every post with a blank tag4 drops out of the answer",
      },
      {
        ko: "'요리' 가 tag4 에만 있는 글이 답에서 말없이 빠진다",
        en: "Posts that have 'cooking' only in tag4 are silently missing from the answer",
      },
    ],
    answer: 3,
    explanation: {
      ko: "질의는 적힌 세 열만 본다. 새 열을 모르는 채로 오류 없이 돌아가니, 답이 모자란 것을 알아채기 어렵다. 태그마다 한 줄이면 질의를 고칠 일이 없다.",
      en: "The query looks only at the three columns it names. It knows nothing of the new one and still runs without an error, so the short answer is hard to notice. With one row per tag, the query would not have to change.",
    },
  },
  {
    prompt: {
      ko: "학생마다 신청한 동아리를 쉼표로 적던 표를, 학생과 동아리마다 한 줄인 표로 바꿨습니다. 한 학생이 여러 동아리에 들 수 있고, 한 동아리에도 여러 학생이 듭니다. 같은 학생이 같은 동아리에 두 번 들어가는 것만 막으려면 무엇을 기본 키로 삼아야 할까요?",
      en: "A table that listed each student's clubs with commas has been changed to one row per student and club. A student can join several clubs, and a club has many students. Which primary key refuses only the same student in the same club twice?",
    },
    choices: [
      {
        ko: "학생과 동아리, 두 열을 함께",
        en: "Student and club, the two columns together",
      },
      { ko: "학생 한 열", en: "The student column alone" },
      { ko: "동아리 한 열", en: "The club column alone" },
      {
        ko: "줄마다 새로 매긴 번호 한 열",
        en: "A new number given to each row",
      },
    ],
    answer: 0,
    explanation: {
      ko: "줄 하나가 '학생 하나가 든 동아리 하나' 이니 둘을 합쳐야 줄이 정해진다. 학생만 키로 하면 동아리를 하나밖에 못 들고, 번호만 키로 하면 같은 짝이 다른 번호로 또 들어간다.",
      en: "A row is 'one club of one student', so it takes both to identify a row. With the student alone, nobody could join a second club. With a number alone, the same pair can go in again under another number.",
    },
  },
  {
    prompt: {
      ko: "다음 가운데 칸 하나에 그대로 두어도 말썽이 가장 적은 것은 무엇일까요?",
      en: "Which of these causes the least trouble when it stays in a single cell?",
    },
    choices: [
      {
        ko: "팀원의 번호를 이어 적고, 번호마다 직원 표에서 이름을 찾아오는 열",
        en: "A list of member numbers, each of which is looked up in the staff table to get a name",
      },
      {
        ko: "알레르기 이름을 이어 적고, 땅콩 알레르기가 있는 손님을 세는 열",
        en: "A list of allergies, used to count the guests who are allergic to peanuts",
      },
      {
        ko: "배송 기사에게 그대로 보여 주기만 하는 배송 메모",
        en: "A delivery note that is only ever shown to the driver as it is",
      },
      {
        ko: "빌린 책의 번호를 이어 적고, 돌려줄 때마다 하나씩 빼는 열",
        en: "A list of borrowed book numbers, from which one is removed at each return",
      },
    ],
    answer: 2,
    explanation: {
      ko: "배송 메모는 늘 통째로 읽고 쓴다. 나머지는 일부로 다른 표와 잇거나, 일부를 세거나, 일부만 고치는 일이 있으니 줄로 나누는 편이 낫다.",
      en: "The note is always read and written as a whole. In the others, a part is joined to another table, counted, or changed on its own, so rows serve them better.",
    },
  },
];
