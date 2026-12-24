// "심볼릭 링크: 경로 파일, 매달린 링크, 끝 슬래시 함정" 확인 퀴즈 (OS-020)
import type { QuizQuestion } from "@/lib/quiz";

export const SYMBOLIC_LINKS_AND_TRAPS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "/srv 에서 ln -s app/conf/app.conf app/current.conf 를 치고, 그 자리에서 cat app/current.conf 를 실행했습니다. 커널은 어느 경로를 찾나요?",
      en: "In /srv you ran ln -s app/conf/app.conf app/current.conf, then cat app/current.conf in the same directory. Which path does the kernel look for?",
    },
    choices: [
      { ko: "/srv/app/conf/app.conf", en: "/srv/app/conf/app.conf" },
      { ko: "/app/conf/app.conf", en: "/app/conf/app.conf" },
      {
        ko: "cat 을 실행한 현재 디렉터리에 따라 매번 달라진다.",
        en: "It varies depending on where cat is run.",
      },
      { ko: "/srv/app/app/conf/app.conf", en: "/srv/app/app/conf/app.conf" },
    ],
    answer: 3,
    explanation: {
      ko: "심볼릭 링크에 적힌 상대 경로는 링크가 놓인 디렉터리 /srv/app 에서 셉니다. conf/app.conf 로 적거나 ln -sr 옵션을 써야 합니다.",
      en: "A relative target in a symlink is resolved from the directory holding the link (/srv/app). Write conf/app.conf or use ln -sr.",
    },
  },
  {
    prompt: {
      ko: "디렉터리 심볼릭 링크 dl -> real 이 있고 real 안에 파일 f 가 있습니다. GNU coreutils 에서 rm -rf dl/ 를 실행하면 어떻게 되나요?",
      en: "Given directory symlink dl -> real with file f inside real, what happens when you run rm -rf dl/ with GNU coreutils?",
    },
    choices: [
      {
        ko: "링크 dl 만 지워지고 real/f 는 안전하게 남는다.",
        en: "Only link dl is removed and real/f stays safe.",
      },
      {
        ko: "real/f 가 지워지고 링크 dl 은 남으며 오류 메시지 없이 종료 코드 0 으로 끝난다.",
        en: "real/f is deleted, link dl remains, and it exits 0 with no error message.",
      },
      {
        ko: "Is a directory 오류가 나며 아무것도 지워지지 않는다.",
        en: "It fails with Is a directory and deletes nothing.",
      },
      {
        ko: "링크 dl 과 real 디렉터리 자체가 함께 지워진다.",
        en: "Both link dl and directory real itself are deleted.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "끝 슬래시 / 가 붙으면 링크를 따라가 real 안의 파일을 먼저 지운 뒤 dl 자체 제거 실패를 -f 가 숨겨 오류 없이 끝납니다. 링크 삭제는 슬래시 없이 rm dl 로 합니다.",
      en: "The trailing slash follows dl into real and removes real/f, while -f suppresses the error on removing dl/. Always delete symlinks without a trailing slash (rm dl).",
    },
  },
  {
    prompt: {
      ko: "원본 notes.txt 를 지워 매달린 링크가 된 slink -> notes.txt 에 echo v2 > slink 를 실행하면 어떤 일이 생기나요?",
      en: "After notes.txt is deleted leaving slink -> notes.txt dangling, what happens when you run echo v2 > slink?",
    },
    choices: [
      {
        ko: "slink 자체가 일반 파일로 덮어씌워진다.",
        en: "slink itself is overwritten as a regular file.",
      },
      {
        ko: "적힌 이름인 notes.txt 로 새 파일이 만들어지고 링크가 다시 이어진다.",
        en: "A new file named notes.txt is created and the link reconnects to it.",
      },
      { ko: "무조건 ENOENT 오류로 실패한다.", en: "It always fails with ENOENT." },
      {
        ko: "지워졌던 옛 inode 가 되살아난다.",
        en: "The previously deleted inode is resurrected.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "리다이렉션 > 는 O_CREAT 로 파일을 여므로 매달린 링크 끝의 경로 이름 notes.txt 로 새 일반 파일을 생성합니다.",
      en: "Redirection > opens with O_CREAT, so it creates a new regular file at the target name notes.txt stored in the dangling link.",
    },
  },
  {
    prompt: {
      ko: "리눅스 경로 해석에서 심볼릭 링크를 계속 따라가다 ELOOP 오류가 발생하는 한도는 몇 회 초과인가요?",
      en: "In Linux path resolution, exceeding how many symbolic link traversals triggers ELOOP?",
    },
    choices: [
      { ko: "8회 초과 (9번째)", en: "More than 8 (on the 9th)" },
      { ko: "16회 초과 (17번째)", en: "More than 16 (on the 17th)" },
      { ko: "40회 초과 (41번째)", en: "More than 40 (on the 41st)" },
      {
        ko: "제한이 없고 메모리가 찰 때까지 따라간다.",
        en: "No limit; it follows until memory runs out.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "리눅스 커널은 경로 하나를 해석할 때 심볼릭 링크를 최대 40번까지 따라가고 41번째에서 ELOOP(Too many levels of symbolic links) 오류를 냅니다.",
      en: "Linux follows at most 40 symbolic links in one path lookup and returns ELOOP (Too many levels of symbolic links) on the 41st.",
    },
  },
];
