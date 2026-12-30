"use client";

// 마운트: 파일 시스템을 붙이고 떼기 (레슨 mount-and-mount-points).
import { Cards, Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "마운트 가림과 fstab, EBUSY", en: "Mount shadowing, fstab & EBUSY" },
  { scenarios, describe },
  (s, _view, ko) => {
    if (s.mode !== "mount-hide") {
      const live = (["dark", "active", "danger", "done"] as const)[s.step] ?? "dark";
      return (
        <Cards
          tone={s.verdictTone}
          verdict={s.verdict}
          cards={[
            {
              id: "config",
              title: ko ? "/etc/fstab (부팅 설정)" : "/etc/fstab (boot config)",
              tone: s.step === 0 ? "active" : "dark",
              rows: [
                { name: "/", value: "/dev/sdd ext4 auto" },
                { name: "/mnt/usb", value: `/dev/sdb1 vfat ${s.fstabUsb}` },
                {
                  name: ko ? "역할" : "role",
                  value: ko ? "부팅 자동 설정" : "boot config",
                  mono: false,
                },
              ],
            },
            {
              id: "live",
              title: ko ? "/proc/mounts 와 umount" : "/proc/mounts & umount",
              tone: live,
              rows: [
                { name: "/mnt/usb", value: s.mountsUsb },
                { name: ko ? "셸 cwd" : "shell cwd", value: s.cwdPath },
                { name: "umount", value: s.umountRes },
              ],
            },
          ]}
        />
      );
    }
    const on = s.usbMounted;
    return (
      <Rooms
        tone={s.verdictTone}
        verdict={s.verdict}
        rooms={[
          {
            label: `/mnt/usb (ls -> ${s.lsOut})`,
            boxes: [
              {
                id: "old",
                tone: s.oldHidden ? "ghost" : s.step === 4 ? "done" : "active",
                label: "old.txt",
                sub: !s.oldHidden ? "ext4" : ko ? "가려짐 (유지)" : "hidden (kept)",
                lift: s.step === 4,
              },
              {
                id: "usb",
                tone: !on ? "ghost" : s.step === 3 ? "violet" : "focus",
                label: on ? "photos/cat.jpg" : ko ? "USB 미마운트" : "USB unmounted",
                sub: on ? "vfat" : s.usbPlugged ? "/dev/sdb1" : "-",
                lift: on,
              },
            ],
          },
          {
            label: ko ? "커널 마운트 표 (/proc/mounts)" : "Kernel mount table (/proc/mounts)",
            boxes: [
              { id: "root", tone: on ? "dark" : "active", label: "/ -> /dev/sdd", sub: "ext4" },
              {
                id: "entry",
                tone: on ? "focus" : "ghost",
                label: on ? "/mnt/usb -> sdb1" : ko ? "마운트 항목 없음" : "no mount row",
                sub: on ? "vfat" : "-",
                lift: on,
              },
            ],
          },
        ]}
        links={[
          on
            ? { from: "usb", to: "entry", tone: s.step === 3 ? "violet" : "focus" }
            : { from: "old", to: "root", tone: s.step === 4 ? "done" : "active" },
        ]}
      />
    );
  },
);
