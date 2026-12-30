// "링크가 든 폴더 베끼기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_COPYING_LINKS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`C:\\src` 안에 10GB 짜리 폴더를 가리키는 정션이 있다. `robocopy C:\\src E:\\backup /e` 가 끝나면 `E:` 에는?",
      en: "Inside `C:\\src` there is a junction to a folder of 10 GB. What is on `E:` after `robocopy C:\\src E:\\backup /e`?",
    },
    choices: [
      {
        ko: "같은 곳을 가리키는 정션. 10GB 는 베끼지 않는다",
        en: "A junction to the same place, without the 10 GB",
      },
      {
        ko: "보통 폴더와 그 안에 든 10GB",
        en: "An ordinary folder with the 10 GB in it",
      },
      { ko: "정션과 이름이 같은 빈 폴더", en: "An empty folder with the name of the junction" },
      {
        ko: "정션 자리에는 아무것도 없다",
        en: "Nothing in the place of the junction",
      },
    ],
    answer: 1,
    explanation: {
      ko: "옵션을 따로 붙이지 않은 `robocopy /e` 는 정션을 지나 속까지 베낍니다. 받는 쪽에는 정션이 아니라 보통 폴더가 생깁니다.",
      en: "Without further options, `robocopy /e` goes through the junction and copies what is inside. The destination gets an ordinary folder, not a junction.",
    },
  },
  {
    prompt: {
      ko: "윈도우 10의 탐색기에서 정션 `link` 가 든 폴더를 베꼈고, 오류는 나오지 않았다. 베낀 쪽의 `link` 는?",
      en: "In File Explorer on Windows 10 you copied a folder with the junction `link` in it, and there was no error. What is `link` on the copied side?",
    },
    choices: [
      { ko: "같은 곳을 가리키는 정션", en: "A junction to the same place" },
      {
        ko: "대상의 파일이 모두 든 보통 폴더",
        en: "An ordinary folder with all the files of the target",
      },
      { ko: "대상을 가리키는 바로 가기", en: "A shortcut to the target" },
      { ko: "빈 폴더", en: "An empty folder" },
    ],
    answer: 3,
    explanation: {
      ko: "탐색기의 복사 기능은 정션 자리에 빈 폴더만 만들고 잘 끝났다고 알려 줍니다. 오류가 없어도 베낀 쪽을 열어 확인해야 합니다.",
      en: "The copy function of File Explorer makes only an empty folder in the place of the junction and reports success. Even without an error, open the copy and check.",
    },
  },
  {
    prompt: {
      ko: "`link` 는 `C:\\store` 를 가리키는 정션이다. 이것이 든 폴더를 `robocopy C:\\src C:\\out /e /sj` 로 베끼고 `C:\\out\\link\\big.txt` 를 고쳤다. `C:\\store\\big.txt` 는?",
      en: "`link` is a junction to `C:\\store`. You copy the folder that holds it with `robocopy C:\\src C:\\out /e /sj` and then change `C:\\out\\link\\big.txt`. What about `C:\\store\\big.txt`?",
    },
    choices: [
      {
        ko: "함께 바뀐다. 두 이름이 같은 파일에 닿는다",
        en: "It changes too, because both names reach the same file",
      },
      {
        ko: "그대로다. 베낀 쪽은 따로 떨어진 사본이다",
        en: "It stays as it was, because the copied side is separate",
      },
      { ko: "지워진다", en: "It is deleted" },
      {
        ko: "정션이 끊겨 열리지 않는다",
        en: "The junction breaks, so it cannot be opened",
      },
    ],
    answer: 0,
    explanation: {
      ko: "`/sj` 는 정션째 베낍니다. 새 정션도 `C:\\store` 를 가리키니 베낀 쪽에서 고친 것이 원래 파일입니다.",
      en: "`/sj` copies the junction itself. The new junction points to `C:\\store` too, so what you changed on the copied side is the original file.",
    },
  },
  {
    prompt: {
      ko: "`C:\\src` 안의 정션은 `C:\\store` 를 가리킨다. `robocopy C:\\src C:\\new /e /move` 로 옮긴 뒤 `C:\\store` 는?",
      en: "A junction in `C:\\src` points to `C:\\store`. After moving with `robocopy C:\\src C:\\new /e /move`, what about `C:\\store`?",
    },
    choices: [
      {
        ko: "그대로다. `robocopy` 는 `C:\\src` 만 건드린다",
        en: "It is untouched, because `robocopy` only deals with `C:\\src`",
      },
      {
        ko: "파일은 그대로 있고 `C:\\new` 에 사본이 하나 더 생긴다",
        en: "Its files stay, and `C:\\new` gets one more copy of them",
      },
      {
        ko: "비어 있다. 파일이 `C:\\new` 로 옮겨 갔다",
        en: "It is empty, because its files have moved to `C:\\new`",
      },
      {
        ko: "정션으로 바뀌어 `C:\\new` 를 가리킨다",
        en: "It has turned into a junction to `C:\\new`",
      },
    ],
    answer: 2,
    explanation: {
      ko: "`/move` 는 베낀 뒤 보내는 쪽을 지우는데, 정션 속까지 들어가서 그렇게 합니다. 옮길 때는 정션째 옮기는 `/sj` 를 붙입니다.",
      en: "`/move` deletes the source after copying, and it does so inside the junction too. When moving, add `/sj`, which moves the junction itself.",
    },
  },
];
