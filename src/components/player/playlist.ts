"use client";

// 재생기와, 재생기를 하나씩 이어 보여 주는 목록 사이의 약속 (애니메이션 모음, ADR-0025).
// 자바로 치면 재생기가 부르는 콜백 인터페이스다. 레슨 쪽에는 목록이 없어 null 이고, 그때 재생기는 저 혼자 돈다.
import { createContext } from "react";
import type { PlaybackSpeed } from "@/lib/player/player";

/** 앞 장면의 재생기가 다음 장면의 재생기에 넘기는 것 */
export interface Carry {
  /** 재생하며 보고 있었나. 끝까지 재생해 멈춘 것은 그대로 참이고, 멈추거나 손으로 넘기면 거짓이다 */
  playing: boolean;
  speed: PlaybackSpeed;
  /** 초점을 받아야 하나. 아니면 화살표와 스페이스바가 다음 장면에 듣지 않는다 */
  focused: boolean;
}

/** 넘길 것을 적어 두는 자리. 앞 재생기가 적고 다음 재생기가 뜰 때 읽는다 */
export interface Baton {
  read: () => Carry;
  write: (now: Partial<Carry>) => void;
}

export function newBaton(): Baton {
  let carry: Carry = { playing: false, speed: 1, focused: false };
  return {
    read: () => carry,
    write: (now) => {
      carry = { ...carry, ...now };
    },
  };
}

export interface Playlist {
  /** 지금 장면의 이름. 단계 주소에 적는다 */
  scene: string;
  baton: Baton;
  /** 끝까지 재생하면 다음 것을 이어서 재생하나 */
  auto: boolean;
  /** 이 장면을 끝까지 재생했다. 이어서 보일 장면이 없으면 false */
  next: () => boolean;
}

export const PlaylistContext = createContext<Playlist | null>(null);

/** 전체 화면으로 키우는 상자. 모음에서는 재생기를 감싼 상자라, 다음 장면으로 넘어가도 전체 화면이 풀리지 않는다 */
export const screenOf = (figure: HTMLElement): HTMLElement =>
  figure.closest<HTMLElement>(".gallery__screen") ?? figure;
