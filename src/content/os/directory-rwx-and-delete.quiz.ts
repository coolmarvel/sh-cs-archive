// "디렉터리의 r, w, x 와 파일 삭제 권한" 확인 퀴즈 (OS-004)
import type { QuizQuestion } from "@/lib/quiz";

export const DIRECTORY_RWX_AND_DELETE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "소유자 sh 가 만든 디렉터리 xdir 의 모드가 0100(d--x------)이고 그 안에 644 파일 f 가 있습니다. sh 가 실행할 수 있는 명령은?",
      en: "Directory xdir owned by sh has mode 0100 (d--x------) and contains a 644 file f. Which command succeeds for sh?",
    },
    choices: [
      { ko: "ls xdir 로 파일 목록을 본다.", en: "ls xdir to list files." },
      {
        ko: "cat xdir/f 로 이름을 아는 파일 f 의 내용을 읽는다.",
        en: "cat xdir/f to read file f by its known name.",
      },
      { ko: "touch xdir/new 로 새 파일을 만든다.", en: "touch xdir/new to create a new file." },
      { ko: "rm xdir/f 로 파일 f 를 지운다.", en: "rm xdir/f to delete file f." },
    ],
    answer: 1,
    explanation: {
      ko: "디렉터리에 x 만 있으면 이름 목록(r)은 못 읽지만, 이름을 알고 있는 안쪽 파일로 지나가서(x) 파일의 r 권한으로 읽을 수 있습니다.",
      en: "With x only on a directory, listing names (r) is denied, but traversing (x) to a file whose name you know succeeds if the file allows reading.",
    },
  },
  {
    prompt: {
      ko: "모드가 0400(dr--------)인 디렉터리 rdir 에 ls -l rdir 을 실행했더니 -????????? ? ? ? ? ? f 처럼 물음표가 떴습니다. 이유는?",
      en: "Running ls -l rdir on a 0400 (dr--------) directory shows -????????? ? ? ? ? ? f. Why?",
    },
    choices: [
      {
        ko: "파일 시스템이 손상되어 inode 를 잃었기 때문이다.",
        en: "The filesystem is corrupted and lost the inode.",
      },
      {
        ko: "r 로 이름 f 는 읽었지만 x 가 없어 f 의 inode 정보(stat)를 조회하지 못했기 때문이다.",
        en: "r allowed reading the name f, but missing x blocked stat from inspecting f's inode metadata.",
      },
      { ko: "파일 f 의 권한이 0000 이기 때문이다.", en: "File f has mode 0000." },
      { ko: "rdir 에 쓰기(w) 권한이 없기 때문이다.", en: "rdir lacks write (w) permission." },
    ],
    answer: 1,
    explanation: {
      ko: "디렉터리 표에서 이름만 읽는 데는 r 이 쓰이고, 안쪽 파일의 크기나 권한을 stat 으로 가져오려면 디렉터리의 x(검색) 권한이 필요합니다.",
      en: "Reading entry names only needs directory r, whereas calling stat on each entry to read size and mode requires directory x.",
    },
  },
  {
    prompt: {
      ko: "rodir(0555) 안에 f(0666) 가 있고, okdir(0700) 안에 g(0000) 가 있습니다. 소유자 sh 가 일반 사용자 권한으로 실행했을 때 성공하는 짝은?",
      en: "rodir (0555) holds f (0666), and okdir (0700) holds g (0000). Which pair of commands succeeds for unprivileged owner sh?",
    },
    choices: [
      { ko: "rm -f rodir/f 와 cat okdir/g", en: "rm -f rodir/f and cat okdir/g" },
      { ko: "echo hi >> rodir/f 와 rm -f okdir/g", en: "echo hi >> rodir/f and rm -f okdir/g" },
      { ko: "echo hi >> rodir/f 와 rm -f rodir/f", en: "echo hi >> rodir/f and rm -f rodir/f" },
      { ko: "cat okdir/g 와 rm -f okdir/g", en: "cat okdir/g and rm -f okdir/g" },
    ],
    answer: 1,
    explanation: {
      ko: "내용 덧붙이기는 파일의 w(f 0666)를 보고, 파일 삭제(unlink)는 부모 디렉터리의 w+x(okdir 0700)를 봅니다.",
      en: "Appending data checks the file's w bit (f is 0666), whereas deleting (unlink) checks the parent directory's w+x bits (okdir is 0700).",
    },
  },
  {
    prompt: {
      ko: "디렉터리 wdir 의 모드를 0600(drw-------)으로 설정했을 때 touch wdir/new 와 rm wdir/f 가 모두 실패하는 이유는?",
      en: "Why do both touch wdir/new and rm wdir/f fail on a 0600 (drw-------) directory?",
    },
    choices: [
      {
        ko: "그룹과 그 밖에도 w 가 켜져 있어야 하기 때문이다.",
        en: "Group and others must also have w enabled.",
      },
      {
        ko: "디렉터리 안의 항목을 추가하거나 지우려면 w 뿐 아니라 진입 권한인 x 도 함께 필요하기 때문이다.",
        en: "Adding or removing entries in a directory requires traversal permission (x) together with w.",
      },
      {
        ko: "디렉터리에는 r 이 있으면 w 가 무시되기 때문이다.",
        en: "Having r on a directory disables w.",
      },
      { ko: "touch 와 rm 은 root 만 쓸 수 있기 때문이다.", en: "Only root can run touch and rm." },
    ],
    answer: 1,
    explanation: {
      ko: "디렉터리에서 w 는 x 없이는 항목을 찾고 바꿀 수 없습니다. 생성, 삭제, 이름 변경에는 디렉터리 w 와 x 가 모두 켜져 있어야 합니다.",
      en: "Directory write permission cannot act without search (x); creating, deleting, or renaming entries always requires both w and x.",
    },
  },
];
