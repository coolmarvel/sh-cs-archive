// "옮기면 옛 권한, 복사하면 새 권한" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_MOVE_COPY_ACL_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "누구나 읽는 `D:\\open` 에서 kim 만 읽는 `D:\\secret` 으로 `move D:\\open\\pay.txt D:\\secret` 을 했다. 두 폴더 모두 안에 든 것에 권한을 물려준다. 옮긴 직후 `pay.txt` 의 명단은?",
      en: "`move D:\\open\\pay.txt D:\\secret` moved a file from a folder everyone can read to one only kim can read. Both folders pass their permissions on. What is the list of `pay.txt` right after the move?",
    },
    choices: [
      { ko: "`secret` 의 줄만 있다", en: "Only the lines of `secret`" },
      { ko: "비어 있어 아무도 못 연다", en: "Empty, so nobody can open it" },
      {
        ko: "`open` 에서 물려받은 줄이 그대로 있다",
        en: "The lines inherited from `open`, unchanged",
      },
      {
        ko: "두 폴더의 줄이 합쳐져 있다",
        en: "The lines of both folders together",
      },
    ],
    answer: 2,
    explanation: {
      ko: "같은 볼륨에서 `move` 는 같은 파일의 자리만 바꿉니다. 명단은 파일에 붙어 있으니 `Everyone` 의 줄까지 따라옵니다. `icacls D:\\secret\\pay.txt /reset` 으로 고칩니다.",
      en: "Within a volume, `move` only changes the place of the same file. The list is attached to the file, so even the line for `Everyone` comes along. `icacls D:\\secret\\pay.txt /reset` puts it right.",
    },
  },
  {
    prompt: {
      ko: "같은 파일을 이번에는 `move` 로 `D:\\open` 에서 `E:\\secret` 으로 옮겼다. `E:` 는 다른 볼륨이고 `secret` 에 같은 이름의 파일은 없다. 새 자리의 명단은?",
      en: "This time `move` takes the file from `D:\\open` to `E:\\secret`. `E:` is another volume, and `secret` has no file of that name. What is its list there?",
    },
    choices: [
      { ko: "`E:\\secret` 에서 물려받은 줄", en: "The lines inherited from `E:\\secret`" },
      { ko: "`D:\\open` 에서 물려받은 줄", en: "The lines inherited from `D:\\open`" },
      { ko: "`E:\\` 맨 위 폴더의 줄", en: "The lines of the top folder of `E:\\`" },
      { ko: "직접 준 줄만", en: "Direct lines only" },
    ],
    answer: 0,
    explanation: {
      ko: "볼륨이 다르면 새 파일을 만들어 복사하고 원래 것을 지웁니다. 새로 생긴 파일은 있는 폴더의 줄을 물려받습니다.",
      en: "Between volumes, a new file is made, the contents are copied, and the original is deleted. A new file inherits the lines of the folder it is in.",
    },
  },
  {
    prompt: {
      ko: "`report.txt` 는 내 파일이고 lee 에게 직접 준 줄이 있다. 이 파일을 같은 볼륨의 다른 폴더로 탐색기에서 옮겼다. 윈도우 10 에서 어떻게 되나?",
      en: "`report.txt` is your own file and has a line given directly to lee. You move it to another folder on the same volume with File Explorer. What happens on Windows 10?",
    },
    choices: [
      { ko: "모든 줄이 옛것 그대로다", en: "All lines stay as they were" },
      {
        ko: "모든 줄이 새 폴더의 것으로 바뀐다",
        en: "All lines are replaced by those of the new folder",
      },
      { ko: "lee 의 줄만 사라진다", en: "Only the line for lee disappears" },
      {
        ko: "lee 의 줄은 남고 물려받은 줄은 새 폴더의 것으로 바뀐다",
        en: "The line for lee stays, and the inherited lines become those of the new folder",
      },
    ],
    answer: 3,
    explanation: {
      ko: "탐색기는 옮긴 다음 물려받은 줄을 새 폴더의 것으로 다시 적습니다. 직접 준 줄은 그대로 둡니다.",
      en: "After the move, File Explorer rewrites the inherited lines with those of the new folder. Direct lines are left alone.",
    },
  },
  {
    prompt: {
      ko: "`secret` 에 `was.txt` 가 있고 lee 에게 직접 준 줄이 붙어 있다. `copy /y open\\was.txt secret\\was.txt` 로 덮어쓰면 lee 의 줄은?",
      en: "`secret` has a `was.txt` with a line given directly to lee. It is overwritten with `copy /y open\\was.txt secret\\was.txt`. What about the line for lee?",
    },
    choices: [
      {
        ko: "사라진다. 복사하면 늘 새 폴더의 줄만 남는다",
        en: "It is gone: a copy always has only the lines of the new folder",
      },
      {
        ko: "남는다. 있던 파일의 내용만 바뀐다",
        en: "It stays: only the contents of the existing file change",
      },
      {
        ko: "`open\\was.txt` 에 lee 의 줄이 있을 때만 남는다",
        en: "It stays only if `open\\was.txt` has a line for lee",
      },
      { ko: "거부하는 줄로 바뀐다", en: "It turns into a denying line" },
    ],
    answer: 1,
    explanation: {
      ko: "덮어쓰는 복사는 새 파일을 만들지 않습니다. 있던 파일에 내용만 다시 쓰므로 그 파일의 명단이 그대로입니다.",
      en: "Copying over a file does not make a new one. The contents of the existing file are written again, and its list stays as it was.",
    },
  },
];
