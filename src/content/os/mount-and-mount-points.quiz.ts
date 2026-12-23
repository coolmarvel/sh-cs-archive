// 마운트: 파일 시스템을 붙이고 떼기 레슨의 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const MOUNT_AND_MOUNT_POINTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "old.txt 가 들어 있는 /mnt/usb 에 USB 를 mount 하면 old.txt 는 어떻게 되나?",
      en: "What happens to old.txt when a USB stick is mounted on /mnt/usb, which already holds old.txt?",
    },
    choices: [
      { ko: "지워진다", en: "It is deleted" },
      {
        ko: "지워지지 않고 가려진다. umount 하면 다시 보인다",
        en: "It is not deleted but hidden; it reappears after umount",
      },
      { ko: "USB 안으로 복사된다", en: "It is copied onto the USB stick" },
      { ko: "USB 의 파일과 섞여 함께 보인다", en: "It appears mixed with the USB stick's files" },
    ],
    answer: 1,
    explanation: {
      ko: "마운트 지점의 원래 내용은 삭제되지 않고 마운트 동안 가려질 뿐이다. 그 경로가 붙은 파일 시스템의 뿌리를 가리키다가 umount 하면 다시 드러난다.",
      en: "Pre-existing files in a mount point remain intact on disk; they are hidden while the mount points elsewhere and reappear once unmounted.",
    },
  },
  {
    prompt: {
      ko: "지금 이 순간 커널에 실제로 마운트되어 있는 파일 시스템 목록을 확인하는 올바른 방법은?",
      en: "Which correctly shows the filesystems actually mounted in the kernel right now?",
    },
    choices: [
      { ko: "/proc/mounts 읽기 또는 findmnt 실행", en: "Reading /proc/mounts or running findmnt" },
      {
        ko: "/etc/fstab 만 확인하면 항상 현재 상태와 같다",
        en: "Checking /etc/fstab alone always matches live state",
      },
      { ko: "/etc/hostname 읽기", en: "Reading /etc/hostname" },
      { ko: "/boot 디렉터리 목록 확인", en: "Listing /boot" },
    ],
    answer: 0,
    explanation: {
      ko: "/etc/fstab 은 부팅 시 자동 마운트 설정 파일일 뿐이다. 수동 mount 나 noauto, umount 가 반영된 실시간 상태는 /proc/mounts 와 findmnt 에서 본다.",
      en: "/etc/fstab only stores static boot configuration. Live mounts reflecting manual mount, noauto, and umount come from /proc/mounts or findmnt.",
    },
  },
  {
    prompt: {
      ko: "셸에서 cd /mnt/usb 로 들어간 상태에서 umount /mnt/usb 를 실행하면 어떻게 되나?",
      en: "What happens if your shell is inside /mnt/usb (after cd /mnt/usb) and you run umount /mnt/usb?",
    },
    choices: [
      {
        ko: "셸이 자동으로 종료되고 마운트가 해제된다",
        en: "The shell exits automatically and umount succeeds",
      },
      {
        ko: "마운트가 풀리며 /mnt/usb 안 파일이 모두 삭제된다",
        en: "It unmounts and deletes all files inside /mnt/usb",
      },
      {
        ko: "셸의 현재 작업 디렉터리가 마운트를 사용 중이므로 EBUSY 오류로 실패한다",
        en: "It fails with EBUSY because the shell's working directory keeps the mount busy",
      },
      {
        ko: "아무 오류 없이 USB 가 읽기 전용으로만 바뀐다",
        en: "It silently switches the USB stick to read-only",
      },
    ],
    answer: 2,
    explanation: {
      ko: "프로세스의 현재 작업 디렉터리나 열린 파일이 마운트 아래에 남아 있으면 커널이 EBUSY 로 umount 를 거절한다. cd / 로 빠져나온 뒤 떼야 한다.",
      en: "Any process holding a working directory or open file under the mount causes the kernel to reject umount with EBUSY until you leave (e.g. cd /).",
    },
  },
  {
    prompt: {
      ko: "FHS 3.0 기준으로 /etc/fstab 에 noauto 옵션이 붙은 항목과 /mnt, /media 구분으로 옳은 것은?",
      en: "Which statement is accurate regarding noauto in /etc/fstab and FHS 3.0 /mnt vs /media?",
    },
    choices: [
      {
        ko: "noauto 항목은 부팅 때 가장 먼저 자동으로 마운트된다",
        en: "noauto entries are mounted first at boot automatically",
      },
      {
        ko: "/mnt 는 설치 프로그램이 상시 사용하도록 예약된 자리다",
        en: "/mnt is reserved for installation programs to use",
      },
      {
        ko: "/media 는 커널 가상 파일 시스템 /proc 의 별칭이다",
        en: "/media is an alias for /proc",
      },
      {
        ko: "noauto 는 부팅 자동 마운트에서 제외되고, /mnt 는 관리자 임시 마운트, /media 는 이동식 매체 자리다",
        en: "noauto skips automatic mount at boot, /mnt is for temporary admin mounts, and /media is for removable media",
      },
    ],
    answer: 3,
    explanation: {
      ko: "noauto 가 붙은 줄은 mount -a(부팅 자동 마운트)에서 건너뛴다. FHS 3.0 에서 /mnt 는 관리자의 임시 마운트 자리(설치 프로그램 사용 금지)이고 /media 는 USB, CD 같은 이동식 매체 자리다.",
      en: "Rows marked noauto are skipped during boot-time auto-mounting. Per FHS 3.0, /mnt is for temporary admin mounts (not installers) and /media is for removable media.",
    },
  },
];
