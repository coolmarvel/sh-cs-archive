// "깨진 글자로 까닭 찾기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const READING_GARBLED_TEXT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "메일에 도시 이름이 `ì„œìš¸` 로 보인다. 어떻게 된 것인가?",
      en: "A city name in an email shows up as `ì„œìš¸`. What happened?",
    },
    choices: [
      {
        ko: "EUC-KR 로 적은 한글을 UTF-8 로 읽었다",
        en: "Korean text in EUC-KR was read as UTF-8",
      },
      { ko: "글꼴에 한글이 없다", en: "The font has no Korean letters" },
      {
        ko: "UTF-8 로 적은 한글을 windows-1252 로 읽었다",
        en: "Korean text in UTF-8 was read as windows-1252",
      },
      {
        ko: "한글이 빠지고 서유럽 글자만 남았다",
        en: "The Korean was lost and only Western letters remain",
      },
    ],
    answer: 2,
    explanation: {
      ko: "여섯 글자이고 세 글자마다 `ì` 가 나옵니다. 한글 두 글자의 UTF-8 여섯 바이트를 한 바이트씩 읽은 무늬입니다. 되돌리면 '서울' 입니다.",
      en: "There are six letters, with an `ì` at the start of every three. That is the pattern of two Korean letters, six bytes in UTF-8, read one byte at a time. Undo it and you get 서울 (Seoul).",
    },
  },
  {
    prompt: {
      ko: "받은 글 파일을 편집기로 열었더니 `�` 가 잔뜩 보인다. 가장 먼저 할 일은?",
      en: "You open a text file you received, and it is full of `�`. What should you do first?",
    },
    choices: [
      {
        ko: "저장하지 않고 닫은 뒤, 읽는 인코딩을 바꿔 다시 연다",
        en: "Close it without saving, then open it again with another encoding",
      },
      { ko: "UTF-8 로 저장하고 다시 연다", en: "Save it as UTF-8 and open it again" },
      { ko: "`�` 를 모두 지우고 저장한다", en: "Delete every `�` and save" },
      { ko: "한글 글꼴을 새로 깐다", en: "Install a new Korean font" },
    ],
    answer: 0,
    explanation: {
      ko: "`�` 는 대개 화면에만 있고 파일의 바이트는 아직 그대로입니다. 저장하는 순간 처음의 바이트가 `EF BF BD` 로 덮입니다.",
      en: "Usually the `�` is only on the screen, and the bytes in the file are still intact. The moment you save, they are overwritten with `EF BF BD`.",
    },
  },
  {
    prompt: {
      ko: "오래된 데이터베이스에서 `占쏙옙` 이 가득한 글을 찾았다. 저장된 값도 화면과 같다. 어떻게 해야 하나?",
      en: "In an old database you find text full of `占쏙옙`, and that is exactly what is stored. What can you do?",
    },
    choices: [
      {
        ko: "EUC-KR 로 바꿨다가 UTF-8 로 읽으면 돌아온다",
        en: "Convert it to EUC-KR, read it as UTF-8, and it comes back",
      },
      { ko: "NFC 로 정규화한다", en: "Normalize it to NFC" },
      { ko: "windows-1252 로 읽는다", en: "Read it as windows-1252" },
      {
        ko: "값만으로는 되돌릴 수 없으니 깨지기 전의 자료나 백업을 찾는다",
        en: "It can't be recovered from the value, so look for older data or a backup",
      },
    ],
    answer: 3,
    explanation: {
      ko: "EUC-KR 로 되돌려도 나오는 것은 `EF BF BD` 의 되풀이, 곧 `�` 입니다. 처음에 무슨 바이트였는지는 어디에도 남아 있지 않습니다.",
      en: "Converting back to EUC-KR only gives `EF BF BD` over and over, which is `�`. What the bytes were at first is not recorded anywhere.",
    },
  },
  {
    prompt: {
      ko: '`git status` 가 한글 파일 이름을 `"\\354\\225\\210\\353\\205\\225.txt"` 로 보여 준다. 파일 이름이 깨졌나?',
      en: '`git status` shows a Korean file name as `"\\354\\225\\210\\353\\205\\225.txt"`. Is the file name broken?',
    },
    choices: [
      { ko: "그렇다. EUC-KR 로 저장된 이름이다", en: "Yes. The name was saved in EUC-KR" },
      {
        ko: "아니다. UTF-8 의 바이트를 8진수로 적어 보여 준 것이다",
        en: "No. It shows the bytes of UTF-8 written in octal",
      },
      { ko: "그렇다. 처음의 바이트를 잃었다", en: "Yes. The original bytes are lost" },
      { ko: "아니다. 이름을 암호로 바꾼 것이다", en: "No. The name has been encrypted" },
    ],
    answer: 1,
    explanation: {
      ko: "8진수 `354 225 210` 은 16진수 `EC 95 88`, 곧 '안' 입니다. `core.quotePath` 를 `false` 로 하면 한글 그대로 보입니다.",
      en: "Octal `354 225 210` is `EC 95 88` in hexadecimal, which is 안. Set `core.quotePath` to `false` and git shows the Korean letters.",
    },
  },
];
