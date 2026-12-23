"use client";

// 마운트: 파일 시스템을 붙이고 떼기 (레슨 mount-and-mount-points).
import {
  Block,
  Card,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  cardHeight,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type MountPointsState } from "./frames";

function actors(s: MountPointsState, v: StageView, ko: boolean) {
  const pillSize = v.pick(16, 12);
  const pillH = pillSize * 1.75;

  if (s.mode === "mount-hide") {
    const zW = v.pick(840, 376);
    const topH = v.pick(150, 136);
    const botH = v.pick(150, 138);
    const g1 = v.pick(52, 34);
    const g2 = v.pick(26, 18);
    const total = topH + g1 + botH + g2 + pillH;
    const startY = (v.h - total) / 2;
    const topY = startY + topH / 2;
    const botY = startY + topH + g1 + botH / 2;
    const pillY = startY + topH + g1 + botH + g2 + pillH / 2;

    const bw = v.pick(290, 162);
    const bh = v.pick(70, 58);
    const gap = v.pick(360, 186);
    const topBoxY = topY + v.pick(14, 14);
    const botBoxY = botY - v.pick(12, 12);
    const botLblY = botY + botH / 2 - v.pick(18, 14);

    const xL = spread(v.cx, 2, gap, 0);
    const xR = spread(v.cx, 2, gap, 1);

    return (
      <>
        <Zone
          key="z-dir"
          x={v.cx}
          y={topY}
          w={zW}
          h={topH}
          label={`/mnt/usb (ls -> ${s.lsOut})`}
          tone={s.verdictTone}
          on
        />
        <Block
          key="b-old"
          x={xL}
          y={topBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.oldHidden ? "ghost" : s.step === 4 ? "done" : "active"}
          dim={s.oldHidden}
          lift={s.step === 4}
          label="old.txt"
          sub={s.oldHidden ? (ko ? "가려짐 (유지)" : "hidden (kept)") : "ext4"}
          size={v.pick(16, 12)}
        />
        <Block
          key="b-usb"
          x={xR}
          y={topBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.usbMounted ? (s.step === 3 ? "violet" : "focus") : "ghost"}
          lift={s.usbMounted}
          label={s.usbMounted ? "photos/cat.jpg" : ko ? "USB 미마운트" : "USB unmounted"}
          sub={s.usbMounted ? "vfat" : s.usbPlugged ? "/dev/sdb1" : "-"}
          size={v.pick(16, 12)}
        />
        <Zone key="z-mtab" x={v.cx} y={botY} w={zW} h={botH} tone={s.verdictTone} on />
        <Say
          key="mtab-lbl"
          x={v.cx}
          y={botLblY}
          size={v.pick(16, 13)}
          text={ko ? "커널 마운트 표 (/proc/mounts)" : "Kernel mount table (/proc/mounts)"}
        />
        <Block
          key="m-root"
          x={xL}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={!s.usbMounted ? "active" : "dark"}
          label="/ -> /dev/sdd"
          sub="ext4"
          size={v.pick(16, 12)}
        />
        <Block
          key="m-usb"
          x={xR}
          y={botBoxY}
          w={bw}
          h={bh}
          depth={v.pick(8, 4)}
          tone={s.usbMounted ? "focus" : "ghost"}
          lift={s.usbMounted}
          label={s.usbMounted ? "/mnt/usb -> sdb1" : ko ? "마운트 항목 없음" : "no mount row"}
          sub={s.usbMounted ? "vfat" : "-"}
          size={v.pick(16, 12)}
        />
        {!s.usbMounted ? (
          <Wire
            key="w-ext"
            from={{ x: xL, y: topBoxY + bh / 2 + 6 }}
            to={{ x: xL, y: botBoxY - bh / 2 - 6 }}
            tone={s.step === 4 ? "done" : "active"}
            active
            arrow
          />
        ) : (
          <Wire
            key="w-vfat"
            from={{ x: xR, y: topBoxY + bh / 2 + 6 }}
            to={{ x: xR, y: botBoxY - bh / 2 - 6 }}
            tone={s.step === 3 ? "violet" : "focus"}
            active
            arrow
          />
        )}
        <Pill
          key="verdict"
          x={v.cx}
          y={pillY}
          size={pillSize}
          tone={s.verdictTone}
          text={s.verdict}
        />
      </>
    );
  }

  // fstab-ebusy
  const cardSize = v.pick(16, 12);
  const cardW = v.pick(370, 356);
  const cardH = cardHeight(3, cardSize, true);
  const g1 = v.pick(28, 14);
  const g2 = v.pick(28, 16);

  const rowsFstab = [
    { name: "/", value: "/dev/sdd ext4 auto" },
    { name: "/mnt/usb", value: `/dev/sdb1 vfat ${s.fstabUsb}` },
    { name: ko ? "역할" : "role", value: ko ? "부팅 자동 설정" : "boot config", mono: false },
  ];
  const rowsLive = [
    {
      name: "/mnt/usb",
      value: s.mountsUsb,
      tone: s.step === 1 ? ("active" as const) : s.step === 3 ? ("done" as const) : undefined,
    },
    {
      name: ko ? "셸 cwd" : "shell cwd",
      value: s.cwdPath,
      tone: s.step === 2 ? ("danger" as const) : undefined,
    },
    {
      name: "umount",
      value: s.umountRes,
      tone: s.step === 2 ? ("danger" as const) : s.step === 3 ? ("done" as const) : undefined,
    },
  ];

  let c1: { x: number; y: number };
  let c2: { x: number; y: number };
  let pillY: number;

  if (v.narrow) {
    const total = cardH * 2 + g1 + g2 + pillH;
    const top = (v.h - total) / 2;
    c1 = { x: v.cx, y: top + cardH / 2 };
    c2 = { x: v.cx, y: top + cardH + g1 + cardH / 2 };
    pillY = top + cardH * 2 + g1 + g2 + pillH / 2;
  } else {
    const total = cardH + g2 + pillH;
    const top = (v.h - total) / 2;
    c1 = { x: v.cx - 210, y: top + cardH / 2 };
    c2 = { x: v.cx + 210, y: top + cardH / 2 };
    pillY = top + cardH + g2 + pillH / 2;
  }

  return (
    <>
      <Card
        key="c-fstab"
        x={c1.x}
        y={c1.y}
        w={cardW}
        size={cardSize}
        depth={v.pick(10, 6)}
        tone={s.step === 0 ? "active" : "dark"}
        title={ko ? "/etc/fstab (부팅 설정)" : "/etc/fstab (boot config)"}
        rows={rowsFstab}
      />
      <Card
        key="c-live"
        x={c2.x}
        y={c2.y}
        w={cardW}
        size={cardSize}
        depth={v.pick(10, 6)}
        tone={s.step === 2 ? "danger" : s.step === 3 ? "done" : s.step === 1 ? "active" : "dark"}
        title={ko ? "/proc/mounts 와 umount" : "/proc/mounts & umount"}
        rows={rowsLive}
      />
      <Pill
        key="verdict"
        x={v.cx}
        y={pillY}
        size={pillSize}
        tone={s.verdictTone}
        text={s.verdict}
      />
    </>
  );
}

export function MountAndMountPointsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "마운트 가림과 fstab, EBUSY" : "Mount shadowing, fstab & EBUSY"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(state, view) => actors(state, view, ko)}
    </ScenePlayer>
  );
}
