// 나무 하나: 왜 리눅스에는 C: 드라이브가 없나 레슨의 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const SINGLE_ROOT_TREE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "리눅스에서 새 USB 저장 장치를 연결해 쓸 때 파일 경로는 어떻게 나타나나?",
      en: "When you attach and use a new USB storage device on Linux, how do its file paths appear?",
    },
    choices: [
      {
        ko: "D: 나 E: 같은 새 드라이브 문자가 뿌리로 추가된다",
        en: "A new root drive letter such as D: or E: is added",
      },
      {
        ko: "/ 아래의 한 디렉터리(예: /mnt/usb)에 붙어 같은 나무의 가지가 된다",
        en: "It attaches to a directory under / (such as /mnt/usb) as a branch of the same tree",
      },
      {
        ko: "루트 / 가 USB 로 교체되고 기존 디스크는 // 로 바뀐다",
        en: "The root / switches to the USB stick and the old disk becomes //",
      },
      {
        ko: "USB 전용 시스템 호출로만 읽을 수 있고 경로가 없다",
        en: "It has no path and can only be read with a USB-specific syscall",
      },
    ],
    answer: 1,
    explanation: {
      ko: "리눅스는 단일 루트 나무(/)를 쓰므로 새 장치도 드라이브 문자를 만들지 않고 기존 나무의 마운트 지점에 붙인다.",
      en: "Linux uses a single root tree (/), so a new device attaches to a mount point inside the existing tree instead of creating a drive letter.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 /etc/hostname, /proc/self/status, /run/app.pid 가 각각 어느 저장소에 있는지 결정하는 것은?",
      en: "On Linux, what decides which backing store holds /etc/hostname, /proc/self/status, and /run/app.pid?",
    },
    choices: [
      {
        ko: "커널의 마운트 표에서 가장 길게 일치하는 마운트 지점",
        en: "The longest matching mount point in the kernel mount table",
      },
      { ko: "파일 이름 끝의 확장자", en: "The filename extension" },
      { ko: "경로 맨 앞의 드라이브 문자", en: "A drive letter at the start of the path" },
      {
        ko: "프로세스가 open 을 부를 때 넘기는 디스크 번호 인자",
        en: "A disk number argument passed to open()",
      },
    ],
    answer: 0,
    explanation: {
      ko: "리눅스 경로에는 드라이브 문자가 없다. 커널 VFS 가 마운트 표에서 가장 길게 일치하는 마운트 지점을 찾아 ext4, proc, tmpfs 드라이버로 분기한다.",
      en: "Linux paths carry no drive letter. Kernel VFS looks up the longest matching mount point in the mount table and dispatches to ext4, proc, or tmpfs.",
    },
  },
  {
    prompt: {
      ko: "응용 프로그램이 디스크 파일(/etc/hostname)과 커널 가상 파일(/proc/self/status)을 읽을 때 커널 호출 방식은 어떻게 다른가?",
      en: "How does a user program's syscall interface differ when reading a disk file (/etc/hostname) vs a kernel virtual file (/proc/self/status)?",
    },
    choices: [
      {
        ko: "/proc 은 전용 시스템 호출 proc_read 를 써야 한다",
        en: "/proc requires a dedicated proc_read syscall",
      },
      {
        ko: "디스크 파일은 open 을 쓰지만 메모리 파일은 mmap 만 허용한다",
        en: "Disk files use open while virtual files only allow mmap",
      },
      {
        ko: "둘 다 똑같이 open 과 read 를 쓰고, VFS 아래의 파일 시스템 드라이버만 다르다",
        en: "Both use the same open and read syscalls; only the filesystem driver beneath VFS differs",
      },
      {
        ko: "/proc 은 셸 명령으로만 읽을 수 있고 프로그램은 열 수 없다",
        en: "/proc can only be read by shell commands, not by programs",
      },
    ],
    answer: 2,
    explanation: {
      ko: "VFS 가 공통 파일 인터페이스를 제공하므로 사용자 코드는 저장소 종류에 관계없이 open, read, close 로 동일하게 접근한다.",
      en: "VFS exposes one common file interface, so user programs use the same open, read, and close calls regardless of the backing store.",
    },
  },
  {
    prompt: {
      ko: "findmnt 출력에서 TARGET 이 /run, FSTYPE 이 tmpfs 로 나왔다면 /run 아래 파일의 실체는?",
      en: "If findmnt shows TARGET /run with FSTYPE tmpfs, where do files under /run actually live?",
    },
    choices: [
      { ko: "항상 첫 번째 SATA 디스크 파티션", en: "Always on the first SATA disk partition" },
      { ko: "USB 이동식 저장 장치", en: "On a removable USB drive" },
      { ko: "읽기 전용 커널 바이너리 이미지", en: "Inside a read-only kernel binary image" },
      {
        ko: "디스크가 아니라 휘발성 메모리(RAM) 위의 파일 시스템",
        en: "In a volatile RAM-backed filesystem rather than on a persistent disk",
      },
    ],
    answer: 3,
    explanation: {
      ko: "tmpfs 는 메모리(필요시 스왑) 위에 파일을 저장하는 파일 시스템이다. 같은 / 나무에 보이지만 디스크 파티션에 영구 저장되는 ext4 와 다르다.",
      en: "tmpfs stores files in volatile RAM (and swap if needed). It appears in the same / tree, unlike persistent ext4 partitions on disk.",
    },
  },
];
