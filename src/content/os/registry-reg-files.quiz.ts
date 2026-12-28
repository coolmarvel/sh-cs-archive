import type { QuizQuestion } from "@/lib/quiz";

export const REGISTRY_REG_FILES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "키를 내보낸 뒤에 값 New 를 더했다. 내보낸 파일을 그대로 가져오면 New 는 어떻게 될까?",
      en: "After exporting a key I added the value New. What happens to New when I import the exported file as it is?",
    },
    choices: [
      { ko: "지워진다", en: "It is deleted" },
      { ko: "데이터가 비워진다", en: "Its data is emptied" },
      { ko: "가져오기가 오류로 멈춘다", en: "The import stops with an error" },
      { ko: "그대로 남는다", en: "It stays as it is" },
    ],
    answer: 3,
    explanation: {
      ko: "파일에는 New 를 어떻게 하라는 줄이 없다. 가져오기는 적힌 것만 한다.",
      en: "No line of the file says anything about New. An import does only what is written.",
    },
  },
  {
    prompt: {
      ko: '.reg 파일의 "Old"=- 라는 줄은 무슨 뜻일까?',
      en: 'What does the line "Old"=- in a .reg file mean?',
    },
    choices: [
      { ko: "Old 라는 값을 지운다", en: "Delete the value Old" },
      { ko: "Old 의 데이터를 빼기표로 바꾼다", en: "Set the data of Old to a minus sign" },
      { ko: "Old 라는 키를 지운다", en: "Delete the key Old" },
      { ko: "Old 는 건드리지 말라는 뜻이다", en: "Leave Old alone" },
    ],
    answer: 0,
    explanation: {
      ko: "등호 뒤에 빼기표만 있으면 값을 지운다. 키를 지울 때는 대괄호 안의 맨 앞에 빼기표를 넣는다.",
      en: "Only a minus sign after the equals sign deletes the value. To delete a key, the minus sign goes right after the opening bracket.",
    },
  },
  {
    prompt: {
      ko: '손으로 적은 .reg 파일에 "Dir"="C:\\Tools" 라는 줄이 있다. reg import 는 완료했다고 하는데 Dir 이 없다. 까닭은?',
      en: 'A .reg file typed by hand has the line "Dir"="C:\\Tools". The command reg import reports success, but Dir is not there. Why?',
    },
    choices: [
      { ko: "다시 로그인해야 보인다", en: "It appears after the next logon" },
      {
        ko: "역슬래시를 두 번 적지 않아 줄을 건너뛰었다",
        en: "The backslash is not written twice, so the line was skipped",
      },
      { ko: "Dir 은 쓸 수 없는 이름이다", en: "Dir is not allowed as a name" },
      { ko: "경로는 .reg 파일로 적을 수 없다", en: "A .reg file cannot hold paths" },
    ],
    answer: 1,
    explanation: {
      ko: '"C:\\\\Tools" 처럼 두 번 적어야 한다. 건너뛴 줄이 있어도 성공이라고 하니 reg query 로 확인한다.',
      en: 'It has to be written as "C:\\\\Tools". Success is reported even when lines were skipped, so check with reg query.',
    },
  },
  {
    prompt: {
      ko: "내보낸 파일의 첫 키 위에 그 키를 지우는 [-키] 줄을 넣고 가져왔다. 결과는?",
      en: "I put a line [-key] that deletes the key above the first key of the exported file, and imported it. What is the result?",
    },
    choices: [
      { ko: "키가 사라진 채로 끝난다", en: "The key is gone for good" },
      { ko: "아무것도 달라지지 않는다", en: "Nothing changes" },
      { ko: "파일에 적힌 것만 든 키가 된다", en: "The key holds only what the file lists" },
      { ko: "새로 더한 값만 남는다", en: "Only the values added later are left" },
    ],
    answer: 2,
    explanation: {
      ko: "위에서부터 차례로 한다. 키를 통째로 지운 다음, 아래의 줄들로 다시 만든다.",
      en: "The lines are carried out from the top: the whole key is deleted, then made again from the lines below.",
    },
  },
];
