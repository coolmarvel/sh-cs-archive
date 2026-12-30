// 장비와 물건의 그림: Nodo Icons 의 Linear (MIT, public/licenses/nodo-icons.txt). 24 칸 그림이고, 선의 굵기는 장면의 선과
// 어울리게 1.5 칸에서 1.25 칸으로 줄였다. 색은 stage.css 의 .st-art 가 칠한다.
//   class="b"  면. 뒤로 지나가는 선과 상자를 가린다
//   class="p"  꽉 찬 점

/** 선의 굵기 (칸). stage.css 의 .st-art 와 같다 */
export const PEN = 1.25;

/** 왼쪽, 위, 오른쪽, 아래 */
type Box = readonly [number, number, number, number];

export interface Art {
  art: string;
  /** 흰 테를 두를 겉모양. 없으면 그림 그대로다 */
  shell?: string;
  /** 선의 굵기까지 더한 겉모양 */
  box: Box;
  /** 선이 닿는 몸이 겉모양과 다를 때 */
  core?: Box;
  /** 물건의 (x, y) 에 오는 높이. 옆에서 온 선이 여기에 닿는다 */
  cy: number;
}

export const ART = {
  pc: {
    art: '<rect class="b" width="19" height="13" x="2.5" y="3.5" rx="2.5"/><path d="M12 16.5v4M8 20.5h8"/>',
    shell:
      '<path d="M5 3.5H19A2.5 2.5 0 0 1 21.5 6V14A2.5 2.5 0 0 1 19 16.5H14.5L16 20.5H8L9.5 16.5H5A2.5 2.5 0 0 1 2.5 14V6A2.5 2.5 0 0 1 5 3.5Z"/>',
    box: [1.875, 2.875, 22.125, 21.125],
    cy: 10,
  },
  phone: {
    art: '<rect class="b" width="12" height="19" x="6" y="2.5" rx="3"/><path d="M10.5 18h3"/>',
    box: [5.375, 1.875, 18.625, 22.125],
    cy: 12,
  },
  // 두 대 사이를 4 칸에서 2.5 칸으로 줄였다. 장비를 쌓을 때의 틈(STACK)과 같다. 옆에서 온 선은 위 대에 닿는다
  server: {
    art: '<rect class="b" width="18" height="7" x="3" y="3" rx="2.5"/><rect class="b" width="18" height="7" x="3" y="12.5" rx="2.5"/><path d="M6.5 6.5H10M6.5 16H10"/><circle class="p" cx="17" cy="6.5" r=".75"/><circle class="p" cx="17" cy="16" r=".75"/>',
    box: [2.375, 2.375, 21.625, 20.125],
    cy: 8,
  },
  router: {
    art: '<path d="M6 12.5 4.75 6M18 12.5 19.25 6"/><rect class="b" width="19" height="8" x="2.5" y="12.5" rx="2.5"/><circle class="p" cx="6.5" cy="16.5" r=".75"/><path d="M10.5 16.5h7"/>',
    shell:
      '<path d="M4.75 6H19.25L21 14H3Z"/><rect width="19" height="8" x="2.5" y="12.5" rx="2.5"/>',
    box: [1.875, 5.375, 22.125, 21.125],
    // 위에서 온 선은 안테나 사이로 내려와 몸에 닿는다
    core: [1.875, 11.875, 22.125, 21.125],
    cy: 14.5,
  },
  switch: {
    art: '<rect class="b" width="19" height="14" x="2.5" y="5" rx="3"/><path d="M6.5 9.5h11m-1.77 1.77L17.5 9.5l-1.77-1.77m1.77 6.77h-11m1.77-1.77L6.5 14.5l1.77 1.77"/>',
    box: [1.875, 4.375, 22.125, 19.625],
    cy: 12,
  },
  hub: {
    art: '<path d="M9.34 9.34 5 5m9.66 4.34L19 5m-9.66 9.66L5 19m9.66-4.34L19 19"/><circle class="b" cx="12" cy="12" r="3.75"/><circle class="p" cx="12" cy="12" r=".75"/><circle class="p" cx="5" cy="5" r="1.25"/><circle class="p" cx="19" cy="5" r="1.25"/><circle class="p" cx="5" cy="19" r="1.25"/><circle class="p" cx="19" cy="19" r="1.25"/>',
    shell: '<rect width="16.5" height="16.5" x="3.75" y="3.75" rx="3"/>',
    box: [3.125, 3.125, 20.875, 20.875],
    core: [7.625, 7.625, 16.375, 16.375],
    cy: 12,
  },
  balancer: {
    art: '<path d="M8.25 12H20.5M11 12V7a2 2 0 0 1 2-2h7.5M11 12v5a2 2 0 0 0 2 2h7.5"/><path d="m18.5 3 2 2-2 2m0 3 2 2-2 2m0 3 2 2-2 2"/><circle class="b" cx="5.5" cy="12" r="2.75"/>',
    shell:
      '<path d="M5.5 9.25 11 4 13 3H19L21 5V19L19 21H13L11 20 5.5 14.75A2.75 2.75 0 0 1 5.5 9.25Z"/>',
    box: [2.125, 2.375, 21.125, 21.625],
    cy: 12,
  },
  cloud: {
    art: '<path class="b" d="M7 19.5a4.5 4.5 0 0 1-1-8.9A6.5 6.5 0 0 1 18.4 12a4 4 0 0 1-.9 7.5Z"/>',
    box: [1.815, 5.985, 21.265, 20.125],
    cy: 13.5,
  },
  db: {
    art: '<path class="b" d="M4 6v12c0 1.66 3.58 3 8 3s8-1.34 8-3V6"/><path class="b" d="M4 6a8 3 0 0 0 16 0A8 3 0 0 0 4 6"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>',
    shell: '<path d="M4 6a8 3 0 0 1 16 0V18c0 1.66-3.58 3-8 3s-8-1.34-8-3Z"/>',
    box: [3.375, 2.375, 20.625, 21.625],
    cy: 12,
  },
  doc: {
    art: '<path class="b" d="M14 3H7a2.5 2.5 0 0 0-2.5 2.5v13A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5v-10Z"/><path d="M14 3v3.5a2 2 0 0 0 2 2h3.5M8.5 10.5h7M8.5 14h7M8.5 17.5h4"/>',
    box: [3.875, 2.375, 20.125, 21.625],
    cy: 12,
  },
  folder: {
    art: '<path class="b" d="M3 7a2.5 2.5 0 0 1 2.5-2.5h3.6l2 2.5h7.4A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z"/>',
    box: [2.375, 3.875, 21.625, 20.625],
    cy: 12.5,
  },
  chip: {
    art: '<path d="M8.5 3v3M12 3v3m3.5-3v3m-7 12v3m3.5-3v3m3.5-3v3M3 8.5h3M3 12h3m-3 3.5h3m12-7h3M18 12h3m-3 3.5h3"/><rect class="b" width="12" height="12" x="6" y="6" rx="2.5"/><rect width="5" height="5" x="9.5" y="9.5" rx="1"/>',
    shell: '<rect width="18" height="18" x="3" y="3" rx="4"/>',
    box: [2.375, 2.375, 21.625, 21.625],
    cy: 12,
  },
  gear: {
    art: '<path class="b" d="m10.48 5.42.27-2.33h2.5l.27 2.33 2.06.86 1.84-1.47 1.77 1.77-1.47 1.84.86 2.06 2.33.27v2.5l-2.33.27-.86 2.06 1.47 1.84-1.77 1.77-1.84-1.47-2.06.86-.27 2.33h-2.5l-.27-2.33-2.06-.86-1.84 1.47-1.77-1.77 1.47-1.84-.86-2.06-2.33-.27v-2.5l2.33-.27.86-2.06-1.47-1.84 1.77-1.77 1.84 1.47Z"/><circle cx="12" cy="12" r="3"/>',
    box: [2.465, 2.465, 21.535, 21.535],
    cy: 12,
  },
  lock: {
    art: '<path d="M8 10.5v-3a4 4 0 0 1 8 0v3"/><rect class="b" width="15" height="10.5" x="4.5" y="10.5" rx="3"/><path d="M12 14.75v2"/>',
    box: [3.875, 2.875, 20.125, 21.625],
    cy: 13.5,
  },
  terminal: {
    art: '<rect class="b" width="19" height="16" x="2.5" y="4" rx="3"/><path d="m7 9.5 3 2.5-3 2.5M12.5 15H17"/>',
    box: [1.875, 3.375, 22.125, 20.625],
    cy: 12,
  },
  // 시곗바늘은 devices.tsx 가 시각에 맞춰 그린다
  clock: {
    art: '<circle class="b" cx="12" cy="12" r="9"/>',
    box: [2.375, 2.375, 21.625, 21.625],
    cy: 12,
  },
  person: {
    art: '<path class="b" d="M4.5 20.5c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6z"/><circle class="b" cx="12" cy="7.5" r="4"/>',
    box: [3.875, 2.875, 20.125, 21.125],
    cy: 12,
  },
} as const satisfies Record<string, Art>;
