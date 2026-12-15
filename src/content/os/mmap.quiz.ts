// 메모리 매핑과 mmap 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const MMAP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "페이지 캐시에 없는 파일을 MAP_SHARED 로 매핑하고 p[0] 을 읽고, 다시 읽고, p[0] 에 썼다. 실험처럼 더러운 페이지를 추적하는 파일 시스템에서 세 접근의 부재는?",
      en: "A file not in the page cache is mapped with MAP_SHARED; p[0] is read, read again, then written. On a file system that tracks dirty pages, as in the experiment, what faults do the three accesses cause?",
    },
    choices: [
      {
        ko: "큰 부재 1, 없음, 없음. 표 칸이 이미 찼으니 쓰기는 부재가 없다",
        en: "Major 1, none, none: the entry is already filled, so the write cannot fault",
      },
      { ko: "작은 부재 1, 작은 부재 1, 작은 부재 1", en: "Minor 1, minor 1, minor 1" },
      {
        ko: "큰 부재 1, 없음, 작은 부재 1. 첫 쓰기에서 커널이 페이지가 더러워졌음을 안다",
        en: "Major 1, none, minor 1: the first write is how the kernel learns the page is dirty",
      },
      {
        ko: "모두 없음. mmap 이 파일을 미리 다 올린다",
        en: "None at all: mmap loads the whole file up front",
      },
    ],
    answer: 2,
    explanation: {
      ko: "mmap 은 영역만 만들어 첫 읽기가 디스크를 읽는 큰 부재다. 두 번째 읽기는 표 칸이 차 있어 부재가 없다. 공유 쓰기 매핑의 표 칸은 처음에 읽기 전용이라 첫 쓰기가 작은 부재를 내고, 커널은 복사 없이 쓰기만 허용하며 페이지를 더럽다고 기록한다. 실험의 출력이 큰 부재 1, 0, 작은 부재 1 이었다. 미리 다 올리려면 MAP_POPULATE 를 준다.",
      en: "mmap only creates the area, so the first read is a major fault that reads the disk. The second read finds a filled entry and does not fault. Entries of a shared writable mapping start read-only, so the first write takes a minor fault; the kernel grants write permission without copying and records the page as dirty. The experiment printed major 1, then 0, then minor 1. To load everything up front, pass MAP_POPULATE.",
    },
  },
  {
    prompt: {
      ko: "파일 첫 바이트가 X 인 파일을 MAP_PRIVATE 로 매핑하고 p[0] 에 Y 를 썼다. 무엇이 맞나?",
      en: "A file whose first byte is X is mapped with MAP_PRIVATE, and Y is written to p[0]. Which is true?",
    },
    choices: [
      {
        ko: "매핑은 Y, 파일은 X 이고, smaps 에 Anonymous 4 kB 가 생긴다",
        en: "The mapping holds Y, the file still X, and smaps shows Anonymous 4 kB",
      },
      {
        ko: "msync 를 부르면 파일도 Y 가 된다",
        en: "Calling msync makes the file Y as well",
      },
      {
        ko: "매핑과 파일이 모두 Y 다. 둘 다 같은 페이지 캐시 페이지를 쓴다",
        en: "Both the mapping and the file hold Y; they use the same page cache page",
      },
      {
        ko: "개인 매핑은 읽기 전용이라 쓰기가 SIGSEGV 로 끝난다",
        en: "A private mapping is read-only, so the write ends in SIGSEGV",
      },
    ],
    answer: 0,
    explanation: {
      ko: "개인 매핑에 쓰면 쓰기 보호 부재가 나고 커널이 캐시 페이지를 익명 페이지로 복사해 표 칸을 바꾼다. 변경은 그 복사본에만 있고 파일로도, 다른 프로세스로도 가지 않으며 msync 도 이것을 파일로 보내지 않는다. 커널 문서대로 파일 페이지가 개인 익명 복사본으로 바뀌므로 smaps 의 Anonymous 가 4 kB 늘었다. PROT_WRITE 를 주었으니 SIGSEGV 는 아니다.",
      en: "Writing to a private mapping causes a write-protect fault, and the kernel copies the cache page into an anonymous page and repoints the entry. The change exists only in that copy: it reaches neither the file nor other processes, and msync does not send it to the file either. As the kernel documentation says, the file page is replaced by a private anonymous copy, so Anonymous in smaps grew by 4 kB. PROT_WRITE was given, so there is no SIGSEGV.",
    },
  },
  {
    prompt: {
      ko: "익명 개인 매핑의 페이지에 부모가 P 를 쓴 뒤 fork 했다. 자식이 C 를 써서 복사본으로 옮겨 간 다음 부모가 Q 를 쓴다. 이때 일어나는 일은?",
      en: "A parent writes P to a page of an anonymous private mapping and then forks. The child writes C and moves to a copy. Then the parent writes Q. What happens?",
    },
    choices: [
      {
        ko: "부재 없이 바로 쓴다. 원본은 처음부터 부모의 것이다",
        en: "It writes with no fault: the original was the parent's from the start",
      },
      {
        ko: "부모도 새 프레임으로 복사한다. fork 뒤의 첫 쓰기는 언제나 복사한다",
        en: "The parent also copies to a new frame: the first write after fork always copies",
      },
      {
        ko: "부모의 쓰기가 자식의 C 를 덮어쓴다",
        en: "The parent's write overwrites the child's C",
      },
      {
        ko: "작은 부재가 나지만, 그 프레임을 이제 부모 혼자 매핑하므로 복사 없이 쓰기만 다시 허용된다",
        en: "A minor fault happens, but the parent alone now maps that frame, so writes are allowed again without a copy",
      },
    ],
    answer: 3,
    explanation: {
      ko: "fork 는 양쪽 표 칸의 쓰기를 막아 두었으므로 부모의 쓰기도 부재를 낸다. 하지만 자식은 이미 복사본으로 떠났고 원래 프레임을 가리키는 곳은 부모 하나다. do_wp_page 는 이럴 때 wp_page_reuse 로 쓰기만 허용한다. 실험의 pagemap 에서 부모의 프레임은 쓰기 전후 모두 B 였고 독점 비트가 1 이었다. 자식이 살아 있는 동안 부모가 먼저 쓰면 그때는 부모가 복사한다.",
      en: "fork blocked writes in both entries, so the parent's write still faults. But the child has already left for its copy, and only the parent points at the original frame. In that case do_wp_page just grants write permission through wp_page_reuse. In the experiment's pagemap, the parent's frame was B before and after the write, with the exclusive bit set. If the parent writes first while the child still shares the page, the parent is the one that copies.",
    },
  },
  {
    prompt: {
      ko: "자바에서 FileChannel.map 으로 MappedByteBuffer 를 받은 뒤 채널을 닫고 버퍼 참조를 null 로 만들었다. 매핑은?",
      en: "In Java, a MappedByteBuffer is obtained from FileChannel.map; then the channel is closed and the buffer reference set to null. What about the mapping?",
    },
    choices: [
      {
        ko: "채널을 닫는 순간 풀린다",
        en: "It is released the moment the channel closes",
      },
      {
        ko: "버퍼가 가비지 컬렉션될 때까지 남는다. 자바 21 의 Arena 를 받는 map 은 Arena 를 닫을 때 풀린다",
        en: "It stays until the buffer is garbage-collected; Java 21's map that takes an Arena releases it when the Arena closes",
      },
      {
        ko: "프로세스가 끝날 때까지 절대 풀리지 않는다",
        en: "It is never released until the process exits",
      },
      { ko: "force() 를 부르면 풀린다", en: "Calling force() releases it" },
    ],
    answer: 1,
    explanation: {
      ko: "문서는 매핑이 채널에 기대지 않으며 채널을 닫아도 유효성에 영향이 없고, 버퍼가 GC 될 때까지 유효하다고 적는다. 실험에서 채널을 닫고 참조를 버린 뒤에도 /proc/self/maps 에 매핑 2개가 남았고 System.gc() 뒤에 0 이 되었다. map(mode, offset, size, arena) 로 받은 세그먼트는 arena.close() 직후 사라졌다. force() 는 변경을 저장 장치에 쓸 뿐이다.",
      en: "The documentation says a mapping does not depend on the channel, closing the channel has no effect on its validity, and it stays valid until the buffer is garbage-collected. In the experiment, two mappings remained in /proc/self/maps after closing the channel and dropping the references, and they went to 0 after System.gc(). The segment from map(mode, offset, size, arena) disappeared right after arena.close(). force() only writes changes to the storage device.",
    },
  },
  {
    prompt: {
      ko: "리눅스 2.6.19 이후 커널에서 msync(p, len, MS_ASYNC) 는 무엇을 하나?",
      en: "On Linux kernels since 2.6.19, what does msync(p, len, MS_ASYNC) do?",
    },
    choices: [
      {
        ko: "더러운 페이지를 바로 디스크에 쓰고 끝날 때까지 기다린다",
        en: "Writes the dirty pages to disk immediately and waits for completion",
      },
      { ko: "매핑을 풀고 디스크에 쓴다", en: "Unmaps the area and writes it to disk" },
      {
        ko: "같은 파일을 매핑한 다른 프로세스의 매핑을 무효로 만든다",
        en: "Invalidates other processes' mappings of the same file",
      },
      {
        ko: "사실상 아무 일도 하지 않는다. 커널이 더러운 페이지를 추적해 필요할 때 내보낸다",
        en: "In fact nothing: the kernel tracks dirty pages and flushes them as necessary",
      },
    ],
    answer: 3,
    explanation: {
      ko: "msync 설명서는 리눅스 2.6.19 부터 MS_ASYNC 가 사실상 no-op 이라고 적는다. 커널이 더러운 페이지를 제대로 추적해 필요할 때 저장 장치로 내보내기 때문이다. 쓰기를 마칠 때까지 기다리는 것은 MS_SYNC 이고, 다른 매핑을 무효로 하는 것은 MS_INVALIDATE 다. munmap 은 msync 가 아니라 따로 부르는 호출이다.",
      en: "The msync manual says that since Linux 2.6.19 MS_ASYNC is in fact a no-op, because the kernel properly tracks dirty pages and flushes them to storage as necessary. Waiting for the write to finish is MS_SYNC, and invalidating other mappings is MS_INVALIDATE. munmap is a separate call, not part of msync.",
    },
  },
  {
    prompt: {
      ko: "한 프로세스만 쓰는 MAP_SHARED 파일 매핑의 smaps 에 Shared_Clean 0 kB, Private_Clean 8 kB 가 나왔다. 왜인가?",
      en: "For a MAP_SHARED file mapping used by a single process, smaps shows Shared_Clean 0 kB and Private_Clean 8 kB. Why?",
    },
    choices: [
      {
        ko: "지금 그 페이지들을 이 프로세스 하나만 매핑해서다. Shared 와 Private 는 매핑 플래그가 아니라 매핑한 곳의 수를 뜻한다",
        en: "Only this process maps those pages right now; Shared and Private reflect how many map a page, not the mapping flag",
      },
      {
        ko: "커널이 MAP_SHARED 를 무시하고 개인 매핑으로 바꿨다",
        en: "The kernel ignored MAP_SHARED and turned it into a private mapping",
      },
      {
        ko: "msync 가 페이지를 개인 복사본으로 바꿨다",
        en: "msync turned the pages into private copies",
      },
      {
        ko: "파일이 tmpfs 에 있어 공유가 불가능하다",
        en: "The file is on tmpfs, where sharing is impossible",
      },
    ],
    answer: 0,
    explanation: {
      ko: "커널 문서는 MAP_SHARED 매핑에 속한 페이지라도 pte 하나만 걸려 지금 한 프로세스만 쓰면 공유가 아니라 개인으로 센다고 적는다. 다른 프로세스가 같은 페이지를 매핑하면 그때 Shared 로 옮겨 간다. 매핑이 공유인지는 maps 의 권한 칸 rw-s 가 보여 준다.",
      en: "The kernel documentation says even a page of a MAP_SHARED mapping is counted as private, not shared, while only a single pte maps it, that is, while one process uses it. Once another process maps the same page it moves to Shared. Whether the mapping itself is shared shows in the maps permission field, rw-s.",
    },
  },
];
