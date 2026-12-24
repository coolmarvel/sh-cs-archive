// "특수 비트: setuid, setgid, sticky 와 해제 함정" 확인 퀴즈 (OS-004)
import type { QuizQuestion } from "@/lib/quiz";

export const SPECIAL_BITS_SUID_SGID_STICKY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "ls -l 에서 파일 권한이 -rwSr--r-- 처럼 대문자 S 로 표시될 때의 의미는?",
      en: "What does an uppercase S in -rwSr--r-- mean in ls -l?",
    },
    choices: [
      {
        ko: "setuid 와 소유자 실행(x) 비트가 모두 켜져 있다.",
        en: "Both setuid and owner execute (x) are enabled.",
      },
      {
        ko: "setuid 비트는 켜져 있지만 소유자 실행(x) 비트는 꺼져 있다.",
        en: "The setuid bit is enabled, but the owner execute (x) bit is off.",
      },
      {
        ko: "sticky 비트가 소유자 자리에 걸려 있다.",
        en: "The sticky bit is set in the owner slot.",
      },
      { ko: "파일이 심볼릭 링크로 깨져 있다.", en: "The file is a broken symbolic link." },
    ],
    answer: 1,
    explanation: {
      ko: "특수 비트가 켜졌을 때 그 자리의 x 비트가 함께 켜져 있으면 소문자 s/t, x 비트가 꺼져 있으면 대문자 S/T 로 표시됩니다.",
      en: "When a special bit is set, lowercase s/t means the underlying x bit is on, whereas uppercase S/T means x is off.",
    },
  },
  {
    prompt: {
      ko: "공유 팀 디렉터리 /srv/team(root:dev) 에 새 파일을 누가 만들어도 자동으로 그룹이 dev 로 맞춰지게 하려면 어떤 권한 설정이 알맞나요?",
      en: "You want every new file created inside shared team directory /srv/team (root:dev) to inherit group dev automatically. Which mode sets this?",
    },
    choices: [
      { ko: "chmod 1775 /srv/team (sticky)", en: "chmod 1775 /srv/team (sticky)" },
      { ko: "chmod 2775 /srv/team (setgid)", en: "chmod 2775 /srv/team (setgid)" },
      { ko: "chmod 4775 /srv/team (setuid)", en: "chmod 4775 /srv/team (setuid)" },
      { ko: "chmod 0777 /srv/team", en: "chmod 0777 /srv/team" },
    ],
    answer: 1,
    explanation: {
      ko: "디렉터리에 setgid(2000)를 켜면 그 안에 생성되는 새 파일이 만든 사람의 주 그룹 대신 디렉터리의 그룹(dev)을 상속받고, 하위 디렉터리도 setgid 를 물려받습니다.",
      en: "Setting setgid (2000) on a directory makes new files inherit the directory's group (dev) instead of the creator's primary group, and subdirectories inherit setgid.",
    },
  },
  {
    prompt: {
      ko: "/tmp(1777, drwxrwxrwt) 안에 sh 가 소유한 666 파일 /tmp/a 가 있습니다. 일반 사용자 kim 이 rm /tmp/a 를 실행하면 어떻게 되나요?",
      en: "/tmp (1777, drwxrwxrwt) contains a 666 file /tmp/a owned by sh. What happens when unprivileged user kim runs rm /tmp/a?",
    },
    choices: [
      {
        ko: "/tmp 에 w+x 가 있고 파일도 666 이므로 삭제된다.",
        en: "It succeeds because /tmp has w+x and the file is 666.",
      },
      {
        ko: "sticky 비트 때문에 파일 소유자, 디렉터리 소유자, 특권 사용자가 아닌 kim 은 EPERM 으로 거부된다.",
        en: "The sticky bit blocks kim with EPERM because kim is neither the file owner, the directory owner, nor privileged.",
      },
      { ko: "파일 내용만 비워지고 이름은 남는다.", en: "Only the contents are truncated." },
      {
        ko: "파일 소유자가 kim 으로 바뀐 뒤 삭제된다.",
        en: "Ownership changes to kim and it is deleted.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "sticky(1000) 비트가 켜진 디렉터리에서는 모두에게 w+x 가 열려 있어도 파일 소유자, 디렉터리 소유자, CAP_FOWNER 특권 사용자만 항목을 삭제하거나 이름을 바꿀 수 있습니다.",
      en: "In a sticky (1000) directory, even with world w+x, only the file owner, directory owner, or a CAP_FOWNER process can unlink or rename an entry.",
    },
  },
  {
    prompt: {
      ko: "GNU chmod 환경에서 모드 2755(drwxr-sr-x)인 디렉터리 sgdir 의 setgid 를 끄고 0755(drwxr-xr-x)로 되돌리려는 명령 중 실제로 setgid 가 해제되는 것은?",
      en: "With GNU chmod on a 2755 (drwxr-sr-x) directory sgdir, which command actually clears setgid to 0755 (drwxr-xr-x)?",
    },
    choices: [
      { ko: "chmod 755 sgdir", en: "chmod 755 sgdir" },
      { ko: "chmod 0755 sgdir", en: "chmod 0755 sgdir" },
      { ko: "chmod 00755 sgdir 또는 chmod g-s sgdir", en: "chmod 00755 sgdir or chmod g-s sgdir" },
      { ko: "chmod 1755 sgdir", en: "chmod 1755 sgdir" },
    ],
    answer: 2,
    explanation: {
      ko: "GNU chmod 는 디렉터리에 3자리나 4자리 숫자 모드(755, 0755, 1755)를 줄 때 기존 setuid/setgid 를 보존합니다. 해제하려면 5자리 숫자 00755, 앞 등호 숫자 =755, 또는 기호 모드 g-s 를 써야 합니다.",
      en: "GNU chmod preserves directory setuid/setgid on 3- and 4-digit numeric modes (755, 0755, 1755). Clearing requires 5-digit 00755, leading-equals numeric =755, or symbolic g-s.",
    },
  },
];
