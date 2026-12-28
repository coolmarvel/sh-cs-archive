// "기다리지 않기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-006)
import type { QuizQuestion } from "@/lib/quiz";

export const NOWAIT_AND_SKIP_LOCKED_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 일꾼 셋이 저마다 SELECT ... WHERE state = 'new' ORDER BY id LIMIT 1 FOR UPDATE 로 할 일을 하나 붙들고, 일을 마치면 state 를 'done' 으로 고친 뒤 COMMIT 합니다. 일이 밀려서 일꾼을 여섯으로 늘렸습니다. 어떻게 될까요?",
      en: "In PostgreSQL, three workers each take a job with SELECT ... WHERE state = 'new' ORDER BY id LIMIT 1 FOR UPDATE, do it, set its state to 'done', and then COMMIT. Jobs pile up, so there are now six workers. What happens?",
    },
    choices: [
      { ko: "두 배 빨라진다", en: "It gets twice as fast" },
      { ko: "같은 일을 둘이 하는 일이 생긴다", en: "Some jobs are done by two workers" },
      {
        ko: "거의 빨라지지 않는다. 모두 같은 첫째 줄을 기다린다",
        en: "It hardly gets faster. They all wait for the same first row",
      },
      { ko: "일꾼들이 교착 상태에 빠진다", en: "The workers end up in a deadlock" },
    ],
    answer: 2,
    explanation: {
      ko: "모두 첫째 줄을 찾으니 하나만 일하고 나머지는 줄을 선다. 일꾼을 늘려도 한 번에 하나씩이다. 끝에 SKIP LOCKED 를 붙이면 저마다 다른 줄을 받는다.",
      en: "They all look for the first row, so one works and the others wait in line. More workers still means one job at a time. Add SKIP LOCKED at the end and each gets a row of its own.",
    },
  },
  {
    prompt: {
      ko: "할 일 1, 2, 3, 4 가 모두 새것입니다. 1번과 2번은 다른 일꾼들이 붙들고 있습니다. 이때 SELECT ... WHERE state = 'new' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED 를 보내면 무엇을 받을까요?",
      en: "Jobs 1, 2, 3 and 4 are all new. Other workers hold jobs 1 and 2. What does SELECT ... WHERE state = 'new' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED return now?",
    },
    choices: [
      { ko: "3번", en: "Job 3" },
      {
        ko: "1번. 다만 1번이 풀릴 때까지 기다린 뒤에 받는다",
        en: "Job 1, but only after waiting until it is released",
      },
      { ko: "빈 결과. 첫째 줄이 붙들려 있다", en: "Nothing, because the first row is held" },
      { ko: "3번과 4번", en: "Jobs 3 and 4" },
    ],
    answer: 0,
    explanation: {
      ko: "붙들린 1번과 2번을 빼고 찾은 첫째 줄이 3번이고, LIMIT 1 이니 하나만 붙들고 멈춘다. 4번은 다음 일꾼의 몫으로 남는다.",
      en: "With 1 and 2 left out because they are held, the first row found is 3. LIMIT 1 makes it stop after taking one. Job 4 is left for the next worker.",
    },
  },
  {
    prompt: {
      ko: "다음 가운데 SKIP LOCKED 를 붙이면 말없이 틀린 답이 나올 수 있는 것은 어느 것일까요?",
      en: "Which of these can quietly give a wrong answer if you add SKIP LOCKED?",
    },
    choices: [
      {
        ko: "아직 줄이지 않은 사진 하나를 골라 크기를 줄이기",
        en: "Pick one photo that has not been resized yet, and resize it",
      },
      {
        ko: "아직 보내지 않은 문자 하나를 골라 보내기",
        en: "Pick one text message that has not been sent yet, and send it",
      },
      {
        ko: "비어 있는 좌석 가운데 아무거나 하나 배정하기",
        en: "Assign any one of the free seats",
      },
      {
        ko: "물건의 줄을 모두 읽어 창고에 남은 수를 더하기",
        en: "Read every item's row and add up how many are left in the warehouse",
      },
    ],
    answer: 3,
    explanation: {
      ko: "합계는 줄을 빠짐없이 보아야 맞는다. 붙들린 줄을 건너뛰면 오류도 없이 그만큼 빠진 수가 나온다. 나머지 셋은 아무 줄이나 하나만 얻으면 되는 일이다.",
      en: "A total is only right if every row is counted. Skipping the held rows gives a smaller number without any error. The other three just need any one row.",
    },
  },
  {
    prompt: {
      ko: "오래 걸리는 일이라 state 를 'taken' 으로 고치고 바로 COMMIT 한 뒤에 일합니다. 그런데 일하던 일꾼이 꺼졌습니다. 그 일은 어떻게 될까요?",
      en: "The job takes long, so the worker sets its state to 'taken', sends COMMIT right away, and then works. Then the worker crashes. What becomes of the job?",
    },
    choices: [
      {
        ko: "접속이 끊기면서 저절로 'new' 로 돌아간다",
        en: "It goes back to 'new' by itself when the connection closes",
      },
      {
        ko: "'taken' 인 채로 남아, 오래된 것을 되돌려 주는 일이 따로 있어야 한다",
        en: "It stays at 'taken', so something has to put old jobs back",
      },
      {
        ko: "줄이 영영 붙들려 아무도 읽지 못한다",
        en: "The row is held forever and nobody can read it",
      },
      { ko: "저절로 'done' 이 된다", en: "It becomes 'done' by itself" },
    ],
    answer: 1,
    explanation: {
      ko: "이미 확정한 것은 접속이 끊겨도 되돌려지지 않는다. 대신 줄을 오래 붙들지 않는다. 맡은 시각을 함께 적어 두고, 너무 오래된 것을 다시 'new' 로 돌린다.",
      en: "What has been committed is not undone when a connection closes. In return, the row is not held for long. Write down when the job was taken, and set jobs that are too old back to 'new'.",
    },
  },
];
