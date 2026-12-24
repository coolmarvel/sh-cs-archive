// "rm 이 지우는 것: unlink 와 열린 채 지운 파일" 확인 퀴즈 (OS-020)
import type { QuizQuestion } from "@/lib/quiz";

export const UNLINK_AND_DELETED_OPEN_FILES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버가 쓰던 20 GiB 로그를 rm 으로 지웠는데 df 의 사용량이 그대로이고 du 로는 큰 파일이 보이지 않습니다. 무엇을 해야 할까요?",
      en: "You removed a 20 GiB log that a server was writing, yet df usage is unchanged and du finds no large file. What should you do?",
    },
    choices: [
      {
        ko: "lsof +L1 로 파일을 열고 있는 프로세스를 찾아 다시 열게 하거나 다시 띄운다.",
        en: "Find the process holding it open with lsof +L1, then make it reopen the file or restart.",
      },
      {
        ko: "rm -f 로 같은 이름을 한 번 더 지운다.",
        en: "Run rm -f on the same name once more.",
      },
      {
        ko: "df 집계가 늦게 반영되므로 몇 분 기다린다.",
        en: "Wait a few minutes because df updates with a delay.",
      },
      {
        ko: "같은 이름의 빈 파일을 만들어 덮어쓴다.",
        en: "Create an empty file with the same name to overwrite it.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "이름이 사라져도 열어 둔 프로세스가 있으면 inode 와 블록이 남습니다. du 는 이름표만 세고 df 는 전체 블록을 셉니다. 같은 이름으로 새 파일을 만들어도 다른 inode 라 소용이 없습니다.",
      en: "The inode and blocks stay while a process holds it open. du follows names while df counts allocated blocks. Creating a new file with the same name allocates a different inode.",
    },
  },
  {
    prompt: {
      ko: "리눅스 커널이 파일의 inode 와 데이터 블록을 실제로 회수하는 조건으로 옳은 것은?",
      en: "When does the Linux kernel actually free a file's inode and data blocks?",
    },
    choices: [
      { ko: "rm 명령을 실행하는 즉시", en: "Immediately when rm is invoked" },
      {
        ko: "디렉터리의 링크 수가 0 이 되는 순간(열린 서술자 무관)",
        en: "The moment the link count reaches 0, regardless of open fds",
      },
      {
        ko: "링크 수가 0 이고 그 파일을 연 서술자와 mmap 매핑이 모두 0 이 될 때",
        en: "When the link count is 0 and all open fds and mmap mappings are 0",
      },
      { ko: "다음 재부팅이나 fsck 가 실행될 때", en: "On the next reboot or fsck run" },
    ],
    answer: 2,
    explanation: {
      ko: "unlink(2) 규칙에 따라 디렉터리 링크 수와 커널의 열린 참조 수(열린 fd 및 mmap 매핑)가 모두 0 이 될 때 비로소 inode 와 블록을 반환합니다.",
      en: "Under unlink(2), the inode and its blocks are freed only when both the link count and every open reference (open fds and mmap mappings) reach 0.",
    },
  },
  {
    prompt: {
      ko: "열린 채 지워진 파일의 /proc/4242/fd/7 항목으로 실수 복구나 공간 회수가 가능한 까닭은?",
      en: "Why can you rescue or truncate an unlinked open file through /proc/4242/fd/7?",
    },
    choices: [
      {
        ko: "커널이 지운 파일을 /proc 폴더 안에 임시 복사해 두기 때문이다.",
        en: "Because the kernel copies deleted files into /proc temporarily.",
      },
      {
        ko: "/proc/PID/fd 의 항목은 경로를 다시 찾지 않고 열린 파일에 바로 닿는 특별한 링크이기 때문이다.",
        en: "Because /proc/PID/fd entries are special links that lead straight to the open file without path lookup.",
      },
      {
        ko: "(deleted) 라는 새 이름으로 파일이 디렉터리에 남아 있기 때문이다.",
        en: "Because the file stays in the directory under a new name ending with (deleted).",
      },
      {
        ko: "root 권한만 있으면 삭제된 디스크 섹터를 복원해 주기 때문이다.",
        en: "Because root automatically recovers erased disk sectors.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "/proc/PID/fd 의 심볼릭 링크는 일반 심볼릭 링크와 달리 적힌 경로를 다시 찾지 않고 커널의 열린 파일 객체에 직접 연결됩니다.",
      en: "Unlike ordinary symlinks, /proc/PID/fd entries connect directly to the kernel's open file without looking up the path string.",
    },
  },
  {
    prompt: {
      ko: "윈도우 NTFS 에서 다른 프로세스가 FILE_SHARE_DELETE 없이 열어 둔 파일에 DeleteFile 을 호출하면 어떻게 되나요?",
      en: "On Windows NTFS, what happens if you call DeleteFile on a file that another process opened without FILE_SHARE_DELETE?",
    },
    choices: [
      {
        ko: "리눅스처럼 이름만 먼저 사라지고 닫힐 때 비워진다.",
        en: "Just like Linux, the name disappears immediately and space frees on close.",
      },
      {
        ko: "공유 위반으로 DeleteFile 호출 자체가 실패하고 이름이 남는다.",
        en: "DeleteFile itself fails with a sharing violation and the name remains.",
      },
      {
        ko: "열고 있던 프로세스가 강제 종료된 뒤 파일이 지워진다.",
        en: "The process holding the file is killed and the file is deleted.",
      },
      { ko: "파일이 휴지통으로 옮겨진다.", en: "The file is moved to the Recycle Bin." },
    ],
    answer: 1,
    explanation: {
      ko: "윈도우에서는 FILE_SHARE_DELETE 가 허용되지 않은 열린 파일의 삭제 요청이 거절됩니다. 누가 열고 있든 이름을 지우는 리눅스의 unlink 와 가장 큰 차이입니다.",
      en: "Windows rejects deletion of an open file unless opened with FILE_SHARE_DELETE, unlike Linux unlink which always removes the name.",
    },
  },
];
