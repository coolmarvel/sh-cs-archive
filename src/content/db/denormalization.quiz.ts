// "반정규화" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const DENORMALIZATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "모임 표에 회원 수를 적어 두었습니다. 웹 프로그램이 회원을 넣고 뺄 때마다 그 코드가 회원 수도 함께 고칩니다. 데이터베이스에는 다른 장치가 없습니다. 회원 수가 어긋나는 것은 언제일까요?",
      en: "A table of clubs stores the number of members. Whenever the web application adds or removes a member, its code changes the number as well. The database itself does nothing. When does the number go wrong?",
    },
    choices: [
      {
        ko: "여러 사람이 회원 수를 한꺼번에 읽을 때",
        en: "When many people read the number at once",
      },
      { ko: "모임의 이름을 고칠 때", en: "When the name of a club is changed" },
      {
        ko: "관리자가 데이터베이스에 직접 붙어 회원 몇 명을 지울 때",
        en: "When an administrator connects to the database and deletes a few members",
      },
      { ko: "모임 표에 색인을 만들 때", en: "When an index is created on the table of clubs" },
    ],
    answer: 2,
    explanation: {
      ko: "사본을 맞추는 이가 웹 프로그램뿐이라, 그 길을 지나지 않은 변경은 회원 수에 닿지 않는다. 오류도 나지 않는다. 읽기, 이름 고치기, 색인 만들기는 회원의 수를 바꾸지 않는다.",
      en: "Only the web application keeps the copy right, so a change that does not go through it never reaches the number. There is no error either. Reading, renaming or indexing does not change how many members there are.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 기본 격리 수준입니다. 댓글이 4개인 글에 T1 과 T2 가 함께 댓글을 하나씩 답니다. 저마다 댓글을 넣은 뒤, 그 글의 댓글을 다시 세어 글 표에 적습니다. T2 의 적기는 T1 이 확정할 때까지 기다렸다가 끝났습니다. 둘 다 확정한 뒤 글 표에는 몇이 적혀 있을까요?",
      en: "This is PostgreSQL at its default isolation level. A post has 4 comments, and T1 and T2 each add one at the same time. After adding it, each counts the comments of the post again and stores the count in the table of posts. The write of T2 had to wait until T1 committed. What does the table say after both commit?",
    },
    choices: [
      { ko: "4", en: "4" },
      { ko: "5", en: "5" },
      { ko: "6", en: "6" },
      { ko: "T2 가 오류로 끝나 알 수 없다", en: "Unknown, because T2 ends with an error" },
    ],
    answer: 1,
    explanation: {
      ko: "T2 는 문장을 시작할 때 보이던 댓글 4개에 제 것 하나를 더해 5 를 적는다. 기다리는 동안 확정된 T1 의 댓글은 세지 않는다. 실제로는 6개다. 하나를 더하라고 적었다면 T1 이 적은 5 에서 시작해 6 이 되었을 것이다.",
      en: "T2 counts the 4 comments it saw when the statement began plus its own, and writes 5. The comment of T1, committed during the wait, is not counted. There are really 6. Had it been told to add one, it would have started from the 5 written by T1 and reached 6.",
    },
  },
  {
    prompt: {
      ko: "같은 줄의 다른 열로 셈한 값만 담을 수 있는 것이 생성 열입니다. 다음 가운데 생성 열에 맡길 수 없는 사본은 어느 것일까요?",
      en: "A generated column can only hold a value computed from other columns of the same row. Which of these copies cannot be left to a generated column?",
    },
    choices: [
      { ko: "가로와 세로를 곱한 넓이", en: "The area, width times height" },
      {
        ko: "섭씨로 적은 온도를 화씨로 바꾼 값",
        en: "A temperature in Celsius turned into Fahrenheit",
      },
      { ko: "값에서 할인한 금액을 뺀 파는 값", en: "The selling price, list price minus discount" },
      {
        ko: "선수 표의 줄을 세어 얻은 팀의 선수 수",
        en: "The number of players of a team, counted in the table of players",
      },
    ],
    answer: 3,
    explanation: {
      ko: "선수의 수는 다른 표의 줄을 세어야 나온다. 생성 열은 다른 줄이나 다른 표를 볼 수 없으니 트리거나 구체화 뷰에 맡긴다. 나머지 셋은 모두 그 줄에 있는 열로 셈할 수 있다.",
      en: "The number of players comes from counting rows of another table. A generated column cannot look at other rows or tables, so this is a job for a trigger or a materialized view. The other three can be computed from columns of the row itself.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 지점마다의 매출을 구체화 뷰로 적어 두고, 매일 새벽 3시에 새로 고칩니다. 오전 9시에 어떤 지점에서 큰 주문이 들어왔습니다. 오전 10시에 이 뷰를 읽으면 무엇이 보일까요?",
      en: "In PostgreSQL, sales by branch are stored in a materialized view that is refreshed every day at 3 a.m. At 9 a.m. one branch gets a large order. What does the view show at 10 a.m.?",
    },
    choices: [
      {
        ko: "새벽 3시까지의 매출. 큰 주문은 없다",
        en: "Sales up to 3 a.m., without the large order",
      },
      { ko: "큰 주문까지 더한 매출", en: "Sales including the large order" },
      { ko: "그 지점의 줄만 빠진 매출", en: "Sales with the row of that branch missing" },
      { ko: "내용이 낡았다는 오류", en: "An error saying that the content is out of date" },
    ],
    answer: 0,
    explanation: {
      ko: "구체화 뷰는 새로 고칠 때의 답을 적어 둔 것이라, 원본이 바뀌어도 다음에 새로 고칠 때까지 그대로다. 낡았다고 알려 주지도 않는다. 조금 늦어도 되는 합계에 어울린다.",
      en: "A materialized view holds the answer from its last refresh. If the original changes, it stays as it is until the next one, and nothing warns you that it is old. It fits totals that may be a little late.",
    },
  },
];
