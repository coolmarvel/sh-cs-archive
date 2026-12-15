// WAL 과 장애 복구 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WAL_CRASH_RECOVERY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "기본 설정의 PostgreSQL 에서 빈 표에 행 하나를 넣고 COMMIT 이 돌아왔다. 그 순간의 상태로 맞는 것은?",
      en: "On PostgreSQL with default settings, a row is inserted into an empty table and COMMIT returns. Which describes the state at that moment?",
    },
    choices: [
      {
        ko: "행이 데이터 파일의 페이지에 써졌고 WAL 은 체크포인트 때 내려간다",
        en: "The row has been written to the data file page, and WAL goes to disk at the checkpoint",
      },
      {
        ko: "COMMIT 기록까지의 WAL 이 디스크에 내려갔고, 바뀐 페이지는 아직 공유 버퍼의 더러운 페이지다",
        en: "WAL up to the COMMIT record is flushed to disk, and the changed page is still a dirty page in shared buffers",
      },
      {
        ko: "WAL 과 바뀐 데이터 페이지가 둘 다 fsync 로 디스크에 내려갔다",
        en: "Both WAL and the changed data page have been flushed to disk with fsync",
      },
      {
        ko: "WAL 기록은 운영체제에 넘겼을 뿐이고 디스크에는 WAL writer 가 200ms 안에 내린다",
        en: "The WAL records were only handed to the operating system; the WAL writer flushes them to disk within 200ms",
      },
    ],
    answer: 1,
    explanation: {
      ko: "보통 커밋은 자기 WAL 기록이 영구 저장 장치에 내려가기를 기다린 뒤 답한다. 실험에서 COMMIT 뒤 insert, write, flush 위치가 모두 0/15B4610, 곧 COMMIT 기록의 끝이었다. 그런데 pg_buffercache 의 isdirty 는 참이었고 8192바이트 데이터 파일은 체크포인트 전까지 모두 0 이었다. 데이터 페이지는 체크포인트나 백그라운드 라이터가 나중에 쓴다.",
      en: "A normal commit replies only after its WAL records are flushed to permanent storage. In the lab, after COMMIT the insert, write and flush locations were all 0/15B4610, the end of the COMMIT record. Yet pg_buffercache showed isdirty true, and the 8192-byte data file was all zeros until the checkpoint. Data pages are written later by a checkpoint or the background writer.",
    },
  },
  {
    prompt: {
      ko: "트랜잭션 안에서 INSERT 를 하고 COMMIT 전에 위치를 읽었더니 insert 는 0/15B45E8, write 와 flush 는 0/15B45A8 이었다. 맞는 해석은?",
      en: "Inside a transaction, after an INSERT and before COMMIT, the insert location was 0/15B45E8 while write and flush were 0/15B45A8. What is the right reading?",
    },
    choices: [
      {
        ko: "40바이트 차이로, INSERT 기록은 디스크에 있고 COMMIT 기록만 기다린다",
        en: "A 40-byte gap: the INSERT record is on disk and only the COMMIT record is waiting",
      },
      {
        ko: "4096바이트 차이로, WAL 페이지 하나를 미리 잡아 둔 것이다",
        en: "A 4096-byte gap: one WAL page has been reserved in advance",
      },
      {
        ko: "두 값은 서로 다른 WAL 파일의 위치라 뺄 수 없다",
        en: "The two values are positions in different WAL files, so they cannot be subtracted",
      },
      {
        ko: "64바이트 차이로, 63바이트 INSERT 기록이 아직 WAL 버퍼에만 있다",
        en: "A 64-byte gap: the 63-byte INSERT record is still only in the WAL buffers",
      },
    ],
    answer: 3,
    explanation: {
      ko: "LSN 은 WAL 안의 바이트 위치라 빼면 바이트 수가 된다. 0x15B45E8 - 0x15B45A8 = 0x40 = 64 이고, pg_waldump 로 본 INSERT+INIT 기록은 63바이트, 다음 기록은 8 의 배수 자리인 64바이트 뒤에서 시작했다. write 와 flush 가 그대로이니 기록은 서버의 WAL 버퍼에만 있었다. COMMIT 이 돌아온 뒤에는 세 위치가 0/15B4610 으로 같아졌다.",
      en: "An LSN is a byte position in WAL, so subtracting gives a byte count. 0x15B45E8 - 0x15B45A8 = 0x40 = 64; pg_waldump showed a 63-byte INSERT+INIT record, and the next record started 64 bytes later, at a multiple of 8. Since write and flush had not moved, the record was only in the server's WAL buffers. After COMMIT returned, all three locations were 0/15B4610.",
    },
  },
  {
    prompt: {
      ko: "두 행을 커밋한 뒤 체크포인트 없이 서버를 SIGKILL 로 죽였다. pg_control 의 마지막 체크포인트 위치는 0/15B4530, REDO 위치는 0/15B44D8 이다. 다시 켜면 어떻게 되나?",
      en: "After committing two rows, the server is killed with SIGKILL before any checkpoint. pg_control has latest checkpoint location 0/15B4530 and REDO location 0/15B44D8. What happens on restart?",
    },
    choices: [
      {
        ko: "0/15B44D8 부터 WAL 을 다시 해 두 행을 되살리고, WAL 의 끝을 만나면 복구 끝 체크포인트를 한다",
        en: "It redoes WAL from 0/15B44D8, restoring both rows, and runs an end-of-recovery checkpoint when it reaches the end of WAL",
      },
      {
        ko: "체크포인트 기록이 있는 0/15B4530 부터 다시 하므로 그 앞의 기록은 읽지 않는다",
        en: "It redoes from 0/15B4530, where the checkpoint record is, and never reads anything before it",
      },
      {
        ko: "데이터 파일이 모두 0 이므로 두 행은 사라지고 표는 빈 채로 열린다",
        en: "The data file is all zeros, so both rows are gone and the table opens empty",
      },
      {
        ko: "pg_control 이 in production 이라 정상 종료로 보고 다시 하기 없이 접속을 받는다",
        en: "pg_control says in production, so it treats this as a clean shutdown and accepts connections without redo",
      },
    ],
    answer: 0,
    explanation: {
      ko: "복구는 pg_control 과 체크포인트 기록을 읽고, 체크포인트 기록이 가리키는 REDO 위치부터 앞으로 다시 한다. 실험 로그는 redo starts at 0/15B44D8, invalid record length at 0/15B4678, redo done at 0/15B4650 이었고, 이어 end-of-recovery 체크포인트가 페이지를 쓴 뒤 두 행이 모두 있었다. 정상 종료였다면 pg_control 은 shut down 이었을 것이다.",
      en: "Recovery reads pg_control and the checkpoint record, then redoes forward from the REDO location the checkpoint record points to. The lab log said redo starts at 0/15B44D8, invalid record length at 0/15B4678, redo done at 0/15B4650; the end-of-recovery checkpoint then wrote the pages, and both rows were there. After a clean shutdown, pg_control would have said shut down.",
    },
  },
  {
    prompt: {
      ko: "wal_writer_delay 를 10초로 둔 서버에서 synchronous_commit = off 로 두 행을 커밋했고 둘 다 바로 성공을 받았다. flush 위치는 0/15B4678 그대로였고 20ms 뒤 서버를 SIGKILL 로 죽였다. 다시 켠 뒤의 결과는?",
      en: "On a server with wal_writer_delay set to 10 seconds, two rows are committed with synchronous_commit = off and both get success at once. The flush location stays at 0/15B4678, and 20ms later the server is killed with SIGKILL. What is the result after restart?",
    },
    choices: [
      {
        ko: "성공을 받았으므로 두 행 모두 남는다",
        en: "Both rows remain, because success was reported",
      },
      {
        ko: "WAL 과 데이터 파일이 어긋나 데이터베이스가 깨지고 백업으로 되살려야 한다",
        en: "WAL and the data files disagree, the database is corrupted and must be restored from backup",
      },
      {
        ko: "두 행만 사라지고 앞서 보통 커밋한 행은 그대로이며, 데이터베이스는 일관된다",
        en: "Only those two rows are lost; the rows committed normally before them remain, and the database is consistent",
      },
      {
        ko: "첫 행은 남고 둘째 행은 반쯤 쓴 채로 남는다",
        en: "The first row survives and the second is left half written",
      },
    ],
    answer: 2,
    explanation: {
      ko: "비동기 커밋의 위험은 데이터 손실이지 데이터 손상이 아니다. 두 커밋의 기록은 write 위치조차 넘지 못하고 WAL 버퍼에만 있었으므로 서버와 함께 사라졌다. 실험 로그는 redo done at 0/15B4650 이었고 표에는 id 1 과 2 만 남았다. 위험 구간의 최대 길이는 wal_writer_delay 의 세 배로, 기본값이면 600ms 다.",
      en: "The risk of asynchronous commit is data loss, not data corruption. The two commits' records never got past even the write location and sat only in the WAL buffers, so they vanished with the server. The lab log said redo done at 0/15B4650 and only ids 1 and 2 remained. The maximum risk window is three times wal_writer_delay, 600ms with the default.",
    },
  },
  {
    prompt: {
      ko: "CHECKPOINT 직후 같은 페이지의 행을 두 번 UPDATE 했더니 첫 기록은 len 65/197 에 FPW 표시가, 둘째 기록은 71/71 이었다. 왜 다른가?",
      en: "Right after a CHECKPOINT, rows on the same page are updated twice. The first record is len 65/197 with an FPW mark, the second is 71/71. Why do they differ?",
    },
    choices: [
      {
        ko: "둘째 UPDATE 가 고친 행이 더 짧았기 때문이다",
        en: "The row changed by the second UPDATE was shorter",
      },
      {
        ko: "wal_compression 이 둘째 기록만 압축했기 때문이다",
        en: "wal_compression compressed only the second record",
      },
      {
        ko: "full_page_writes 는 모든 변경에 페이지 사본을 붙이지만 둘째는 사본이 버퍼에서 빠졌다",
        en: "full_page_writes attaches a page image to every change, but the second one's image was dropped from the buffer",
      },
      {
        ko: "체크포인트 뒤 그 페이지의 첫 변경에만 페이지 전체를 실어, 찢어진 페이지를 되돌릴 수 있게 한다",
        en: "Only the first change to the page after a checkpoint carries the whole page, so a torn page can be restored",
      },
    ],
    answer: 3,
    explanation: {
      ko: "PostgreSQL 은 보통 8192바이트, 곧 512바이트 섹터 16개를 한 번에 쓰므로 전원이 나가면 페이지가 찢어질 수 있다. full_page_writes 가 켜져 있으면 체크포인트 뒤 그 페이지를 처음 고칠 때 페이지 전체를 WAL 에 쓰고, 다시 하기는 늘 체크포인트에서 시작하므로 그것으로 충분하다. 실험의 wal_compression 은 off 였고 pg_stat_wal 의 wal_fpi 는 1 늘었다.",
      en: "PostgreSQL typically writes 8192 bytes, 16 sectors of 512 bytes, at a time, so a power failure can tear a page. With full_page_writes on, the first change to a page after a checkpoint writes the whole page into WAL, and since redo always starts at a checkpoint that is enough. In the lab wal_compression was off and wal_fpi in pg_stat_wal went up by 1.",
    },
  },
  {
    prompt: {
      ko: "synchronous_commit = off 와 fsync = off 를 바르게 비교한 것은?",
      en: "Which correctly compares synchronous_commit = off and fsync = off?",
    },
    choices: [
      {
        ko: "앞의 것은 최근 커밋 일부를 잃을 수 있지만 일관되고, 뒤의 것은 운영체제 장애나 정전에 데이터베이스가 깨질 수 있다",
        en: "The first can lose some recent commits but stays consistent; the second can corrupt the database on an OS crash or power failure",
      },
      {
        ko: "둘 다 마지막 600ms 어치의 커밋만 잃고 일관성은 지킨다",
        en: "Both lose at most the last 600ms of commits and keep the database consistent",
      },
      {
        ko: "좋은 하드웨어를 쓰면 fsync = off 도 안전하다",
        en: "With good enough hardware, fsync = off is safe too",
      },
      {
        ko: "앞의 것이 운영체제 장애에 데이터를 깨고, 뒤의 것은 데이터를 잃기만 한다",
        en: "The first corrupts data on an OS crash, the second only loses data",
      },
    ],
    answer: 0,
    explanation: {
      ko: "비동기 커밋은 트랜잭션마다 고르는 설정이고, 장애 뒤에는 마지막으로 내린 기록까지 다시 해 일관된 상태가 된다. fsync 는 서버 전체 설정으로, 끄면 쓰기 순서를 맞추는 장치가 모두 꺼져 시스템 장애 때 얼마든지 나쁘게 깨질 수 있고, 문서는 좋은 하드웨어만으로는 끌 이유가 되지 않는다고 적는다. pgbench 실험에서 off 는 10초에 WAL 을 52번 내렸고 on 은 커밋마다, 10888번 내렸다.",
      en: "Asynchronous commit is chosen per transaction, and after a crash recovery replays up to the last flushed record, leaving a consistent state. fsync is server-wide; turning it off disables all the logic that orders writes, so a system crash can cause arbitrarily bad corruption, and the documentation says high quality hardware alone is not a sufficient justification. In the pgbench run, off synced WAL 52 times in 10 seconds, while on synced at every commit, 10888 times.",
    },
  },
];
