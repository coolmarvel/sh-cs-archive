// "ls -l 읽기와 9개 권한 비트" 확인 퀴즈 (OS-004)
import type { QuizQuestion } from "@/lib/quiz";

export const LS_AND_MODE_BITS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "ls -l 출력이 drwxr-x--- 2 sh dev 4096 proj 일 때, 그룹 dev 에 속한 다른 사용자가 proj 에 가진 권한은?",
      en: "Given ls -l output drwxr-x--- 2 sh dev 4096 proj, what permissions does another member of group dev have on proj?",
    },
    choices: [
      { ko: "읽기, 쓰기, 실행 (rwx)", en: "Read, write, and execute (rwx)" },
      { ko: "읽기와 실행 (r-x)", en: "Read and execute (r-x)" },
      { ko: "권한 없음 (---)", en: "No permissions (---)" },
      { ko: "쓰기와 실행 (-wx)", en: "Write and execute (-wx)" },
    ],
    answer: 1,
    explanation: {
      ko: "1번째 d 는 디렉터리이고, 2~4번째 rwx 가 소유자, 5~7번째 r-x 가 그룹(dev), 8~10번째 --- 가 그 밖의 권한입니다.",
      en: "Character 1 (d) is the file type, characters 2-4 (rwx) are owner, characters 5-7 (r-x) are group (dev), and characters 8-10 (---) are others.",
    },
  },
  {
    prompt: {
      ko: "root(UID 0, CAP_DAC_OVERRIDE) 계정이 일반 파일에 접근할 때 거부(EACCES)가 날 수 있는 경우는?",
      en: "When can root (UID 0, CAP_DAC_OVERRIDE) still receive EACCES on a regular file?",
    },
    choices: [
      { ko: "모드가 0000 인 파일을 읽을 때", en: "When reading a mode 0000 file" },
      { ko: "모드가 0444 인 파일에 내용을 쓸 때", en: "When writing to a mode 0444 file" },
      {
        ko: "소유자, 그룹, 그 밖 어디에도 x 비트가 없는 0644 파일을 직접 실행할 때",
        en: "When directly executing a mode 0644 file with zero x bits set",
      },
      {
        ko: "파일 소유자가 root 가 아닌 일반 사용자일 때",
        en: "Whenever the file owner is not root",
      },
    ],
    answer: 2,
    explanation: {
      ko: "root 는 읽기/쓰기 DAC 검사는 건너뛰지만, 일반 파일 실행은 소유자, 그룹, 그 밖의 x 비트 중 하나라도 켜져 있어야 허용됩니다.",
      en: "root bypasses read and write DAC checks, but executing a regular file still requires at least one of the three execute bits to be set.",
    },
  },
  {
    prompt: {
      ko: "target 파일이 600(-rw-------)이고 slink 가 target 을 가리키는 심볼릭 링크일 때, chmod 644 slink 를 실행하면 어떻게 되나요?",
      en: "target has mode 600 (-rw-------) and slink is a symbolic link to target. What happens when you run chmod 644 slink?",
    },
    choices: [
      {
        ko: "slink 가 lrw-r--r-- 로 바뀌고 target 은 600 그대로 남는다.",
        en: "slink changes to lrw-r--r-- and target stays 600.",
      },
      {
        ko: "slink 는 lrwxrwxrwx 그대로 남고, 대상 파일 target 이 644(-rw-r--r--)로 바뀐다.",
        en: "slink remains lrwxrwxrwx while target changes to 644 (-rw-r--r--).",
      },
      {
        ko: "심볼릭 링크에는 chmod 를 쓸 수 없어 무조건 오류가 난다.",
        en: "chmod always fails on symbolic links.",
      },
      {
        ko: "slink 와 target 모두 777 로 바뀐다.",
        en: "Both slink and target change to 777.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "리눅스에서 심볼릭 링크 자체의 권한은 사용되지 않고 늘 lrwxrwxrwx 로 보입니다. chmod 는 링크를 따라가 대상 파일의 권한을 바꿉니다.",
      en: "Linux ignores symlink permissions (always lrwxrwxrwx); chmod follows the link and updates the target file's mode.",
    },
  },
  {
    prompt: {
      ko: "ls -l 에서 -rw-r--r--+ 처럼 권한 10글자 맨 뒤에 + 기호가 붙어 있을 때의 뜻은?",
      en: "What does a trailing + sign after the 10 mode characters (such as -rw-r--r--+) mean in GNU ls -l?",
    },
    choices: [
      { ko: "파일 크기가 1GB 를 넘었다는 표시다.", en: "The file is larger than 1 GB." },
      { ko: "하드 링크가 2개 이상이라는 표시다.", en: "The file has two or more hard links." },
      {
        ko: "기본 9비트 외에 확장 ACL(접근 제어 목록)이 설정되어 있다는 표시다.",
        en: "An extended Access Control List (ACL) is set in addition to the 9 basic bits.",
      },
      {
        ko: "파일이 현재 다른 프로세스에 열려 있다는 표시다.",
        en: "Another process currently has the file open.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "GNU ls 는 기본 소유자/그룹/그 밖 9비트 외에 확장 ACL 이 걸려 있으면 11번째 자리에 + 를 표시해 추가 규칙이 있음을 알립니다.",
      en: "GNU ls prints a trailing + in the 11th column when extended ACL entries exist beyond the standard 9 mode bits.",
    },
  },
];
