// maps, smaps, 그리고 RSS 대 PSS 읽기 (레슨 maps-smaps-and-pss).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { MmapKernel, computePssComparison } from "../read-vs-mmap/model";

export interface MapsSmapsState {
  mode: "smaps-flip" | "rss-vs-pss";
  step: number;
  // smaps-flip fields
  perms: string;
  procsSharing: number;
  rssKb: number;
  pssKb: number;
  sharedCleanKb: number;
  privateCleanKb: number;
  privateDirtyKb: number;
  anonKb: number;
  // rss-vs-pss fields
  rssEach: number;
  pssEach: number;
  sumRss: number;
  actualRam: number;
  sumPss: number;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildSmapsFlip(ko: boolean): Frame<MapsSmapsState>[] {
  const k = new MmapKernel(["A", "B"], 3);
  const p1 = k.addProc(100);
  k.mmap(p1, "shared");
  k.access(p1, 0, false, undefined, true);
  const s1 = k.smaps(p1);

  const p2 = k.fork(p1, 101);
  const s2 = k.smaps(p1);
  k.munmap(p2);
  k.munmap(p1);

  const kp = new MmapKernel(["A", "B"], 3);
  kp.loadCache(0);
  kp.loadCache(1);
  const pp = kp.addProc(200);
  kp.mmap(pp, "private");
  kp.access(pp, 0, false);
  kp.access(pp, 1, false);
  const s3 = kp.smaps(pp);

  kp.access(pp, 0, true, "Y");
  const s4 = kp.smaps(pp);

  const zeroPss = { rssEach: 0, pssEach: 0, sumRss: 0, actualRam: 0, sumPss: 0 };

  return [
    {
      state: {
        mode: "smaps-flip",
        step: 0,
        perms: "rw-s",
        procsSharing: 1,
        rssKb: s1.rssKb,
        pssKb: s1.pssKb,
        sharedCleanKb: s1.sharedCleanKb,
        privateCleanKb: s1.privateCleanKb,
        privateDirtyKb: s1.privateDirtyKb,
        anonKb: s1.anonymousKb,
        ...zeroPss,
        verdict: ko
          ? "rw-s 인데 1곳만 매핑 -> Private_Clean 8 kB"
          : "rw-s with 1 PTE -> Private_Clean 8 kB",
        verdictTone: "focus",
      },
      caption: ko
        ? "MAP_SHARED(rw-s) 라도 지금 1곳만 매핑하면 Private_Clean 으로 센다."
        : "Even MAP_SHARED (rw-s) counts as Private_Clean when only one PTE maps the pages.",
    },
    {
      state: {
        mode: "smaps-flip",
        step: 1,
        perms: "rw-s",
        procsSharing: 2,
        rssKb: s2.rssKb,
        pssKb: s2.pssKb,
        sharedCleanKb: s2.sharedCleanKb,
        privateCleanKb: s2.privateCleanKb,
        privateDirtyKb: s2.privateDirtyKb,
        anonKb: s2.anonymousKb,
        ...zeroPss,
        verdict: ko
          ? "2곳이 공유하자 Shared_Clean 8, Pss 4 kB!"
          : "2 processes share -> Shared_Clean 8, Pss 4 kB!",
        verdictTone: "active",
      },
      caption: ko
        ? "둘째 프로세스가 같은 파일을 매핑하면 Shared_Clean 8, Pss 4 kB 가 된다."
        : "Once a second process maps the file, it flips to Shared_Clean 8 kB and Pss drops to 4 kB.",
    },
    {
      state: {
        mode: "smaps-flip",
        step: 2,
        perms: "rw-p",
        procsSharing: 1,
        rssKb: s3.rssKb,
        pssKb: s3.pssKb,
        sharedCleanKb: s3.sharedCleanKb,
        privateCleanKb: s3.privateCleanKb,
        privateDirtyKb: s3.privateDirtyKb,
        anonKb: s3.anonymousKb,
        ...zeroPss,
        verdict: ko
          ? "rw-p 읽기만 함: Anonymous 0 kB (캐시 공유)"
          : "rw-p reads only: Anonymous 0 kB (page cache)",
        verdictTone: "idle",
      },
      caption: ko
        ? "MAP_PRIVATE(rw-p) 도 쓰기 전에는 캐시 페이지라 Anonymous 0 kB 다."
        : "Before any write, MAP_PRIVATE (rw-p) still maps page cache frames, so Anonymous is 0 kB.",
    },
    {
      state: {
        mode: "smaps-flip",
        step: 3,
        perms: "rw-p",
        procsSharing: 1,
        rssKb: s4.rssKb,
        pssKb: s4.pssKb,
        sharedCleanKb: s4.sharedCleanKb,
        privateCleanKb: s4.privateCleanKb,
        privateDirtyKb: s4.privateDirtyKb,
        anonKb: s4.anonymousKb,
        ...zeroPss,
        verdict: ko
          ? "P0 에 쓰자 Anonymous 4 + Private_Dirty 4 kB!"
          : "Write P0 -> Anonymous 4 & Private_Dirty 4 kB!",
        verdictTone: "violet",
      },
      caption: ko
        ? "Page 0 에 쓰면 COW 익명 사본이 생겨 Anonymous 4 kB 가 늘어난다."
        : "Writing page 0 creates a COW copy, adding 4 kB to both Private_Dirty and Anonymous.",
    },
  ];
}

function buildRssVsPss(ko: boolean): Frame<MapsSmapsState>[] {
  const c = computePssComparison(4, 12, 4);
  const base = {
    mode: "rss-vs-pss" as const,
    perms: "r-xp",
    procsSharing: 4,
    rssKb: 0,
    pssKb: 0,
    sharedCleanKb: 0,
    privateCleanKb: 0,
    privateDirtyKb: 0,
    anonKb: 0,
    ...c,
  };

  return [
    {
      state: {
        ...base,
        step: 0,
        verdict: ko
          ? "실제 물리 RAM: 공유 12 + 개인 16 = 28 kB"
          : "Actual RAM: 12 shared + 4x4 priv = 28 kB",
        verdictTone: "idle",
      },
      caption: ko
        ? "4개 프로세스가 12 kB 라이브러리를 공유하고 각자 4 kB 힙을 쓴다."
        : "Four processes share a 12 kB library and each owns a 4 kB private heap (28 kB RAM total).",
    },
    {
      state: {
        ...base,
        step: 1,
        verdict: ko
          ? "RSS 합 = 16 x 4 = 64 kB (실제보다 2.3배!)"
          : "Sum of RSS = 16 x 4 = 64 kB (2.3x overcount!)",
        verdictTone: "danger",
      },
      caption: ko
        ? "RSS 는 공유 12 kB 를 각자 전부 세어 합이 64 kB 로 부풀려진다."
        : "RSS counts all 12 shared kB in every process, inflating the sum to 64 kB.",
    },
    {
      state: {
        ...base,
        step: 2,
        verdict: ko
          ? "PSS = 12/4 + 4 = 7 kB (공유 몫을 나눔)"
          : "PSS = 12/4 + 4 = 7 kB (splits shared pages)",
        verdictTone: "active",
      },
      caption: ko
        ? "PSS 는 공유 페이지 12 kB 를 4로 나눠 프로세스당 7 kB 만 센다."
        : "PSS divides the 12 shared kB by 4 sharers, charging 3 + 4 = 7 kB per process.",
    },
    {
      state: {
        ...base,
        step: 3,
        verdict: ko
          ? "PSS 합 = 7 x 4 = 28 kB = 실제 RAM 일치!"
          : "Sum of PSS = 7 x 4 = 28 kB = actual RAM!",
        verdictTone: "done",
      },
      caption: ko
        ? "모든 프로세스의 PSS 를 더하면 실제 물리 RAM 28 kB 와 딱 맞는다."
        : "Summing PSS across all four processes equals 28 kB, matching real physical RAM.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<MapsSmapsState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "smaps Shared / Anon" : "smaps Shared & Anon", frames: buildSmapsFlip(ko) },
    { label: ko ? "RSS 합 대 PSS 합" : "RSS sum vs PSS sum", frames: buildRssVsPss(ko) },
  ];
}

export function describe(s: MapsSmapsState): string {
  if (s.mode === "smaps-flip") {
    return `smaps-flip step=${s.step} ${s.perms} procs=${s.procsSharing} pss=${s.pssKb} sc=${s.sharedCleanKb} pc=${s.privateCleanKb} pd=${s.privateDirtyKb} anon=${s.anonKb}`;
  }
  return `rss-vs-pss step=${s.step} sumRss=${s.sumRss} actual=${s.actualRam} sumPss=${s.sumPss}`;
}
