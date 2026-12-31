// "번호 여러 개로 된 한 글자" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ONE_LETTER_MANY_CODE_POINTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "리눅스 서버의 폴더에 `보고서.txt` 가 둘 보인다. 이름의 길이를 재니 하나는 13바이트, 하나는 22바이트다. 까닭은?",
      en: "A folder on a Linux server shows two files called `보고서.txt`. One name is 13 bytes long and the other is 22. Why?",
    },
    choices: [
      { ko: "한 파일이 다른 파일의 바로가기다", en: "One file is a shortcut to the other" },
      { ko: "한쪽 이름의 끝에 빈칸이 있다", en: "One of the names ends with a space" },
      {
        ko: "한쪽은 모은 모습, 한쪽은 푼 모습으로 적은 이름이라 바이트가 다르다",
        en: "One name is composed and the other decomposed, so their bytes differ",
      },
      { ko: "두 파일의 권한이 다르다", en: "The two files have different permissions" },
    ],
    answer: 2,
    explanation: {
      ko: "푼 모습은 한글 세 글자를 자음과 모음의 번호 여섯 개로 적어 18바이트가 되고, 여기에 `.txt` 4바이트를 더하면 22바이트입니다. 빈칸이 하나 붙은 것이라면 14바이트였을 것입니다.",
      en: "Decomposed, the three Korean letters become six code points for single sounds, which is 18 bytes, and `.txt` adds 4 more. With one extra space the name would be 14 bytes long.",
    },
  },
  {
    prompt: {
      ko: "회원 이름을 찾는 기능이 어떤 회원만 못 찾는다. 저장된 이름이 푼 모습이었다. 어떻게 고치는 것이 좋은가?",
      en: "A search for members by name misses one member. The stored name turned out to be decomposed. What is the best fix?",
    },
    choices: [
      {
        ko: "저장할 때와 찾을 때 모두 NFC 로 맞추고, 이미 저장된 이름도 바꾼다",
        en: "Use NFC both when storing and when searching, and convert the names already stored",
      },
      {
        ko: "찾는 말만 NFC 로 바꾼다",
        en: "Convert only the search text to NFC",
      },
      { ko: "이름을 모두 소문자로 바꾼다", en: "Change all the names to lowercase" },
      { ko: "이름을 UTF-16 으로 저장한다", en: "Store the names in UTF-16" },
    ],
    answer: 0,
    explanation: {
      ko: "찾는 말은 대개 이미 모은 모습이라 그것만 바꾸어서는 달라지는 것이 없습니다. 양쪽이 한 모습이어야 같다고 나옵니다. UTF-16 으로 적어도 번호의 수는 그대로 다릅니다.",
      en: "The search text is usually composed already, so converting only that changes nothing. Both sides must be in one form to match. Writing them in UTF-16 leaves the code points just as different.",
    },
  },
  {
    prompt: {
      ko: "상품 이름을 찾기 쉽게 하려고 원래 이름을 NFKC 로 바꾼 것으로 덮어썼다. 무슨 일이 생기나?",
      en: "To make product names easier to search, the original names were overwritten with their NFKC form. What happens?",
    },
    choices: [
      {
        ko: "한글 이름이 자음과 모음으로 풀린다",
        en: "Korean names fall apart into single sounds",
      },
      { ko: "아무 일도 없다. 언제든 되돌릴 수 있다", en: "Nothing. It can be undone at any time" },
      { ko: "이름이 모두 대문자가 된다", en: "All the names become uppercase" },
      {
        ko: "`10㎡` 가 `10m2` 가 되고, 원래의 이름으로 되돌릴 수 없다",
        en: "`10㎡` becomes `10m2`, and the original names can't be brought back",
      },
    ],
    answer: 3,
    explanation: {
      ko: "NFKC 는 모으기만 하는 것이 아니라 `㎡` 나 폭이 넓은 `Ａ` 같은 변형을 보통 글자로 바꿉니다. 검색용 사본을 따로 만들고 원래의 이름은 그대로 둡니다.",
      en: "NFKC doesn't only compose. It also turns variants such as `㎡` and full-width letters into plain characters. Keep the original name and make a separate copy for searching.",
    },
  },
  {
    prompt: {
      ko: "가족 그림 문자(남자, 여자, 남자아이) 하나를 넣고 지우개 키를 한 번 누르니 아이만 사라졌다. 이 프로그램은 무엇을 단위로 지웠나?",
      en: "You enter one family emoji (man, woman, boy) and press Backspace once, and only the boy disappears. What does this program delete at a time?",
    },
    choices: [
      { ko: "바이트", en: "A byte" },
      { ko: "번호", en: "A code point" },
      { ko: "사람이 한 글자로 보는 묶음", en: "A group that people see as one letter" },
      { ko: "낱말", en: "A word" },
    ],
    answer: 1,
    explanation: {
      ko: "맨 뒤의 번호(남자아이) 하나만 지운 것입니다. 묶음을 단위로 지웠다면 가족이 통째로 사라집니다. 바이트를 단위로 지웠다면 깨진 표시가 남습니다.",
      en: "Only the last code point, the boy, was removed. Deleting by group would remove the whole family, and deleting by byte would leave a mark for a broken character.",
    },
  },
];
