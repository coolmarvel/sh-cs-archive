// 경로 해석: 커널이 이름을 한 조각씩 따라가는 법 레슨의 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const LINUX_PATH_RESOLUTION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "현재 작업 디렉터리가 /home/sh 일 때 ../../etc/hostname 을 찾는다. etc 라는 이름은 어느 디렉터리 안에서 찾나?",
      en: "With working directory /home/sh, you resolve ../../etc/hostname. Inside which directory is the name etc looked up?",
    },
    choices: [
      { ko: "/home/sh", en: "/home/sh" },
      { ko: "/home", en: "/home" },
      { ko: "/", en: "/" },
      { ko: "/etc", en: "/etc" },
    ],
    answer: 2,
    explanation: {
      ko: "상대 경로라 /home/sh 에서 시작하고 첫 .. 로 /home, 둘째 .. 로 / 에 올라간다. 그다음 etc 를 / 안에서 찾는다.",
      en: "A relative path starts at /home/sh; the first .. climbs to /home and the second to /. Then etc is looked up inside /.",
    },
  },
  {
    prompt: {
      ko: "/etc/hostname 은 일반 파일이다. /etc/hostname/x 를 열려고 하면 어떤 오류가 나나?",
      en: "/etc/hostname is a regular file. Which error is returned when opening /etc/hostname/x?",
    },
    choices: [
      { ko: "ENOENT (No such file or directory)", en: "ENOENT (No such file or directory)" },
      { ko: "ENOTDIR (Not a directory)", en: "ENOTDIR (Not a directory)" },
      { ko: "EACCES (Permission denied)", en: "EACCES (Permission denied)" },
      {
        ko: "ELOOP (Too many levels of symbolic links)",
        en: "ELOOP (Too many levels of symbolic links)",
      },
    ],
    answer: 1,
    explanation: {
      ko: "경로 해석은 마지막 조각이 아닌 모든 이름이 디렉터리여야 한다. hostname 은 일반 파일인데 뒤에 x 가 더 있으므로 ENOTDIR 이다.",
      en: "Path resolution requires every non-final component to be a directory. Because hostname is a regular file followed by x, it returns ENOTDIR.",
    },
  },
  {
    prompt: {
      ko: "/a/link 가 디렉터리 /x/y/z 를 가리키는 심볼릭 링크일 때, 커널이 /a/link/.. 을 실제로 해석한 결과는?",
      en: "When /a/link is a symbolic link pointing to directory /x/y/z, what does the Linux kernel actually resolve /a/link/.. to?",
    },
    choices: [
      { ko: "/x/y", en: "/x/y" },
      { ko: "/a", en: "/a" },
      { ko: "/x/y/z", en: "/x/y/z" },
      { ko: "항상 ENOENT 오류", en: "Always ENOENT" },
    ],
    answer: 0,
    explanation: {
      ko: "문자열만 정리하면 link/.. 을 지워 /a 가 되지만, 커널은 먼저 link 를 /x/y/z 로 따라간 뒤 그 부모 .. 로 올라가 /x/y 에 도착한다.",
      en: "Lexical text cleanup strips link/.. to /a, but the kernel follows link to /x/y/z first and then steps up to its parent /x/y.",
    },
  },
  {
    prompt: {
      ko: "경로 해석 중 디렉터리에 검색(x) 권한이 없을 때와 심볼릭 링크를 40번 넘게 따라갔을 때의 오류 짝은?",
      en: "Which pair of errors corresponds to missing directory search (x) permission and exceeding 40 symlink hops?",
    },
    choices: [
      { ko: "ENOENT 와 ENOTDIR", en: "ENOENT and ENOTDIR" },
      { ko: "ENOTDIR 과 EBUSY", en: "ENOTDIR and EBUSY" },
      { ko: "ELOOP 와 ENOENT", en: "ELOOP and ENOENT" },
      { ko: "EACCES 와 ELOOP", en: "EACCES and ELOOP" },
    ],
    answer: 3,
    explanation: {
      ko: "지나가는 디렉터리에 검색(x) 권한이 없으면 EACCES(13), 심볼릭 링크를 40번 넘게 따라가면 무한 순환 방지를 위해 ELOOP(40) 을 돌려준다.",
      en: "Missing search (x) permission on an intermediate directory yields EACCES (13), and exceeding 40 symlink expansions yields ELOOP (40).",
    },
  },
];
