// "사본이 아닌 이력" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const HISTORY_IS_NOT_A_COPY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "학교의 데이터베이스에 적힌 것들입니다. 원본이 바뀌면 함께 바뀌어야 하는 사본은 어느 것일까요?",
      en: "These are written down in the database of a school. Which one is a copy, which has to change when its original changes?",
    },
    choices: [
      {
        ko: "졸업 기록에 적은, 졸업한 날의 이름",
        en: "In a graduation record, the name on the day of graduation",
      },
      {
        ko: "보건실 기록에 적은, 그날 잰 키",
        en: "In a health record, the height measured that day",
      },
      {
        ko: "성적표에 적은, 그 학기에 맡았던 담임",
        en: "In a report card, the class teacher of that term",
      },
      {
        ko: "학생 줄에 적은, 연락할 때 쓰는 담임의 전화번호",
        en: "In the row of a student, the phone number for reaching the class teacher",
      },
    ],
    answer: 3,
    explanation: {
      ko: "담임이 번호를 바꾸면 학생 줄마다 적힌 번호도 바뀌어야 연락이 된다. 그러니 사본이고, 선생님 표에만 적고 이어서 보면 된다. 나머지 셋은 나중에 이름, 키, 담임이 바뀌어도 그대로여야 맞는 그때의 사실이다.",
      en: "When the teacher gets a new number, the number in every student row has to change, or the call goes nowhere. So it is a copy: keep it only in the table of teachers and join. The other three are facts of their time. They stay right even if the name, the height or the teacher changes later.",
    },
  },
  {
    prompt: {
      ko: "입장권 표에 표 번호(기본 키), 전시, 낸 돈이 있고, 전시 표에는 전시마다의 지금 입장료가 있습니다. 입장료는 철마다 바뀝니다. 누가 '전시가 낸 돈을 정하니 이 표는 제3정규형이 아니다' 라고 합니다. 맞는 말일까요?",
      en: "A table of tickets has the ticket number (the primary key), the exhibition and the money paid. The table of exhibitions has what each one costs now, and that changes with the season. Someone says: 'The exhibition determines the money paid, so the ticket table is not in third normal form.' Is that right?",
    },
    choices: [
      {
        ko: "맞다. 낸 돈을 지우고 지금 입장료를 이어 보아야 한다",
        en: "Yes. Delete the money paid and join the current price instead",
      },
      {
        ko: "틀리다. 같은 전시라도 언제 샀는지에 따라 낸 돈이 다르다",
        en: "No. For the same exhibition, the money paid differs with the time of buying",
      },
      {
        ko: "맞다. 다만 낸 돈을 전시 표로 옮기면 풀린다",
        en: "Yes, and moving the money paid to the table of exhibitions solves it",
      },
      {
        ko: "틀리다. 돈을 적는 열은 정규형에서 따지지 않는다",
        en: "No. Normal forms do not look at columns that hold money",
      },
    ],
    answer: 1,
    explanation: {
      ko: "전시 하나에 낸 돈이 여럿 나올 수 있으니 전시는 낸 돈을 정하지 않는다. 낸 돈을 정하는 것은 키인 표 번호다. 지우거나 전시 표로 옮기면, 철이 바뀐 뒤에는 그때 얼마를 받았는지 알 수 없다. 정규형은 열에 무엇을 적든 규칙만 본다.",
      en: "One exhibition can come with several amounts paid, so it does not determine the amount. The key, the ticket number, does. Delete the column or move it to the exhibitions, and after the next season nobody knows what was paid. Normal forms look at the rules, whatever a column holds.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 회의실 예약 표에 방과 시간 범위가 있고, 같은 방의 범위가 겹치지 않게 하는 제약이 걸려 있습니다. 범위는 시작하는 때를 넣고 끝나는 때를 뺍니다. 3번 방에 9시부터 10시까지의 예약이 있습니다. 3번 방을 10시부터 11시까지로 넣으면 어떻게 될까요?",
      en: "A PostgreSQL table of room bookings has a room and a range of time, and a constraint that keeps the ranges of the same room from overlapping. A range includes its start and leaves out its end. Room 3 is booked from 9 to 10. What happens if we add room 3 from 10 to 11?",
    },
    choices: [
      {
        ko: "들어간다. 10시 정각은 뒤의 예약에만 든다",
        en: "It goes in. Ten o'clock sharp belongs only to the later booking",
      },
      {
        ko: "거절된다. 10시 정각이 두 예약에 모두 든다",
        en: "It is refused. Ten o'clock sharp is in both bookings",
      },
      {
        ko: "들어가고, 앞 예약은 9시 59분까지로 줄어든다",
        en: "It goes in, and the earlier booking is cut to 9:59",
      },
      {
        ko: "거절된다. 한 방에는 예약을 하나만 적을 수 있다",
        en: "It is refused. A room can have only one booking",
      },
    ],
    answer: 0,
    explanation: {
      ko: "앞의 범위는 10시를 빼고 뒤의 범위는 10시를 넣으므로 함께 든 순간이 없다. 제약은 같은 방의 겹치는 범위만 막으니 예약은 여럿이어도 된다. 있던 줄을 고치는 일은 없다. 끝나는 때도 넣기로 했다면 10시가 두 번 들어 거절되었을 것이다.",
      en: "The first range leaves out 10 and the second includes it, so they share no moment. The constraint only refuses ranges of the same room that overlap, so a room can have many bookings, and it never changes a row that is there. If ranges included their end, 10 would be in both, and the new one would be refused.",
    },
  },
  {
    prompt: {
      ko: "주문에 개수만 적어 온 가게가 이제야 '받은 값' 열을 더했습니다. 그동안 값이 여러 번 올랐지만, 예전 값과 받은 돈은 어디에도 남기지 않았습니다. 지난 주문의 받은 값 칸은 어떻게 하는 것이 좋을까요?",
      en: "A shop that only wrote down quantities has now added a column for the price paid. Prices went up several times, and no record of the old prices or of the money received was kept anywhere. What is best for that column in the old orders?",
    },
    choices: [
      { ko: "지금 파는 값을 적는다", en: "Write the price of today" },
      { ko: "0 을 적는다", en: "Write 0" },
      { ko: "빈칸으로 둔다", en: "Leave it blank" },
      {
        ko: "앞으로 받을 값의 평균을 내어 적는다",
        en: "Write the average of the prices paid from now on",
      },
    ],
    answer: 2,
    explanation: {
      ko: "얼마를 받았는지 알 수 없으니, 모른다는 것을 그대로 남긴다. 지금 값이나 평균을 적으면 받은 적 없는 돈이 진짜 기록과 섞여 다시는 가를 수 없다. 0 은 모른다는 뜻이 아니라 공짜로 주었다는 뜻이 된다.",
      en: "What was paid is unknown, so keep it as unknown. The price of today or an average would put money that was never paid among the real records, and nobody could tell them apart again. A 0 does not mean unknown. It means it was free.",
    },
  },
];
