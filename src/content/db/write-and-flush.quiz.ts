// "쓰기와 내리기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-007)
import type { QuizQuestion } from "@/lib/quiz";

export const WRITE_AND_FLUSH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "메모장 프로그램이 저장할 때 쓰기만 하고 '저장했습니다' 라고 알립니다. 알림이 뜬 지 1초 뒤에 전원이 나갔습니다. 다시 켜면 그 내용은 어떻게 되어 있을까요?",
      en: "A notes app only writes when it saves, and then says 'saved'. One second after the message, the power goes out. What about the contents after a restart?",
    },
    choices: [
      {
        ko: "반드시 있다. 저장했다는 알림이 떴다",
        en: "They are there for certain, because the app said 'saved'",
      },
      {
        ko: "반드시 있다. 운영체제가 꺼지면서 내린다",
        en: "They are there for certain, because the system flushes as the power goes out",
      },
      {
        ko: "반드시 없다. 쓰기는 저장 장치에 닿지 않는다",
        en: "They are gone for certain, because a write never reaches storage",
      },
      {
        ko: "없을 수 있다. 운영체제의 메모리에만 있었을 수 있다",
        en: "They may be gone, because they may have been only in the memory of the system",
      },
    ],
    answer: 3,
    explanation: {
      ko: "쓰기의 답은 운영체제가 받았다는 뜻일 뿐이다. 전원이 갑자기 나가면 내릴 틈이 없다. 그사이에 운영체제가 내렸을 수도 있으니 반드시 없다고도 할 수 없다.",
      en: "The answer to a write only means that the system has it. A sudden power cut leaves no time to flush. The system may have flushed it in the meantime, so it is not certainly gone either.",
    },
  },
  {
    prompt: {
      ko: "프로그램이 파일에 쓰기까지 하고, 내리기 전에 오류로 죽었습니다. 컴퓨터와 운영체제는 멀쩡합니다. 쓴 내용은 어떻게 될까요?",
      en: "A program has written to a file and crashes before it flushes. The computer and the operating system are fine. What happens to what it wrote?",
    },
    choices: [
      {
        ko: "남는다. 운영체제가 가지고 있다가 저장 장치에 내린다",
        en: "It stays. The system has it and flushes it to storage later",
      },
      {
        ko: "사라진다. 프로그램의 메모리와 함께 없어진다",
        en: "It is gone, together with the memory of the program",
      },
      {
        ko: "프로그램을 다시 켜서 내리기를 불러야만 남는다",
        en: "It only stays if the program starts again and flushes",
      },
      {
        ko: "파일이 통째로 지워진다",
        en: "The whole file is deleted",
      },
    ],
    answer: 0,
    explanation: {
      ko: "쓴 것은 이미 운영체제의 메모리로 건너갔다. 프로그램이 죽어도 운영체제가 살아 있으면 나중에 저장 장치로 내려간다.",
      en: "What was written had already moved into the memory of the system. The program is dead, but the system is alive and flushes it later.",
    },
  },
  {
    prompt: {
      ko: "기록 만 개를 파일에 남기는 프로그램이 한 개를 쓸 때마다 내려서 아주 느립니다. 만 개를 모두 남긴 뒤에 한 번만 알려도 되는 일입니다. 가장 알맞은 것은 무엇일까요?",
      en: "A program puts ten thousand records into a file and is very slow, because it flushes after each one. It only has to report once, after all of them are saved. What fits best?",
    },
    choices: [
      {
        ko: "내리기를 빼고 쓰기만 한다",
        en: "Leave out the flush and only write",
      },
      {
        ko: "기록 하나의 크기를 줄인다",
        en: "Make each record smaller",
      },
      {
        ko: "만 개를 다 쓴 뒤 한 번 내리고, 그 답을 받아 알린다",
        en: "Write all ten thousand, flush once, and report after that answer",
      },
      {
        ko: "만 개를 다 쓰고 알린 다음, 한 번 내린다",
        en: "Write all ten thousand, report, and flush once after that",
      },
    ],
    answer: 2,
    explanation: {
      ko: "이렇게 작은 기록이면 시간은 내린 횟수가 정한다. 한 번으로 모으면 빨라지고, 답을 받은 뒤에 알리면 알린 것을 잃지 않는다. 먼저 알리면 내리기 전에 꺼졌을 때 거짓말이 된다.",
      en: "With small records like these, the number of flushes decides the time. One flush makes it fast, and reporting after its answer means that nothing reported is lost. If it reports first, a power cut before the flush makes the report false.",
    },
  },
  {
    prompt: {
      ko: "사진을 백업하는 프로그램이 사본을 다 쓰고 내리다가 오류를 받았습니다. 원본은 그대로 있습니다. 어떻게 하는 것이 가장 안전할까요?",
      en: "A program that backs up photos has written a copy, and the flush fails with an error. The original is still there. What is the safest thing to do?",
    },
    choices: [
      {
        ko: "성공했다는 답이 올 때까지 내리기만 되풀이한다",
        en: "Repeat only the flush until it reports success",
      },
      {
        ko: "원본을 다시 읽어 새 파일에 쓰고, 그 파일을 내린다",
        en: "Read the original again, write it to a new file, and flush that one",
      },
      {
        ko: "쓰기는 모두 성공했으니 그대로 둔다",
        en: "Leave it as it is, because all the writes succeeded",
      },
      {
        ko: "프로그램을 껐다 켠 다음, 같은 파일에 내리기만 부른다",
        en: "Restart the program and then only flush the same file",
      },
    ],
    answer: 1,
    explanation: {
      ko: "운영체제에 따라서는 실패한 내용을 이미 버렸을 수 있다. 그러면 다시 내려도 내릴 것이 없어서 성공했다는 답이 온다. 내용부터 다시 써야 한다. 기본 설정의 PostgreSQL 도 이때 내리기를 되풀이하지 않고 멈춘 뒤, 로그를 보고 되살린다.",
      en: "Some systems drop the contents after a failure. Then another flush finds nothing to do and reports success. The contents have to be written again. With default settings, PostgreSQL does not repeat the flush either. It stops and recovers from its log.",
    },
  },
];
