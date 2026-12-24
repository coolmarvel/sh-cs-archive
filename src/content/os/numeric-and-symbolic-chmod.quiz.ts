// "8진수 권한 계산과 기호 모드 chmod" 확인 퀴즈 (OS-004)
import type { QuizQuestion } from "@/lib/quiz";

export const NUMERIC_AND_SYMBOLIC_CHMOD_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "일반 파일에 chmod 754 app 을 실행했을 때 ls -l 맨 앞 10글자는 무엇인가요?",
      en: "After running chmod 754 app on a regular file, what are the first 10 characters in ls -l?",
    },
    choices: [
      { ko: "-rwxr-xr--", en: "-rwxr-xr--" },
      { ko: "-rwxrw-r--", en: "-rwxrw-r--" },
      { ko: "-rw-r-xr--", en: "-rw-r-xr--" },
      { ko: "-rwxr--r-x", en: "-rwxr--r-x" },
    ],
    answer: 0,
    explanation: {
      ko: "7 은 4+2+1(rwx), 5 는 4+0+1(r-x), 4 는 4+0+0(r--)입니다. 일반 파일 표시 - 를 붙이면 -rwxr-xr-- 가 됩니다.",
      en: "7 is 4+2+1 (rwx), 5 is 4+0+1 (r-x), and 4 is 4+0+0 (r--). With the regular-file prefix -, it is -rwxr-xr--.",
    },
  },
  {
    prompt: {
      ko: "현재 셸의 umask 가 0022 이고 파일 sm 의 권한이 444(-r--r--r--)입니다. 대상을 생략해 chmod +w sm 을 실행하면 결과 권한은?",
      en: "With umask 0022 and file sm at 444 (-r--r--r--), what is the resulting mode after running chmod +w sm (without u/g/o/a)?",
    },
    choices: [
      { ko: "666 (-rw-rw-rw-)", en: "666 (-rw-rw-rw-)" },
      { ko: "644 (-rw-r--r--)", en: "644 (-rw-r--r--)" },
      { ko: "664 (-rw-rw-r--)", en: "664 (-rw-rw-r--)" },
      { ko: "444 그대로 변하지 않는다.", en: "444 unchanged." },
    ],
    answer: 1,
    explanation: {
      ko: "누구(u/g/o/a)를 생략한 기호 모드는 umask 에 켜진 비트를 건드리지 않습니다. umask 022 가 그룹과 그 밖의 w 를 가리므로 소유자 w 만 켜져 644 가 됩니다.",
      en: "When who (u/g/o/a) is omitted, chmod respects umask. umask 022 masks group and others w, so only owner w is enabled (644).",
    },
  },
  {
    prompt: {
      ko: "디렉터리 트리 전체에 읽기 권한을 열고, 디렉터리에는 진입(x)을 켜되 일반 텍스트 파일에는 실행 비트를 새로 켜지 않으려 합니다. 알맞은 명령은?",
      en: "You want to recursively add read permission and grant x to directories without making plain text files executable. Which command is appropriate?",
    },
    choices: [
      { ko: "chmod -R 755 dir/", en: "chmod -R 755 dir/" },
      { ko: "chmod -R a+rx dir/", en: "chmod -R a+rx dir/" },
      { ko: "chmod -R a+rX dir/", en: "chmod -R a+rX dir/" },
      { ko: "chmod -R 644 dir/", en: "chmod -R 644 dir/" },
    ],
    answer: 2,
    explanation: {
      ko: "대문자 X 는 대상이 디렉터리이거나 이미 x 비트가 하나 이상 켜진 파일일 때만 실행 비트를 켭니다. 일반 텍스트 파일은 x 가 켜지지 않아 안전합니다.",
      en: "Uppercase X sets x only on directories or files that already have an x bit set, keeping plain text files non-executable.",
    },
  },
  {
    prompt: {
      ko: "파일 report.txt 는 alice 소유, 그룹 dev, 모드 660(-rw-rw----)입니다. dev 그룹에 속한 일반 사용자 sh 가 chmod 640 report.txt 를 실행하면 어떻게 되나요?",
      en: "report.txt is owned by alice, group dev, mode 660 (-rw-rw----). What happens when unprivileged user sh (in group dev) runs chmod 640 report.txt?",
    },
    choices: [
      {
        ko: "그룹에 w 가 있으므로 640 으로 바뀐다.",
        en: "It succeeds and changes to 640 because group has w.",
      },
      {
        ko: "파일 소유자가 아니므로 EPERM(Operation not permitted) 오류로 실패한다.",
        en: "It fails with EPERM (Operation not permitted) because sh is not the file owner.",
      },
      { ko: "그룹 권한만 바뀌고 소유자 권한은 남는다.", en: "Only the group bits change." },
      { ko: "소유자가 sh 로 함께 바뀐다.", en: "Ownership also transfers to sh." },
    ],
    answer: 1,
    explanation: {
      ko: "파일에 쓰기(w) 권한이 있더라도 chmod(2) 는 파일 소유자나 CAP_FOWNER 특권 프로세스만 호출할 수 있습니다. 소유자가 아니면 EPERM 이 납니다.",
      en: "Having write permission on a file does not allow chmod(2); only the file owner or a process with CAP_FOWNER can change mode bits, otherwise EPERM is returned.",
    },
  },
];
