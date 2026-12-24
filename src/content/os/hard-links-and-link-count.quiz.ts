// "하드 링크: 같은 inode 에 이름 하나 더" 확인 퀴즈 (OS-020)
import type { QuizQuestion } from "@/lib/quiz";

export const HARD_LINKS_AND_LINK_COUNT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "echo hi > a; ln a b; rm a 를 차례로 실행했습니다. 지금 옳은 것은?",
      en: "You ran echo hi > a; ln a b; rm a in order. What is true now?",
    },
    choices: [
      {
        ko: "b 도 열리지 않는다. 원본인 a 가 사라졌기 때문이다.",
        en: "b cannot be opened either because the original a is gone.",
      },
      {
        ko: "b 는 열리지만 링크 수는 2 로 남아 있다.",
        en: "b can be opened, but its link count is still 2.",
      },
      {
        ko: "b 로 hi 를 읽을 수 있고 링크 수는 1 이다.",
        en: "b still reads hi, and its link count is 1.",
      },
      {
        ko: "b 는 복사본이라 처음부터 a 와 inode 번호가 달랐다.",
        en: "b was a copy from the start with a different inode number from a.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "하드 링크는 같은 inode 에 이름을 하나 더 적은 것이고 원본과 사본의 구분이 없습니다. rm a 는 이름 하나만 지우고 링크 수를 2 에서 1 로 줄입니다.",
      en: "A hard link adds another name for the same inode with no original or copy. rm a removes one name and lowers the link count from 2 to 1.",
    },
  },
  {
    prompt: {
      ko: "ext4 에서 디렉터리 d 안에 하위 디렉터리 3개와 일반 파일 2개가 있습니다. d 의 링크 수는?",
      en: "On ext4, directory d contains 3 subdirectories and 2 regular files. What is the link count of d?",
    },
    choices: [
      { ko: "1", en: "1" },
      { ko: "5", en: "5" },
      { ko: "6", en: "6" },
      { ko: "7", en: "7" },
    ],
    answer: 1,
    explanation: {
      ko: "부모 디렉터리의 이름 d, 자기 안의 점 하나(.), 하위 디렉터리 셋 안의 점 둘(..)을 더해 1 + 1 + 3 = 5 입니다. 일반 파일은 d 를 가리키지 않아 세지 않습니다.",
      en: "Count d in the parent, dot (.) inside d, and double-dot (..) in each of the 3 subdirectories: 1 + 1 + 3 = 5. Regular files do not point to d.",
    },
  },
  {
    prompt: {
      ko: "ln a.txt b.txt 로 하드 링크를 만들었을 때 파일의 시각 변화로 옳은 것은?",
      en: "When you create a hard link with ln a.txt b.txt, how do the file's timestamps change?",
    },
    choices: [
      { ko: "mtime 과 ctime 이 모두 바뀐다.", en: "Both mtime and ctime change." },
      {
        ko: "mtime 만 바뀌고 ctime 은 그대로다.",
        en: "Only mtime changes while ctime stays unchanged.",
      },
      {
        ko: "링크 수가 바뀌어 ctime 은 변하고 내용은 그대로라 mtime 은 변하지 않는다.",
        en: "ctime changes because the link count changed, while mtime stays unchanged.",
      },
      { ko: "mtime 과 ctime 모두 변하지 않는다.", en: "Neither mtime nor ctime changes." },
    ],
    answer: 2,
    explanation: {
      ko: "하드 링크를 더하면 inode 의 링크 수가 늘어나므로 inode 속성 변경 시각인 ctime 만 바뀌고, 데이터 블록 내용은 손대지 않으므로 mtime 은 그대로입니다.",
      en: "Adding a hard link updates the inode's link count, which changes ctime, while file contents are untouched so mtime stays the same.",
    },
  },
  {
    prompt: {
      ko: "서로 다른 마운트 경로에 있는 파일 사이에 ln 으로 하드 링크를 걸면 어떤 오류가 나나요?",
      en: "What error occurs if you try to create a hard link across two different mounts?",
    },
    choices: [
      { ko: "ENOENT (파일 없음)", en: "ENOENT (No such file or directory)" },
      { ko: "EXDEV (Invalid cross-device link)", en: "EXDEV (Invalid cross-device link)" },
      { ko: "ELOOP (심볼릭 링크 순환)", en: "ELOOP (Too many levels of symbolic links)" },
      { ko: "ENOSPC (디스크 공간 부족)", en: "ENOSPC (No space left on device)" },
    ],
    answer: 1,
    explanation: {
      ko: "inode 번호는 그 파일 시스템과 마운트 안에서만 뜻을 가지므로 다른 마운트로 하드 링크를 걸 수 없고 EXDEV 오류가 납니다.",
      en: "Because inode numbers are meaningful only within their own mount and file system, link(2) fails across mounts with EXDEV.",
    },
  },
];
