// "외래 키" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const FOREIGN_KEY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "대출 표의 책 번호가 책 표를 가리키는 외래 키입니다. 지울 때의 동작은 따로 정하지 않았습니다. 다음 가운데 데이터베이스가 거절하는 것은 어느 것일까요?",
      en: "In a table of loans, the book number is a foreign key to the table of books. Nothing was declared for deletes. Which of these does the database refuse?",
    },
    choices: [
      { ko: "같은 책의 대출을 두 줄 적는 것", en: "Writing two loans of the same book" },
      { ko: "대출이 남아 있는 책의 줄을 지우는 것", en: "Deleting a book that still has loans" },
      {
        ko: "대출이 있는 책의 제목을 고치는 것",
        en: "Changing the title of a book that has loans",
      },
      { ko: "아직 대출이 없는 책을 넣는 것", en: "Adding a book that has no loans yet" },
    ],
    answer: 1,
    explanation: {
      ko: "지우고 나면 대출이 없는 책을 가리키게 되므로 거절한다. 가리키는 쪽은 같은 번호를 여러 번 적어도 되고, 가리키지 않는 열인 제목을 고치거나 아무도 가리키지 않는 책을 넣는 것은 규칙과 상관이 없다.",
      en: "After the delete, a loan would point to a book that is not there, so it is refused. The pointing side may repeat a number. Changing the title, which nothing points to, or adding a book with no loans does not touch the rule.",
    },
  },
  {
    prompt: {
      ko: "글과 댓글의 표가 있고, 댓글은 글 번호를 외래 키로 적습니다. 글을 지우면 그 글의 댓글도 함께 없어져야 합니다. 외래 키에 무엇을 적으면 될까요?",
      en: "There is a table of posts and a table of comments, and a comment holds the post number as a foreign key. When a post is deleted, its comments should go with it. What do you declare on the foreign key?",
    },
    choices: [
      { ko: "ON DELETE RESTRICT", en: "ON DELETE RESTRICT" },
      { ko: "ON DELETE SET NULL", en: "ON DELETE SET NULL" },
      { ko: "아무것도 적지 않는다", en: "Nothing at all" },
      { ko: "ON DELETE CASCADE", en: "ON DELETE CASCADE" },
    ],
    answer: 3,
    explanation: {
      ko: "CASCADE 는 가리키던 줄도 함께 지운다. 댓글은 글의 일부라 이 동작이 어울린다. RESTRICT 와 적지 않은 때는 댓글이 있는 글을 지우지 못하고, SET NULL 은 댓글은 남기고 어느 글의 것인지만 지운다.",
      en: "CASCADE deletes the rows that point to the deleted row. Comments are part of a post, so it fits. With RESTRICT, or with nothing declared, a post with comments cannot be deleted. SET NULL keeps the comments and only blanks which post they belong to.",
    },
  },
  {
    prompt: {
      ko: "사원 표의 부서 번호에 외래 키를 걸었습니다. NOT NULL 은 붙이지 않았습니다. 부서를 비워 둔 채 사원 한 명을 넣으면 어떻게 될까요?",
      en: "The department number in a table of employees is a foreign key. It was not declared NOT NULL. What happens if you add an employee and leave the department blank?",
    },
    choices: [
      { ko: "들어간다. 빈칸은 검사하지 않는다", en: "It goes in. A blank is not checked" },
      {
        ko: "거절된다. 비어 있는 번호의 부서가 없기 때문이다",
        en: "It is refused, because there is no department with a blank number",
      },
      { ko: "부서 표에 빈 줄이 하나 생긴다", en: "An empty row appears in the department table" },
      { ko: "부서 표의 첫째 부서가 대신 적힌다", en: "The first department is written instead" },
    ],
    answer: 0,
    explanation: {
      ko: "외래 키는 가리키는 칸이 NULL 이면 살피지 않는다. '아직 부서가 없다' 를 적을 수 있지만, 빠뜨린 것도 그대로 들어간다. 부서가 꼭 있어야 한다면 NOT NULL 을 함께 붙인다.",
      en: "A foreign key does not look at a cell that is NULL. That lets you write 'no department yet', but a forgotten value goes in just the same. If every employee must have a department, add NOT NULL too.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 회원을 한 명 지우는 데 유난히 오래 걸립니다. 회원 번호는 회원 표의 기본 키이고, 수백만 줄인 로그인 기록 표가 회원 번호를 외래 키로 적습니다. 기록 표에는 따로 만든 색인이 없습니다. 먼저 해 볼 만한 일은 무엇일까요?",
      en: "In PostgreSQL, deleting a single member takes unusually long. The member number is the primary key of the member table, and a login history with millions of rows holds it as a foreign key. No index was created on the history. What is worth trying first?",
    },
    choices: [
      {
        ko: "회원 표의 회원 번호에 색인을 만든다",
        en: "Create an index on the member number of the member table",
      },
      {
        ko: "회원 표의 이름에 색인을 만든다",
        en: "Create an index on the name in the member table",
      },
      {
        ko: "기록 표의 회원 번호에 색인을 만든다",
        en: "Create an index on the member number of the history",
      },
      {
        ko: "기록 표의 외래 키에 NOT VALID 를 붙인다",
        en: "Mark the foreign key of the history NOT VALID",
      },
    ],
    answer: 2,
    explanation: {
      ko: "회원을 지우려면 그 회원의 기록이 남았는지 찾아야 하는데, 색인이 없으면 기록 표를 모두 읽는다. PostgreSQL 은 가리키는 열의 색인을 저절로 만들지 않는다. 회원 번호는 기본 키라 회원 표에는 이미 색인이 있고, NOT VALID 는 옛 줄을 살피지 않고 거는 것일 뿐 지울 때의 검사는 그대로다.",
      en: "Before a member is deleted, the database looks for history rows that point to them, and without an index it reads the whole history. PostgreSQL does not create an index on the pointing column by itself. The member table already has one, since the number is its primary key. NOT VALID only skips the old rows when the key is added; the check on a delete stays.",
    },
  },
];
