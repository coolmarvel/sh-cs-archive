// 페이징과 주소 변환 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PAGING_ADDRESS_TRANSLATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "4 KiB 페이지를 쓰는 x86-64 리눅스에서 가상 주소 0x7f3a12345678 의 페이지 안 위치와 가상 페이지 번호는?",
      en: "On x86-64 Linux with 4 KiB pages, what are the offset and the virtual page number of virtual address 0x7f3a12345678?",
    },
    choices: [
      { ko: "위치 0x78, 페이지 번호 0x7f3a123456", en: "Offset 0x78, page number 0x7f3a123456" },
      { ko: "위치 0x5678, 페이지 번호 0x7f3a1234", en: "Offset 0x5678, page number 0x7f3a1234" },
      { ko: "위치 0x678, 페이지 번호 0x7f3a12345", en: "Offset 0x678, page number 0x7f3a12345" },
      { ko: "위치 0x345678, 페이지 번호 0x7f3a12", en: "Offset 0x345678, page number 0x7f3a12" },
    ],
    answer: 2,
    explanation: {
      ko: "4096 은 2 의 12제곱이라 아래 12비트, 16진 세 자리 0x678 이 페이지 안 위치다. 위치는 번역하지 않고 물리 주소 끝에 그대로 붙는다. 나머지 0x7f3a12345 가 가상 페이지 번호이고, 4단계 표에서는 이것이 다시 9비트 번호 넷으로 나뉜다.",
      en: "4096 is 2 to the 12th, so the low 12 bits, the three hex digits 0x678, are the offset. The offset is not translated; it is appended unchanged to the physical address. The rest, 0x7f3a12345, is the virtual page number, which the four-level table splits again into four 9-bit indexes.",
    },
  },
  {
    prompt: {
      ko: "x86-64 4단계 페이징에서 TLB 부재가 났고 페이지 걷기 캐시에도 쓸 것이 없다. 4 KiB 페이지 하나를 번역하려고 CPU 가 읽는 표 칸은 몇 개인가?",
      en: "With four-level paging on x86-64, a TLB miss occurs and the page walk caches have nothing useful. How many table entries does the CPU read to translate one 4 KiB page?",
    },
    choices: [
      { ko: "1개. 마지막 단계 표만 읽는다", en: "1. Only the last-level table is read" },
      {
        ko: "2개. 맨 위 표와 마지막 표를 읽는다",
        en: "2. The top table and the last table are read",
      },
      {
        ko: "3개. 가운데 두 단계는 하나로 합쳐 읽는다",
        en: "3. The two middle levels are read as one",
      },
      {
        ko: "4개. PGD, PUD, PMD, PTE 의 칸을 하나씩 읽는다",
        en: "4. One entry each from the PGD, PUD, PMD and PTE",
      },
    ],
    answer: 3,
    explanation: {
      ko: "CR3 가 가리키는 맨 위 표부터 9비트 번호로 칸을 하나씩 읽어 다음 표로 내려가고, 마지막 PTE 칸에서 프레임 번호를 얻는다. 그 뒤 데이터를 읽으니 메모리 접근은 모두 다섯 번이다. TLB 와 페이지 걷기 캐시가 이 비용을 줄이고, 2 MiB 큰 페이지라면 걷기가 PMD 에서 끝나 세 칸만 읽는다.",
      en: "Starting from the top table that CR3 points at, the CPU reads one entry per level using a 9-bit index and goes down to the next table; the last entry, in the PTE, gives the frame number. Reading the data itself follows, five memory accesses in all. The TLB and the page walk caches cut this cost, and with a 2 MiB huge page the walk ends at the PMD after three entries.",
    },
  },
  {
    prompt: {
      ko: "이 레슨의 실험에서 java -Xms64m -Xmx1g 로 띄운 JVM 의 /proc/self/maps 에 힙은 어떻게 보였나?",
      en: "In this lesson's experiment, how did the heap appear in /proc/self/maps of a JVM started with java -Xms64m -Xmx1g?",
    },
    choices: [
      {
        ko: "1 GiB 가 모두 rw-p 였고 시작부터 1 GiB 가 상주했다",
        en: "All 1 GiB was rw-p and 1 GiB was resident from the start",
      },
      {
        ko: "앞 64 MiB 는 rw-p, 나머지는 ---p 로 예약만 되어 있었다",
        en: "The first 64 MiB was rw-p and the rest was only reserved as ---p",
      },
      {
        ko: "64 MiB 만 매핑되어 있었고, 힙이 커지면 다른 주소에 새로 매핑한다",
        en: "Only 64 MiB was mapped; the heap gets new mappings elsewhere as it grows",
      },
      {
        ko: "힙이 파일 lib/modules 를 매핑한 r--s 구간에 들어 있었다",
        en: "The heap lived in the r--s range that maps the file lib/modules",
      },
    ],
    answer: 1,
    explanation: {
      ko: "실험에서 c0000000-c4000000 rw-p 64 MiB 와 c4000000-ffe00000 ---p 958 MiB 가 이어서 나왔다. -Xmx 만큼 가상 주소를 한 구간으로 잡고 -Xms 만큼만 읽고 쓸 수 있게 연 것이다. rw-p 라도 상주는 아니어서, -Xms1g 로 1 GiB 를 모두 열어도 시작 직후 VmRSS 는 48152 kB 였다.",
      en: "The experiment showed c0000000-c4000000 rw-p, 64 MiB, followed by c4000000-ffe00000 ---p, 958 MiB. The JVM reserves -Xmx worth of virtual addresses in one range and opens only -Xms of it for reading and writing. rw-p does not mean resident either: with all 1 GiB open under -Xms1g, VmRSS right after start was 48152 kB.",
    },
  },
  {
    prompt: {
      ko: "익명 mmap 으로 받은 256 MiB 에 4096바이트마다 한 바이트씩 처음 쓰면 어떻게 되나?",
      en: "What happens when a program first writes one byte every 4096 bytes into 256 MiB obtained with an anonymous mmap?",
    },
    choices: [
      {
        ko: "페이지마다 minor fault 가 한 번씩, 모두 약 65536번 나고 디스크는 읽지 않는다",
        en: "One minor fault per page, about 65536 in all, with no disk reads",
      },
      {
        ko: "mmap 이 돌아올 때 이미 프레임이 다 붙어 있어 부재가 나지 않는다",
        en: "No faults, because every frame was attached when mmap returned",
      },
      {
        ko: "페이지마다 major fault 가 나서 스왑에서 0 을 읽어 온다",
        en: "A major fault per page, reading zeros back from swap",
      },
      {
        ko: "첫 쓰기에서 SIGSEGV 가 나고 커널이 영역을 늘린 뒤 다시 한다",
        en: "The first write gets SIGSEGV, and the kernel grows the area and retries",
      },
    ],
    answer: 0,
    explanation: {
      ko: "perf stat 으로 세어 보니 mmap 만 한 프로그램은 부재가 약 1055번, 모든 페이지를 건드린 프로그램은 약 66605번이었다. 늘어난 약 65550번이 256 MiB / 4 KiB = 65536 페이지와 맞고 major-faults 는 0 이었다. MAP_ANONYMOUS 매핑은 0 으로 시작하므로 커널은 디스크 대신 0 으로 채운 프레임을 붙인다.",
      en: "Counted with perf stat, the program that only called mmap took about 1055 faults and the one that touched every page about 66605. The extra 65550 or so match 256 MiB / 4 KiB = 65536 pages, and major-faults was 0. A MAP_ANONYMOUS mapping starts zeroed, so the kernel attaches a zero-filled frame instead of reading the disk.",
    },
  },
  {
    prompt: {
      ko: "PCID 를 쓰는 x86-64 리눅스가 한 CPU 에서 프로세스 A 에서 B 로, 곧바로 다시 A 로 문맥 교환했다. A 의 TLB 항목에 대해 맞는 것은?",
      en: "On x86-64 Linux with PCID, one CPU switches from process A to B and right back to A. What is true about A's TLB entries?",
    },
    choices: [
      {
        ko: "CR3 를 쓸 때마다 TLB 가 통째로 비워지므로 A 는 돌아와서 모두 다시 걷는다",
        en: "Every CR3 write empties the whole TLB, so A walks everything again on return",
      },
      {
        ko: "PCID 가 프로세스 ID 와 같아서 모든 프로세스의 항목이 늘 함께 남는다",
        en: "PCID equals the process ID, so every process's entries always stay",
      },
      {
        ko: "B 가 같은 가상 주소를 쓰면 A 의 항목을 그대로 써서 A 의 프레임을 읽는다",
        en: "If B uses the same virtual address it uses A's entry and reads A's frame",
      },
      {
        ko: "A 의 항목은 A 의 PCID 표시를 단 채 남을 수 있어, 돌아온 A 는 표를 걷지 않고 적중할 수 있다",
        en: "A's entries can stay with A's PCID tag, so A can hit without walking the tables",
      },
    ],
    answer: 3,
    explanation: {
      ko: "PCID 는 CR3 를 바꿀 때 TLB 전체를 비우지 않게 해 준다. 항목마다 PCID 가 붙어 있어 B 는 A 의 항목을 쓰지 못하고, A 로 돌아오면 남은 항목이 적중한다. 리눅스는 프로세스마다 고정 번호를 주지 않고 CPU 마다 최근 몇 개의 주소 공간에 번호를 돌려 쓰며, v6.12 의 TLB_NR_DYN_ASIDS 는 6 이다. 오래 쉬었던 프로세스의 항목은 남지 않을 수 있다.",
      en: "PCID lets a CR3 change skip flushing the whole TLB. Every entry carries a PCID, so B cannot use A's entries, and when A comes back its remaining entries hit. Linux does not give each process a fixed ID; each CPU recycles IDs among the last few address spaces, and TLB_NR_DYN_ASIDS is 6 in v6.12. A process that has been idle for a while may find its entries gone.",
    },
  },
  {
    prompt: {
      ko: "x86-64 의 2 MiB 큰 페이지 하나를 TLB 항목 하나가 가리킬 때, 그 범위는 4 KiB 페이지 몇 개 분량인가?",
      en: "When one TLB entry maps a 2 MiB huge page on x86-64, how many 4 KiB pages' worth of range does it cover?",
    },
    choices: [
      { ko: "256개", en: "256" },
      { ko: "512개", en: "512" },
      { ko: "1024개", en: "1024" },
      { ko: "2048개", en: "2048" },
    ],
    answer: 1,
    explanation: {
      ko: "2 MiB / 4 KiB = 512 다. 큰 페이지는 PMD 칸이 2 MiB 프레임을 직접 가리켜 PTE 단계가 없다. 같은 TLB 항목 수로 512배 넓은 범위를 덮으니 큰 배열을 무작위로 읽을 때 TLB 부재가 준다. 이 레슨의 실험에서 1 GiB long 배열을 2천만 번 무작위로 읽는 데 4 KiB 페이지는 353.9 ~ 434.6 ms, THP 는 197.5 ~ 289.8 ms 가 걸렸다.",
      en: "2 MiB / 4 KiB = 512. For a huge page the PMD entry points directly at a 2 MiB frame and there is no PTE level. The same number of TLB entries covers a range 512 times wider, so random reads over a large array take fewer TLB misses. In this lesson's experiment, 20 million random reads over a 1 GiB long array took 353.9 to 434.6 ms with 4 KiB pages and 197.5 to 289.8 ms with THP.",
    },
  },
];
