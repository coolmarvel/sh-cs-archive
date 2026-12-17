---
id: sh-classic
name: SH Classic
country: KR
category: desktop-business
homepage: "https://github.com/coolmarvel/sh-design-system"
primary_color: "#2f6fed"
omd: "0.1"
mode: owned # 남의 브랜드를 관찰한 것이 아니라 이성현이 소유한 디자인 시스템
created: "2026-10-13"
updated: "2026-10-13"
author: 이성현 (SeongHyun Lee)
lineage:
  base: [ sh-web-editor, sh-messenger ] # 2026-10-13 사용자 지정 - 두 프로젝트가 기준, 나머지는 이 둘을 차용
  sh-web-editor: "크롬 실측값(DEXT5 3.5, 기본 회색 스킨, 2026-10-13 사용자 결정), 스킨 13종, 베벨 버튼, hover 테두리, 메뉴·툴바·대화상자 배치"
  sh-messenger: "중립 팔레트(글자·선·면), accent, 그림자, 타입 스케일, 프레임리스 타이틀바, 컨텍스트 메뉴 문법, 다크"
  refined_by: [ sh-compositor, sh-econsent, sh-form-designer, remote-assist, pdf-editor-live ]
platforms: [ css, scss, less, js, tailwind3, tailwind4, dtcg, wpf, avalonia, ios, android, compose, flutter ]
components:
  button: { bg: gradient.bevel, border: "1px color.control.border", radius: radius.none, height: size.control.md, padding: "0 space.12", font: "font.size.body / font.weight.semibold", hover: "bg color.canvas + border color.hover-edge", pressed: "bg color.control.pressed", focus: "1px dotted color.text, inset 3px" }
  button-primary: { bg: color.accent, border: "1px color.accent-pressed", fg: color.on-accent, hover: color.accent-hover, pressed: color.accent-pressed, rule: "화면·대화상자마다 하나" }
  tool-button: { bg: transparent, border: "1px transparent", size: size.tool-button, icon: size.icon, hover: "bg color.canvas + border color.hover-edge", on: "bg gradient.pressed + border color.chrome.toolbar-edge" }
  input: { bg: color.canvas, border: "1px color.border-strong", height: size.control.md, padding: "0 space.4", hover: "border color.hover-edge", focus: "border color.accent (링 없음)" }
  menubar: { height: size.menubar, bg: gradient.chrome, border-bottom: "1px color.chrome.frame", item-hover: "bg color.canvas + border color.chrome.frame" }
  menu: { bg: color.canvas, border: "1px color.border-strong", shadow: shadow.raised, item-height: size.menu-item, item-hover: color.chrome.toolbar-face, min-width: size.menu-min-width }
  toolbar: { height: size.toolbar, bg: gradient.toolbar, border-bottom: "1px color.chrome.toolbar-hairline", separator: "1px color.chrome.separator" }
  statusbar: { height: size.statusbar, bg: gradient.status, border-top: "1px color.chrome.status-top", pane: "오목 칸 size.status-pane, font.size.caption" }
  tab: { height: size.tab, active: "color.canvas + 1px color.chrome.frame, 아래선 없음", inactive: gradient.status, rule: "선택해도 크기·굵기 불변" }
  table: { row: size.row, header: "size.table-header, gradient.bevel, font.weight.regular", grid: "1px color.grid", hover: color.hover, selected: color.accent-subtle }
  tree: { row: size.tree-row, indent: size.tree-indent, line: "1px dotted color.tree.line", box: "size.tree-box, 1px color.tree.box", selected: "라벨만 color.accent-subtle + 1px color.hover-edge" }
  dialog: { bg: color.canvas, border: "1px color.chrome.frame", shadow: shadow.dialog, title: "size.dialog-title, gradient.chrome, font.size.emphasis bold", buttons: "gradient.status, 오른쪽 정렬, min size.dialog-button-min", scrim: color.scrim }
  checkbox: { size: size.checkbox, bg: color.canvas, border: "1px color.border-strong", check: "color.text ✓" }
  tooltip: { bg: color.warning-subtle, border: "1px color.border-strong", font: font.size.caption, shadow: shadow.raised, arrow: none }
tokens:
  source: tokens/base/*.json (sh-design-system SSOT) - npm run build 가 생성
  colors:
    accent: "#2f6fed"
    accent-hover: "#255fd1"
    accent-pressed: "#1f4fb0"
    accent-subtle: "#e9f0ff"
    accent-subtle-hover: "#dbe6fc"
    hover-edge: "#2a8dd4"
    canvas: "#ffffff"
    sunken: "#f5f6f8"
    hover: "#eef0f3"
    border: "#e3e5ea"
    border-strong: "#8a919e"
    grid: "#d4d4d4"
    text: "#1f2329"
    text-secondary: "#5c6370"
    text-muted: "#6e7683"
    text-disabled: "#a2a8b3"
    on-accent: "#ffffff"
    link: "#1d5fd6"
    danger: "#d42f37"
    danger-subtle: "#fef2f2"
    danger-border: "#f1a9ad"
    success: "#15803d"
    success-subtle: "#e7f5ec"
    warning: "#8a5a00"
    warning-subtle: "#fff4d6"
    scrim: "#00000026"
    control-top: "#ffffff"
    control-bottom: "#e6e6e6"
    control-pressed: "#d6d9df"
    control-border: "#b5b5b5"
    chrome-frame: "#b8babc"
    chrome-menubar-top: "#f4f4f4"
    chrome-menubar-bottom: "#dfdfdf"
    chrome-toolbar-light: "#fafbff"
    chrome-toolbar-face: "#eaeaea"
    chrome-toolbar-row2-bottom: "#eaeaea"
    chrome-toolbar-hairline: "#b8babc"
    chrome-toolbar-edge: "#b8babc"
    chrome-pressed: "#d5d5d5"
    chrome-pressed-light: "#f2f2f2"
    chrome-separator: "#c6c6c6"
    chrome-status-top: "#d4d4d4"
    chrome-status-light: "#f8f8f8"
    chrome-status-face: "#ececec"
    chrome-tab-active: "#e2e2e3"
    chrome-tab-divider: "#b8babc"
    stage-image: "#1e2025"
    stage-document: "#8a8f98"
    stage-viewer: "#5a5e66"
    stage-checker-a: "#3a3d45"
    stage-checker-b: "#2a2c32"
    tree-line: "#9aa0a8"
    tree-box: "#7b8490"
    icon-blue: "#2F7ED8"
    icon-blue-dark: "#1A5499"
    icon-blue-light: "#CFE3F9"
    icon-green: "#3AA14B"
    icon-green-dark: "#237A33"
    icon-green-light: "#D3EECF"
    icon-orange: "#F28C1E"
    icon-orange-dark: "#B0600D"
    icon-orange-light: "#FDE3C3"
    icon-red: "#E0413A"
    icon-red-dark: "#A8261F"
    icon-red-light: "#FAD5D2"
    icon-purple: "#8C58C7"
    icon-purple-dark: "#62389C"
    icon-purple-light: "#E8DCF7"
    icon-teal: "#16A2A0"
    icon-teal-dark: "#0D7473"
    icon-teal-light: "#CAEDEC"
    icon-yellow: "#F7C531"
    icon-yellow-dark: "#A27904"
    icon-yellow-light: "#FFF1C2"
    icon-line: "#56616F"
    icon-line-light: "#A7B0BC"
    icon-ink: "#2D3540"
    icon-paper: "#FFFFFF"
    icon-paper-shade: "#E2E7EE"
  gradients:
    chrome: "linear-gradient(to bottom, #f4f4f4 0%, #dfdfdf 100%)"
    toolbar: "linear-gradient(to bottom, #fafbff 0%, #eaeaea 100%)"
    toolbar2: "linear-gradient(to bottom, #ffffff 0%, #eaeaea 100%)"
    status: "linear-gradient(to bottom, #f8f8f8 0%, #ececec 100%)"
    pressed: "linear-gradient(to bottom, #f2f2f2 0%, #d5d5d5 100%)"
    bevel: "linear-gradient(to bottom, #ffffff 0%, #e6e6e6 100%)"
  typography:
    family-ui: "'Malgun Gothic', '맑은 고딕', 'Apple SD Gothic Neo', 'Noto Sans CJK KR', 'Noto Sans KR', sans-serif"
    family-ui-skia: "'Malgun Gothic', '맑은 고딕', 'Apple SD Gothic Neo', 'Noto Sans CJK KR', 'Noto Sans KR', sans-serif"
    family-content: 굴림, Gulim, 'Malgun Gothic', '맑은 고딕', 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif
    family-mono: "'Cascadia Mono', Consolas, D2Coding, ui-monospace, monospace"
    size-caption: 11px
    size-body: 12px
    size-emphasis: 13px
    size-title: 14px
    size-heading: 16px
    weight-regular: 400
    weight-semibold: 600
    weight-bold: 700
    line-height-tight: 1.2
    line-height-dense: 1.3
    line-height-normal: 1.45
  spacing:
    "0": 0px
    "2": 2px
    "4": 4px
    "6": 6px
    "8": 8px
    "12": 12px
    "16": 16px
    "20": 20px
    "24": 24px
    "32": 32px
    "48": 48px
  sizes:
    control-sm: 22px
    control-md: 24px
    control-lg: 28px
    tool-button: 24px
    icon: 16px
    icon-large: 32px
    titlebar: 28px
    menubar: 22px
    toolbar: 30px
    statusbar: 22px
    status-pane: 16px
    panel-title: 22px
    dialog-title: 28px
    dialog-button-min: 72px
    row: 22px
    table-header: 24px
    menu-item: 22px
    menu-min-width: 180px
    tab: 24px
    tree-row: 19px
    tree-indent: 16px
    tree-box: 9px
    checkbox: 13px
    scrollbar: 12px
    splitter: 5px
    window-button: 40px
  rounded:
    none: 0px
    round: 9999px
  borders:
    width: 1px
    focus-offset: -3px
  shadows:
    raised: "2px 2px 4px 0px #0000002e"
    dialog: "3px 3px 6px 0px #00000038"
    page: "2px 2px 0px 0px #00000059"
  motion:
    duration-none: 0ms
    duration-fast: 100ms
themes:
  brand-compositor:
    description: "앱 브랜드 파랑 #3b74f2 - sh-compositor·file-converter·pdf-editor 의 accent"
    tokens:
      color-accent: "#336ef1"
      color-accent-hover: "#2c5cd9"
      color-accent-pressed: "#2149b3"
      color-accent-subtle: "#eef3fe"
  dark:
    description: 다크 - sh-messenger 다크 팔레트. 클래식 기본은 라이트, 어두운 작업실·야간용
    tokens:
      color-accent: "#3c71df"
      color-accent-hover: "#4f80e8"
      color-accent-pressed: "#2f5fc4"
      color-accent-subtle: "#263651"
      color-accent-subtle-hover: "#2d4063"
      color-hover-edge: "#6fa3ff"
      color-canvas: "#2a2c32"
      color-sunken: "#212328"
      color-hover: "#33353c"
      color-border: "#3a3d45"
      color-border-strong: "#7a808b"
      color-grid: "#3a3d45"
      color-text: "#dde0e5"
      color-text-secondary: "#a0a6b1"
      color-text-muted: "#9098a5"
      color-text-disabled: "#6b717c"
      color-link: "#6fa3ff"
      color-danger: "#f5686c"
      color-danger-subtle: "#3d2326"
      color-danger-border: "#7a3236"
      color-success: "#4cc47a"
      color-success-subtle: "#1f3327"
      color-warning: "#e3b341"
      color-warning-subtle: "#3a3120"
      color-scrim: "#000000a6"
      color-control-top: "#3a3d45"
      color-control-bottom: "#2a2c32"
      color-control-pressed: "#212328"
      color-control-border: "#7a808b"
      color-chrome-frame: "#17181c"
      color-chrome-menubar-top: "#33353c"
      color-chrome-menubar-bottom: "#2a2c32"
      color-chrome-toolbar-light: "#33353c"
      color-chrome-toolbar-face: "#2a2c32"
      color-chrome-toolbar-row2-bottom: "#26282d"
      color-chrome-toolbar-hairline: "#3a3d45"
      color-chrome-toolbar-edge: "#5e636d"
      color-chrome-pressed: "#1c1d21"
      color-chrome-pressed-light: "#26282d"
      color-chrome-separator: "#3a3d45"
      color-chrome-status-top: "#3a3d45"
      color-chrome-status-light: "#2a2c32"
      color-chrome-status-face: "#212328"
      color-chrome-tab-active: "#33353c"
      color-chrome-tab-divider: "#3a3d45"
      color-tree-line: "#5e636d"
      shadow-raised: "2px 2px 4px 0px #00000080"
      shadow-dialog: "3px 3px 6px 0px #00000099"
      gradient-chrome: "linear-gradient(to bottom, #33353c 0%, #2a2c32 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #33353c 0%, #2a2c32 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #2a2c32 0%, #26282d 100%)"
      gradient-status: "linear-gradient(to bottom, #2a2c32 0%, #212328 100%)"
      gradient-pressed: "linear-gradient(to bottom, #26282d 0%, #1c1d21 100%)"
      gradient-bevel: "linear-gradient(to bottom, #3a3d45 0%, #2a2c32 100%)"
  pacsplus:
    description: PACSPLUS Viewer 하늘색 - 의료 영상 뷰어 계열 (remote-assist 실측)
    tokens:
      color-accent: "#0062df"
      color-accent-hover: "#1375ec"
      color-accent-pressed: "#003597"
      color-border-strong: "#707070"
      color-text: "#000000"
      color-text-secondary: "#565d6a"
      color-text-disabled: "#8e929b"
      color-control-bottom: "#dddddd"
      color-control-border: "#707070"
      color-chrome-frame: "#a0a0a0"
      color-chrome-menubar-top: "#bee1ff"
      color-chrome-menubar-bottom: "#bee1ff"
      color-chrome-toolbar-light: "#bee1ff"
      color-chrome-toolbar-face: "#bee1ff"
      color-chrome-toolbar-row2-bottom: "#bee1ff"
      color-chrome-toolbar-hairline: "#a0a0a0"
      color-chrome-toolbar-edge: "#707070"
      color-chrome-pressed: "#dddddd"
      color-chrome-pressed-light: "#f0f0f0"
      color-chrome-separator: "#a0a0a0"
      color-chrome-status-top: "#a0a0a0"
      color-chrome-status-light: "#bee1ff"
      color-chrome-status-face: "#bee1ff"
      color-chrome-tab-active: "#31adff"
      color-chrome-tab-divider: "#a0a0a0"
      color-stage-image: "#000000"
      gradient-chrome: "linear-gradient(to bottom, #bee1ff 0%, #bee1ff 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #bee1ff 0%, #bee1ff 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #bee1ff 100%)"
      gradient-status: "linear-gradient(to bottom, #bee1ff 0%, #bee1ff 100%)"
      gradient-pressed: "linear-gradient(to bottom, #f0f0f0 0%, #dddddd 100%)"
      gradient-bevel: "linear-gradient(to bottom, #ffffff 0%, #dddddd 100%)"
      font-family-ui: 굴림, Gulim, 'Malgun Gothic', '맑은 고딕', 'Apple SD Gothic Neo', sans-serif
  skin-blue:
    description: DEXT5 파랑 스킨 - sh-web-editor·sh-compositor 기본이던 크롬 색 (DEXT5 3.5 blue 실측)
    tokens:
      color-chrome-frame: "#a1abb9"
      color-chrome-menubar-top: "#edf2f6"
      color-chrome-menubar-bottom: "#d9e1ec"
      color-chrome-toolbar-face: "#e6edf6"
      color-chrome-toolbar-row2-bottom: "#ecf1f7"
      color-chrome-toolbar-hairline: "#bbc5d4"
      color-chrome-toolbar-edge: "#afb6c6"
      color-chrome-pressed: "#d3dbe7"
      color-chrome-pressed-light: "#eff1f5"
      color-chrome-separator: "#c5ccd9"
      color-chrome-tab-active: "#d7dde9"
      color-chrome-tab-divider: "#dbdbdb"
      gradient-chrome: "linear-gradient(to bottom, #edf2f6 0%, #d9e1ec 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #fafbff 0%, #e6edf6 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #ecf1f7 100%)"
      gradient-pressed: "linear-gradient(to bottom, #eff1f5 0%, #d3dbe7 100%)"
  skin-brown:
    description: DEXT5 갈색 스킨 - 크롬 색만 교체 (sh-web-editor skins.css 실측)
    tokens:
      color-chrome-frame: "#cb9958"
      color-chrome-menubar-top: "#f7e2c1"
      color-chrome-menubar-bottom: "#e9bf7f"
      color-chrome-toolbar-light: "#fef8ea"
      color-chrome-toolbar-face: "#e2cba3"
      color-chrome-toolbar-row2-bottom: "#e4cea8"
      color-chrome-toolbar-hairline: "#ddae70"
      color-chrome-toolbar-edge: "#cb9958"
      color-chrome-pressed: "#d6b884"
      color-chrome-pressed-light: "#f8f4eb"
      color-chrome-separator: "#dcad70"
      color-chrome-status-top: "#e1cc99"
      color-chrome-status-light: "#fff8ec"
      color-chrome-status-face: "#fff6e7"
      color-chrome-tab-active: "#e8d5b0"
      color-chrome-tab-divider: "#cb9958"
      gradient-chrome: "linear-gradient(to bottom, #f7e2c1 0%, #e9bf7f 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #fef8ea 0%, #e2cba3 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #e4cea8 100%)"
      gradient-status: "linear-gradient(to bottom, #fff8ec 0%, #fff6e7 100%)"
      gradient-pressed: "linear-gradient(to bottom, #f8f4eb 0%, #d6b884 100%)"
  skin-darkgray:
    description: DEXT5 진회색 스킨 - 크롬 색만 교체 (sh-web-editor skins.css 실측)
    tokens:
      color-chrome-frame: "#7d7d7d"
      color-chrome-menubar-top: "#bbbbbb"
      color-chrome-menubar-bottom: "#969696"
      color-chrome-toolbar-light: "#e8e8e8"
      color-chrome-toolbar-face: "#bababa"
      color-chrome-toolbar-row2-bottom: "#b0aeae"
      color-chrome-toolbar-hairline: "#929292"
      color-chrome-toolbar-edge: "#7d7d7d"
      color-chrome-pressed: "#b8b8b8"
      color-chrome-pressed-light: "#f4f4f4"
      color-chrome-separator: "#969390"
      color-chrome-status-top: "#c8c8c8"
      color-chrome-status-light: "#f5f5f5"
      color-chrome-status-face: "#ebebeb"
      color-chrome-tab-active: "#c1c1c1"
      color-chrome-tab-divider: "#7d7d7d"
      gradient-chrome: "linear-gradient(to bottom, #bbbbbb 0%, #969696 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #e8e8e8 0%, #bababa 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #b0aeae 100%)"
      gradient-status: "linear-gradient(to bottom, #f5f5f5 0%, #ebebeb 100%)"
      gradient-pressed: "linear-gradient(to bottom, #f4f4f4 0%, #b8b8b8 100%)"
  skin-gold:
    description: DEXT5 금색 스킨 - 크롬 색만 교체 (sh-web-editor skins.css 실측)
    tokens:
      color-chrome-frame: "#c9be7d"
      color-chrome-menubar-top: "#f3eed1"
      color-chrome-menubar-bottom: "#dad2a1"
      color-chrome-toolbar-light: "#fefce9"
      color-chrome-toolbar-face: "#e8e1b4"
      color-chrome-toolbar-row2-bottom: "#e8e1b4"
      color-chrome-toolbar-hairline: "#cfc527"
      color-chrome-toolbar-edge: "#c9be7d"
      color-chrome-pressed: "#d8cd8a"
      color-chrome-pressed-light: "#f9f7e0"
      color-chrome-separator: "#cfc58b"
      color-chrome-status-top: "#ded395"
      color-chrome-status-light: "#f3efd1"
      color-chrome-status-face: "#f6f2da"
      color-chrome-tab-active: "#f6edba"
      color-chrome-tab-divider: "#c9be7d"
      gradient-chrome: "linear-gradient(to bottom, #f3eed1 0%, #dad2a1 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #fefce9 0%, #e8e1b4 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #e8e1b4 100%)"
      gradient-status: "linear-gradient(to bottom, #f3efd1 0%, #f6f2da 100%)"
      gradient-pressed: "linear-gradient(to bottom, #f9f7e0 0%, #d8cd8a 100%)"
  skin-green:
    description: DEXT5 초록 스킨 - 크롬 색만 교체 (sh-web-editor skins.css 실측)
    tokens:
      color-chrome-frame: "#98c331"
      color-chrome-menubar-top: "#eafbc5"
      color-chrome-menubar-bottom: "#c5e282"
      color-chrome-toolbar-light: "#f7fee4"
      color-chrome-toolbar-face: "#d1ed8f"
      color-chrome-toolbar-row2-bottom: "#d1ed8f"
      color-chrome-toolbar-hairline: "#b0db49"
      color-chrome-toolbar-edge: "#98c331"
      color-chrome-pressed: "#c1e272"
      color-chrome-pressed-light: "#f4fae8"
      color-chrome-separator: "#b0db4a"
      color-chrome-status-top: "#b5e249"
      color-chrome-status-light: "#f2fade"
      color-chrome-status-face: "#e8f6c6"
      color-chrome-tab-active: "#e1f3b5"
      color-chrome-tab-divider: "#98c331"
      gradient-chrome: "linear-gradient(to bottom, #eafbc5 0%, #c5e282 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #f7fee4 0%, #d1ed8f 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #d1ed8f 100%)"
      gradient-status: "linear-gradient(to bottom, #f2fade 0%, #e8f6c6 100%)"
      gradient-pressed: "linear-gradient(to bottom, #f4fae8 0%, #c1e272 100%)"
  skin-orange:
    description: DEXT5 주황 스킨 - 크롬 색만 교체 (sh-web-editor skins.css 실측)
    tokens:
      color-chrome-frame: "#ffa52f"
      color-chrome-menubar-top: "#ffe8bd"
      color-chrome-menubar-bottom: "#ffbb50"
      color-chrome-toolbar-light: "#fff7e9"
      color-chrome-toolbar-face: "#ffce89"
      color-chrome-toolbar-row2-bottom: "#ffcc85"
      color-chrome-toolbar-hairline: "#ffb452"
      color-chrome-toolbar-edge: "#ffa52f"
      color-chrome-pressed: "#ffc679"
      color-chrome-pressed-light: "#fff6ea"
      color-chrome-separator: "#ffb34f"
      color-chrome-status-top: "#ffbf6b"
      color-chrome-status-light: "#fdf5e7"
      color-chrome-status-face: "#fbe9cc"
      color-chrome-tab-active: "#ffd49d"
      color-chrome-tab-divider: "#ffa52f"
      gradient-chrome: "linear-gradient(to bottom, #ffe8bd 0%, #ffbb50 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #fff7e9 0%, #ffce89 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #ffcc85 100%)"
      gradient-status: "linear-gradient(to bottom, #fdf5e7 0%, #fbe9cc 100%)"
      gradient-pressed: "linear-gradient(to bottom, #fff6ea 0%, #ffc679 100%)"
  skin-pink:
    description: DEXT5 분홍 스킨 - 크롬 색만 교체 (sh-web-editor skins.css 실측)
    tokens:
      color-chrome-frame: "#d5a8d5"
      color-chrome-menubar-top: "#fcecfb"
      color-chrome-menubar-bottom: "#f0c6f0"
      color-chrome-toolbar-light: "#fef8fe"
      color-chrome-toolbar-face: "#f8def8"
      color-chrome-toolbar-row2-bottom: "#f8def8"
      color-chrome-toolbar-hairline: "#dfbcdf"
      color-chrome-toolbar-edge: "#d5a8d5"
      color-chrome-pressed: "#e6bbe6"
      color-chrome-pressed-light: "#f4e4f3"
      color-chrome-separator: "#dfbcdf"
      color-chrome-status-top: "#e7c4e7"
      color-chrome-status-light: "#f9f1f8"
      color-chrome-status-face: "#fcf6fa"
      color-chrome-tab-active: "#f2deee"
      color-chrome-tab-divider: "#d5a8d5"
      gradient-chrome: "linear-gradient(to bottom, #fcecfb 0%, #f0c6f0 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #fef8fe 0%, #f8def8 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #f8def8 100%)"
      gradient-status: "linear-gradient(to bottom, #f9f1f8 0%, #fcf6fa 100%)"
      gradient-pressed: "linear-gradient(to bottom, #f4e4f3 0%, #e6bbe6 100%)"
  skin-purple:
    description: DEXT5 보라 스킨 - 크롬 색만 교체 (sh-web-editor skins.css 실측)
    tokens:
      color-chrome-frame: "#ae9bd5"
      color-chrome-menubar-top: "#f3ecff"
      color-chrome-menubar-bottom: "#d8c9f2"
      color-chrome-toolbar-light: "#fbfaff"
      color-chrome-toolbar-face: "#e4daf7"
      color-chrome-toolbar-row2-bottom: "#ddd0f1"
      color-chrome-toolbar-hairline: "#c5b3e7"
      color-chrome-toolbar-edge: "#b5a2da"
      color-chrome-pressed: "#ded3f1"
      color-chrome-pressed-light: "#faf8fd"
      color-chrome-separator: "#b5a3d9"
      color-chrome-status-top: "#ccb8ec"
      color-chrome-status-light: "#f2eef6"
      color-chrome-status-face: "#f1e8f6"
      color-chrome-tab-active: "#e1d6f3"
      color-chrome-tab-divider: "#ae9bd5"
      gradient-chrome: "linear-gradient(to bottom, #f3ecff 0%, #d8c9f2 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #fbfaff 0%, #e4daf7 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #ddd0f1 100%)"
      gradient-status: "linear-gradient(to bottom, #f2eef6 0%, #f1e8f6 100%)"
      gradient-pressed: "linear-gradient(to bottom, #faf8fd 0%, #ded3f1 100%)"
  skin-red:
    description: DEXT5 빨강 스킨 - 크롬 색만 교체 (sh-web-editor skins.css 실측)
    tokens:
      color-chrome-frame: "#eb644e"
      color-chrome-menubar-top: "#ffd6d3"
      color-chrome-menubar-bottom: "#ff968c"
      color-chrome-toolbar-light: "#ffeaea"
      color-chrome-toolbar-face: "#ffc0b9"
      color-chrome-toolbar-row2-bottom: "#febbb4"
      color-chrome-toolbar-hairline: "#ff8f87"
      color-chrome-toolbar-edge: "#f96c55"
      color-chrome-pressed: "#ffaea6"
      color-chrome-pressed-light: "#fff2f1"
      color-chrome-separator: "#ff8f87"
      color-chrome-status-top: "#ffbab5"
      color-chrome-status-light: "#fff2ec"
      color-chrome-status-face: "#ffefe7"
      color-chrome-tab-active: "#ffd2cc"
      color-chrome-tab-divider: "#eb644e"
      gradient-chrome: "linear-gradient(to bottom, #ffd6d3 0%, #ff968c 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #ffeaea 0%, #ffc0b9 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #febbb4 100%)"
      gradient-status: "linear-gradient(to bottom, #fff2ec 0%, #ffefe7 100%)"
      gradient-pressed: "linear-gradient(to bottom, #fff2f1 0%, #ffaea6 100%)"
  skin-silver:
    description: DEXT5 은색 스킨 - 크롬 색만 교체 (sh-web-editor skins.css 실측)
    tokens:
      color-chrome-frame: "#acaba7"
      color-chrome-menubar-top: "#ebebe8"
      color-chrome-menubar-bottom: "#c8c7c1"
      color-chrome-toolbar-light: "#f5f5f5"
      color-chrome-toolbar-face: "#d6d5cf"
      color-chrome-toolbar-row2-bottom: "#d6d5cf"
      color-chrome-toolbar-hairline: "#b7b6b1"
      color-chrome-toolbar-edge: "#acaba7"
      color-chrome-pressed: "#bab8ad"
      color-chrome-pressed-light: "#ebeae6"
      color-chrome-separator: "#b7b6b1"
      color-chrome-tab-active: "#dbdad4"
      color-chrome-tab-divider: "#acaba7"
      gradient-chrome: "linear-gradient(to bottom, #ebebe8 0%, #c8c7c1 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #f5f5f5 0%, #d6d5cf 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #d6d5cf 100%)"
      gradient-pressed: "linear-gradient(to bottom, #ebeae6 0%, #bab8ad 100%)"
  skin-white:
    description: DEXT5 흰색 스킨 - 크롬 색만 교체 (sh-web-editor skins.css 실측)
    tokens:
      color-chrome-frame: "#b1b2b4"
      color-chrome-menubar-top: "#ffffff"
      color-chrome-menubar-bottom: "#f3f3f3"
      color-chrome-toolbar-light: "#ffffff"
      color-chrome-toolbar-face: "#ffffff"
      color-chrome-toolbar-row2-bottom: "#ffffff"
      color-chrome-toolbar-hairline: "#b1b2b4"
      color-chrome-toolbar-edge: "#b1b2b4"
      color-chrome-pressed: "#f6f6f6"
      color-chrome-pressed-light: "#fefefe"
      color-chrome-separator: "#b7b8ba"
      color-chrome-status-light: "#f3f3f3"
      color-chrome-status-face: "#f3f3f3"
      color-chrome-tab-active: "#ffffff"
      color-chrome-tab-divider: "#b1b2b4"
      gradient-chrome: "linear-gradient(to bottom, #ffffff 0%, #f3f3f3 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #ffffff 0%, #ffffff 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #ffffff 100%)"
      gradient-status: "linear-gradient(to bottom, #f3f3f3 0%, #f3f3f3 100%)"
      gradient-pressed: "linear-gradient(to bottom, #fefefe 0%, #f6f6f6 100%)"
  skin-yellow:
    description: DEXT5 노랑 스킨 - 크롬 색만 교체 (sh-web-editor skins.css 실측)
    tokens:
      color-chrome-frame: "#cfc700"
      color-chrome-menubar-top: "#fdfed8"
      color-chrome-menubar-bottom: "#e6de6e"
      color-chrome-toolbar-light: "#fefee9"
      color-chrome-toolbar-face: "#f3ee96"
      color-chrome-toolbar-row2-bottom: "#f7f07b"
      color-chrome-toolbar-hairline: "#dcd400"
      color-chrome-toolbar-edge: "#cfc700"
      color-chrome-pressed: "#f1ea8d"
      color-chrome-pressed-light: "#fdfced"
      color-chrome-separator: "#dad20b"
      color-chrome-status-top: "#e6de1b"
      color-chrome-status-light: "#fdfde7"
      color-chrome-status-face: "#fbfbcc"
      color-chrome-tab-active: "#ebe486"
      color-chrome-tab-divider: "#d8d003"
      gradient-chrome: "linear-gradient(to bottom, #fdfed8 0%, #e6de6e 100%)"
      gradient-toolbar: "linear-gradient(to bottom, #fefee9 0%, #f3ee96 100%)"
      gradient-toolbar2: "linear-gradient(to bottom, #ffffff 0%, #f7f07b 100%)"
      gradient-status: "linear-gradient(to bottom, #fdfde7 0%, #fbfbcc 100%)"
      gradient-pressed: "linear-gradient(to bottom, #fdfced 0%, #f1ea8d 100%)"
  touch:
    description: 터치 밀도 - 환자용 화면·coarse 포인터. 색은 그대로, 크기만 키운다 (sh-econsent .touch, pdf-editor coarse)
    tokens:
      size-control-sm: 40px
      size-control-md: 48px
      size-control-lg: 52px
      size-tool-button: 48px
      size-icon: 24px
      size-toolbar: 56px
      size-statusbar: 28px
      size-row: 45px
      size-menu-item: 40px
      size-tab: 40px
      size-tree-row: 32px
      size-checkbox: 24px
      size-scrollbar: 16px
      size-splitter: 12px
      font-size-caption: 13px
      font-size-body: 16px
      font-size-emphasis: 17px
      font-size-title: 18px
---

# SH Classic - 디자인 계약

> 이 문서는 **AI 에이전트와 사람이 함께 따르는 UI 계약**이다. 값은 위 머리말의 `tokens:` 와 `design-tokens/`
> 생성 파일에서만 가져온다. 화면 코드에 hex·px 리터럴을 새로 쓰지 않는다.
> 머리말의 `tokens:`·`themes:` 는 sh-design-system 빌드가 생성한다. 손으로 고치지 않는다.

## 1. Visual Theme & Atmosphere

옛 Windows 업무 프로그램처럼 **사각사각하고 촘촘한** 화면이다. 2000년대 국산 업무용 소프트웨어(DEXT5 에디터,
PACS 뷰어, 메신저 PC 판)의 문법을 지금 기술로 다시 만든다.

- 반경 0, 모든 선 1px, 맑은 고딕 12px, 컨트롤 높이 24px.
- 크롬(메뉴바·툴바·상태 줄)은 얕은 세로 그라데이션 띠. 버튼은 흰색에서 회색으로 내려가는 베벨.
- 색은 아낀다. 크롬은 회색·옅은 파랑, 채도 있는 색은 주 동작·선택·포커스와 hover 테두리에만.
- 기능은 메뉴에서 찾는다. 툴바·버튼은 메뉴의 지름길이다.
- 웹처럼 넉넉한 여백, 둥근 카드, 큰 그림자, 히어로 영역은 이 시스템에 없다.

사용자 정의 (2026-09-05): "옛스러우면서 사각사각하고 컴팩트한 UI". (2026-09-28): "밝은 카드형 대시보드나 큰
둥근 버튼으로 재해석하지 않는다. 상단 메뉴·탭·베벨 버튼·조밀한 표·셀렉트박스/드롭다운."

## 2. Color & surface roles

| 역할 | 토큰 | 쓰는 곳 |
|---|---|---|
| 흰 면 | `--sh-color-canvas` | 입력·표·목록·대화상자 본문·활성 탭·메뉴 판 |
| 앱 바탕 | `--sh-color-sunken` | 창 바탕, 사이드바, 비활성 입력 면 |
| hover 면 | `--sh-color-hover` | 목록·표 행, 트리 라벨 |
| 선택 면 | `--sh-color-accent-subtle` | 선택 행, 선택 라벨, 켜진 세그먼트. 글자는 진한 색 그대로 |
| 강조 | `--sh-color-accent` | 주 버튼 채움, 입력 포커스 테두리, 진행 막대. **배지·성공 표시에 재사용 금지** |
| hover 테두리 | `--sh-color-hover-edge` | 베벨·도구 버튼·입력·탭의 hover 1px 테두리. 크롬에서 유일한 채도 |
| 글자 | `--sh-color-text` · `--sh-color-text-secondary` · `--sh-color-text-muted` · `--sh-color-text-disabled` | 본문 / 보조 라벨 / 단축키·설명 / 비활성 |
| 선 | `--sh-color-border` · `--sh-color-border-strong` · `--sh-color-grid` · `--sh-color-chrome-frame` | 안쪽 헤어라인 / 입력·메뉴 판 / 표 격자 / 패널·창 테두리 |
| 베벨 | `--sh-color-control-top` 에서 `--sh-color-control-bottom` 으로, 테두리 `--sh-color-control-border`, 눌림 `--sh-color-control-pressed` | 버튼·표 머리글·패널 제목 띠 |
| 크롬 | `--sh-color-chrome-*` (16개) | 메뉴바·툴바·상태 줄·탭. **스킨 테마가 이 그룹만 바꾼다** |
| 의미 | danger · success · warning (+ `-subtle`) | 삭제·오류 / 완료 / 주의. 툴팁 면은 `--sh-color-warning-subtle` |
| 스테이지 | `--sh-color-stage-image` · `--sh-color-stage-document` · `--sh-color-stage-viewer` | 이미지 보기 / 종이 편집 / 작성 뷰어의 바탕 |

- 라이트 테마에서 본문에 순검정(#000)을 쓰지 않는다. `--sh-color-text` 를 쓴다.
- 대비 기준은 `tokens/contrast.json` 이 모든 테마에서 강제한다. 본문 글자 4.5:1, 비텍스트 표시 3:1.

## 3. Typography & font evidence

| 역할 | 토큰 | 값 |
|---|---|---|
| UI 글꼴 | `--sh-font-family-ui` | 맑은 고딕, Apple SD Gothic Neo, Noto Sans CJK KR, Noto Sans KR 순 (0.1.2 부터, ADR-0004) |
| Avalonia/Skia | `--sh-font-family-ui-skia` | UI 글꼴과 같은 값. 0.1.1 까지 쓰던 이름을 호환용으로 남긴다 |
| 편집 콘텐츠 | `--sh-font-family-content` | 굴림 (문서·에디터 본문) |
| 고정폭 | `--sh-font-family-mono` | Cascadia Mono, Consolas, D2Coding 순 |

크기는 다섯 단계만 쓴다: caption 11 · **body 12 (기본)** · emphasis 13 · title 14 · heading 16.
굵기는 400 · 600(버튼) · 700(제목·legend, 상한). 줄 높이는 1.2 / 1.3 / 1.45.

- 크롬 글자는 14px 를 넘지 않는다. 16px 는 문서·안내 페이지 제목에만.
- 글자 크기는 정수 px 만. 11.5px 같은 값은 힌팅이 흐트러져 글자가 흐려진다.
- 눈금자 숫자·배지 같은 작은 표시 글자도 **10px 미만으로 쓰지 않고**, 돋움으로 그리지 않는다(작은 크기에서 비트맵 글리프라 깨진다 —
  SH Form Designer 눈금자 8px 돋움, 2026-12-01). 실측: 한글 2024 리본 라벨은 맑은 고딕 12px(body 와 같음), 눈금자 숫자 9~10px.
- Avalonia 앱은 12 이상을 쓴다 — 글자 힌팅 기본값이 Full(작은 글자를 픽셀 격자에 맞춤). 11.3 은 힌팅을 조절할 수 없다.
- 크롬 글자의 굵게는 실제 굵은 글꼴(맑은 고딕 Bold)로만 그린다. 굵은 글꼴이 없는 돋움·굴림을 UI 글꼴로 쓰지 않는다.
  흉내 낸 굵게는 12px 에서 획이 번진다. 다만 `font-synthesis` 를 전역으로 끄지 않는다: 굴림 본문(`--sh-font-family-content`)의
  사용자 굵게가 사라진다.
- `letter-spacing`·대문자 변환을 쓰지 않는다. 글꼴 스무딩(`-webkit-font-smoothing`)을 건드리지 않는다.
- 숫자 열(크기·시간·좌표)은 `font-variant-numeric: tabular-nums`.
- 한국어 본문은 `word-break: keep-all`. 크롬 라벨은 줄바꿈하지 않는다(`nowrap` + 말줄임).

## 4. Components

모든 부품은 **반경 0, 1px 선, 12px 글자**다. 상태 다섯 가지(기본·hover·눌림·포커스·비활성)와 해당하면 선택/켜짐을
모두 그린다. 쇼케이스 `showcase/index.html` 이 각 상태의 기준 화면이다.

### 4.1 버튼

| 종류 | 기본 | hover | 눌림 | 비활성 |
|---|---|---|---|---|
| 기본(베벨) | `--sh-gradient-bevel` 면, 1px `--sh-color-control-border`, 글자 600 | 흰 면 + 1px `--sh-color-hover-edge` | `--sh-color-control-pressed` 단색(오목) | 면 `--sh-color-sunken`, 테두리 `--sh-color-border`, 글자 `--sh-color-text-disabled` |
| 주(primary) | `--sh-color-accent` 채움, 1px `--sh-color-accent-pressed`, 흰 글자 | `--sh-color-accent-hover` | `--sh-color-accent-pressed` | 면 `--sh-color-control-bottom`, 글자 비활성 |
| 위험(외곽선) | 베벨 면 + 글자 `--sh-color-danger` + 테두리 `--sh-color-danger-border` | 면 `--sh-color-danger-subtle`, 테두리 `--sh-color-danger` | 눌림 면 | 기본과 같음 |
| 위험(채움) | `--sh-color-danger` 채움 + 흰 글자 | 조금 어둡게 | - | - |

- 높이 24 (`--sh-size-control-md`), 좌우 패딩 12, 작은 버튼 22. 대화상자 버튼 최소 폭 72.
- **주 버튼은 한 화면·한 대화상자에 하나.** 버튼 순서는 보조 다음에 주. 위험 동작이 주이면 맨 오른쪽.
- 삭제류 버튼은 빨강 외곽선. 되돌릴 수 없는 확인 대화상자의 주 버튼만 빨강 채움.
- 로딩 중에는 폭을 유지하고 라벨 자리에 12px 스피너.

### 4.2 도구 버튼·툴바

- 툴바 높이 30, 면 `--sh-gradient-toolbar`, 아래 1px `--sh-color-chrome-toolbar-hairline`. 두 번째 줄(옵션 바)은 `--sh-gradient-toolbar2`.
- 도구 버튼 24×24, 아이콘 16. 평소 투명 면·투명 테두리. hover = 흰 면 + 1px hover-edge.
  눌림·켜짐 = `--sh-gradient-pressed` 면 + 1px `--sh-color-chrome-toolbar-edge`. 비활성 = 아이콘 불투명도 0.35.
- 라벨이 있는 도구 버튼은 아이콘 16 + 12px 라벨을 가로로. 데스크톱 툴바에서 라벨 없는 아이콘 버튼은 툴팁 필수.
- 구분선은 1px `--sh-color-chrome-separator` 단선, 높이 18, 좌우 여백 4. 흰 하이라이트를 붙이지 않는다 (2026-09-08 실측).
- 툴바 안의 글자·입력·콤보·버튼은 **모두 세로 가운데, 높이 24 한 줄**로 맞춘다 (2026-10-01).
- 넘치면 오른쪽 `»` 버튼이 남은 항목을 펼친다.

### 4.3 메뉴바·드롭다운·컨텍스트 메뉴

- 메뉴바 높이 22, 면 `--sh-gradient-chrome`, 아래 1px frame. 제목 12px, 좌우 패딩 8.
  제목 hover·열림 = 흰 면 + 1px frame 테두리. 열린 상태에서 옆 제목에 올리면 그 메뉴로 바뀐다. Alt 로 첫 메뉴.
- 메뉴 판: 흰 면, 1px `--sh-color-border-strong`, `--sh-shadow-raised`, 위아래 패딩 2, 최소 폭 180.
- 항목 높이 22, 왼쪽 16px 체크·아이콘 열, 오른쪽에 단축키(11px muted), 하위 메뉴는 ▸.
  hover = `--sh-color-chrome-toolbar-face` 면. 비활성 = 글자 `--sh-color-text-disabled`. 구분선 1px `--sh-color-border`.
- 컨텍스트(우클릭) 메뉴도 같은 부품이다. 호버로만 드러나는 보조 아이콘 대신 우클릭 메뉴에 넣는다.
- 화면 밖으로 나가면 안쪽·위로 연다. Esc·바깥 클릭·창 크기 변경에 닫는다. ↑↓ Home End Enter.
- **모든 기능은 메뉴에도 있다.** 툴바·패널 버튼에만 있는 기능을 만들지 않는다. 단축키는 메뉴 오른쪽에 적는다.

### 4.4 탭

- 높이 24 고정. 활성 = 흰 면 + 1px frame 테두리(아래선 없음, 본문과 이어짐), 글자 `--sh-color-text`.
  비활성 = `--sh-gradient-status` 면, 글자 `--sh-color-text-secondary`. hover 테두리 hover-edge.
- **선택해도 크기·굵기가 변하지 않는다. 면과 글자 색만 바뀐다** (2026-10-01 "커지는 탭이 어색하다").
  밑줄 indicator 를 쓰지 않는다.
- 탭을 바꿔도 대화상자 크기는 고정한다(가장 큰 탭 기준).
- 문서 탭 닫기 버튼 15×15, 가는 ✕, hover 시 danger 채움 + 흰 ✕. 수정됨 표시는 6px accent 점(유일한 원형).

### 4.5 입력·콤보·날짜

- 높이 24, 흰 면, 1px `--sh-color-border-strong`, 좌우 패딩 4, 12px. hover 테두리 hover-edge.
  포커스 = 테두리만 `--sh-color-accent` (바깥 링 없음). 오류 = 테두리·도움말 danger. 비활성 = 면 sunken, 글자 muted.
- 콤보: 같은 상자 + 오른쪽 7×4 삼각형. 목록 판은 메뉴 판과 같고 항목 22, hover `--sh-color-hover`, 현재 값 `--sh-color-accent-subtle`.
- 라벨은 왼쪽 열(같은 x 에서 컨트롤 시작) 또는 위 4px. 숫자 스피너 화살표는 숨긴다.
- 날짜는 입력칸 + 달력 아이콘 버튼. 숫자만 쳐도 하이픈을 넣는다. Fluent CalendarDatePicker 를 쓰지 않는다.

### 4.6 체크박스·라디오·세그먼트

- 체크박스 13×13, 흰 면, 1px border-strong, **체크 = 진한 글자색 ✓** (accent 채움 아님). 중간 상태 = 7×7 사각. hover 테두리 hover-edge.
- 라디오 13×13 원 - 반경 예외. 선택 점은 글자색.
- 세그먼트: 1px border-strong 묶음, 항목 22, 베벨 면, 항목 사이 1px. 선택 = `--sh-color-accent-subtle` 면 + 진한 글자 + 600.

### 4.7 표·목록

- 바깥 1px frame, 격자 1px `--sh-color-grid`(가로·세로 모두), 행 22, 셀 패딩 0 4, 줄무늬 없음.
- 머리글 24, `--sh-gradient-bevel` 면, 오른쪽·아래 1px control-border, **보통 굵기**, 왼쪽 정렬.
- hover `--sh-color-hover`, 선택 `--sh-color-accent-subtle` + 글자 그대로. 표 안 체크박스 14.
- 셀은 줄바꿈하지 않는다. 숫자 열은 오른쪽 정렬 + tabular-nums.

### 4.8 트리 (클래식 연결선)

- 행 19, 들여쓰기 16, 단계마다 1px 점선 `--sh-color-tree-line` 세로줄 + 항목으로 꺾이는 가로 점선.
- 자식이 있으면 9×9 [+]/[-] 상자(흰 면, 1px `--sh-color-tree-box`, 기호 글자색).
- hover·선택은 **글자 라벨만** 칠한다(선택 = accent-subtle + 1px hover-edge). 행 전체를 칠하지 않는다.
- 폴더·사람 아이콘과 체크박스를 두지 않는다 (2026-10-01).

### 4.9 대화상자

- 흰 면, 1px frame, `--sh-shadow-dialog`, 덮개 `--sh-color-scrim`(검정 15%) 화면 전체.
- 제목 띠 28, `--sh-gradient-chrome`, 13px bold, 아래 1px frame. **제목 띠를 끌어 화면 어디로든 옮긴다.** 오른쪽 ✕.
- 본문 패딩 12. 섹션은 그룹 박스(fieldset 1px frame + 12px bold legend). 카드를 쓰지 않는다.
- 버튼 줄: `--sh-gradient-status` 면 + 위 1px border, 오른쪽 정렬, 간격 8, 최소 폭 72.
- Enter = 주 버튼, Esc = 취소. 파괴 확인 대화상자는 덮개 클릭으로 닫히지 않는다.

### 4.10 상태 줄

- 높이 22, `--sh-gradient-status`, 위 1px `--sh-color-chrome-status-top`. 칸 사이 2.
- 칸 = 오목: 높이 16, 패딩 0 6, 위·왼 1px status-top, 아래·오른 1px 흰색, 11px secondary, 말줄임.
- 진행은 상태 줄의 10px 막대(1px border-strong 테두리, accent 채움)로 보여 준다. 떠 있는 로딩 카드를 쓰지 않는다.

### 4.11 타이틀바 (프레임리스 앱)

- 높이 28, `--sh-gradient-chrome`, 아래 1px frame. 앱 아이콘 16 + 제목 12px bold + 문서명 secondary.
- 창 버튼 40×28, 글리프 10×10 1px. hover = toolbar-face 면, **닫기 hover = danger 채움 + 흰 글리프**.
- 타이틀바에 기능 버튼(검색·초대)을 두지 않는다. 그 아래 30px 도구 행으로.
- OS 둥근 창 모서리·Mica 를 끈다.

### 4.12 패널·사이드바·스플리터

- 패널 = 흰 면 + 1px frame + 제목 띠 22(`--sh-gradient-bevel`, 12px bold, 오른쪽 액션 슬롯). 카드 대신 이것.
- 사이드바는 sunken 면 + 오른쪽 1px frame, 폭 조절 핸들 5px(크롬 면).

### 4.13 툴팁·알림·칩·진행

- 툴팁: `--sh-color-warning-subtle` 면, 1px border-strong, 11px, 패딩 2 6, raised 그림자, **화살표 없음**, 400ms 지연, 마우스 전용.
- 알림 띠: 직각, 1px border-strong, 12px 한 줄, 아이콘 16. 토스트는 오른쪽 아래, 폭 320, 최대 3개.
- 칩: 높이 18, 11px, sunken 면 + 1px border-strong. 의미 칩은 `-subtle` 면 + 의미색 글자.
- 진행 막대 10px, 1px border-strong, accent 채움. 원형 스피너 14.

### 4.14 스크롤바

- 폭 12, 트랙 sunken + 안쪽 1px border, 엄지 `--sh-gradient-bevel` + 1px border-strong, hover 엄지 흰 면. 화살표 버튼 없음.
- WPF·Avalonia 는 같은 규격의 ScrollBar 스타일을 프로젝트에서 만든다.

## 5. Elevation

그림자는 세 가지뿐이고 짧고 옅다. 다른 곳에는 그림자가 없다.

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `--sh-shadow-raised` | 2px 2px 4px 18% | 메뉴·팝오버·툴팁·토스트 |
| `--sh-shadow-dialog` | 3px 3px 6px 22% | 대화상자 |
| `--sh-shadow-page` | 2px 2px 0 35% | 문서 스테이지 위 종이 |

높낮이는 그림자 대신 **베벨(볼록)과 오목 칸**으로 표현한다.

## 6. Imagery & illustration

일러스트·사진·장식 이미지를 쓰지 않는다. 이미지는 사용자의 콘텐츠(문서·의료 영상·사진)뿐이고,
`--sh-color-stage-*` 바탕 위에 보여 준다. 투명 영역은 어두운 체커(`checker-a`/`checker-b`).
제작자 얼굴 사진을 아이콘·인스톨러·UI 에 쓰지 않는다. 저작자 표기는 이름 텍스트로.

## 7. Iconography

**데스크톱 앱(리본·도구모음·트리)은 두 색 평면 아이콘이 기본이다** (0.1.3, 2026-12-01 — SH Form Designer·SH e-Consent 실적용).
가는 단색 선 아이콘(1.15px 회색)은 한글 2024 같은 사무용 프로그램 옆에서 "잘 안 보인다"는 피드백을 받았다.

- **격자·크기**: 16×16 격자(`--sh-size-icon`). 리본 큰 버튼은 같은 아이콘의 32×32 그림(`--sh-size-icon-large`)을 따로 그린다 —
  16 그림을 2배로 키우는 것은 정수 배율이라 괜찮지만, 24 같은 비정수 배율은 흐려진다.
- **픽셀 맞춤**: 1px 윤곽은 x.5 좌표(픽셀 가운데), 면의 가장자리는 정수 좌표. 작은 글자·화살표(PDF·B·U·fx·체크)는 픽셀 단위로 그린다.
  원·대각선은 어쩔 수 없이 부드럽게 보이므로 크게 쓰지 않는다. 겹친 면은 nonzero 채움(구멍 방지).
- **색**: `--sh-color-icon-*` 팔레트만. 색 면은 `-light` 또는 기본색, 윤곽은 같은 색의 `-dark`. 종이·문서 몸통은 `paper` 면 + `line` 윤곽,
  종이 안 글줄은 `line-light`, 글자 아이콘은 `ink`. 의미 색: 파랑 = 입력 컨트롤·문서 동작, 초록 = 추가·확인, 빨강 = 삭제·경고,
  보라 = 섹션·구조, 청록 = 데이터, 주황 = 계산·나누기, 노랑 = 강조·폴더.
- **상태**: 비활성은 불투명도 0.35~0.4(색은 그대로). 켜진 도구는 버튼 면(`accent-subtle`)으로 표시하고 아이콘 색은 바꾸지 않는다.
- 웹 문서·안내 페이지처럼 아이콘이 적은 화면은 16px 단색 선 아이콘(`currentColor`, 1~1.25px, crispEdges)을 써도 된다.
- 아이콘은 직접 그리거나 공개 라이선스(Lucide 등)에서 가져온다. 남의 제품 아이콘 이미지를 복사하지 않는다(모양·메타포 모두 clean-room).

## 8. Motion

- 이동·크기 애니메이션 없음(`--sh-motion-duration-none`). 메뉴·대화상자·툴팁은 즉시 나타난다.
- hover 색 전환만 `--sh-motion-duration-fast`(100ms) 허용. 물결(ripple) 효과 없음.
- `prefers-reduced-motion` 이면 모두 0ms.

## 9. Accessibility & locale

- 키보드 포커스 = **안쪽 1px 점선 사각형**(`outline: 1px dotted var(--sh-color-text); outline-offset: -3px`).
  주 버튼 위에서는 흰 점선. `outline: none` 만 쓰고 대체 표시를 안 하는 것은 금지.
- 입력의 포커스는 accent 테두리로 표시한다(점선 없음).
- 아이콘만 있는 버튼은 툴팁과 접근성 이름을 함께 단다.
- 한국어 UI. 영어 상수·기술 용어(WebSocket, null 등)를 사용자에게 보이지 않는다. 날짜 `YYYY-MM-DD`, 시간 24시간제.
- 터치 화면(환자용 서명·키오스크)은 `touch` 테마로 크기를 키운다. 데스크톱 규격을 손가락에 강제하지 않는다.

## 10. Voice & Tone

짧고 공손한 업무 문장. "저장했습니다", "파일을 열 수 없습니다. 파일이 다른 프로그램에서 열려 있는지 확인하세요."
처럼 무엇이 일어났고 무엇을 하면 되는지 말한다.

- 느낌표·이모지·영어 혼용 금지. 원인 없는 "오류가 발생했습니다" 금지.
- UI 문구에 em-dash, en-dash, 유니코드 화살표 같은 특수기호를 쓰지 않는다. 구분은 쉼표나 하이픈(-)으로.
- 버튼 라벨은 동사: 확인 · 취소 · 저장 · 열기 · 삭제. "예/아니오" 보다 동작 이름.

## 11. Brand Narrative

이성현이 병원 전산실에서 만드는 업무 도구들(전자동의서, 서식 디자이너, 원격 지원, PDF 편집기, 메신저, 이미지 편집기,
웹에디터)의 공통 얼굴이다. 사용자는 하루 종일 같은 화면을 보는 직원이고, 그들에게 익숙한 것은 오래된 Windows 업무
프로그램이다. 그래서 새로 배울 것 없이 바로 손이 가는 화면을 만든다. 화려함보다 밀도와 예측 가능성이 신뢰를 준다.

## 12. Principles

1. **밀도가 우선이다.** 12px · 24px 컨트롤 · 22px 행. 한 화면에 더 많이 보여 준다.
2. **모양은 사각, 선은 1px.** 반경과 큰 그림자로 위계를 만들지 않는다. 베벨·오목·선으로 만든다.
3. **색은 아낀다.** 채도는 주 동작·선택·포커스·hover 테두리에만.
4. **메뉴가 기준이다.** 모든 기능은 메뉴에서 찾을 수 있고, 툴바는 지름길이다.
5. **토큰만 쓴다.** 화면 코드에 hex·px 리터럴을 새로 쓰지 않는다. 필요한 값이 없으면 sh-design-system 에 토큰을 추가한다.
6. **변형은 테마로.** 스킨·브랜드색·터치 크기는 테마를 고른다. 베이스 계약을 프로젝트에서 바꾸지 않는다.

## 13. Personas

- **병원 원무·간호 직원**: 같은 서식과 목록을 하루 수백 번 다룬다. 키보드와 우클릭을 쓴다. 화면이 바뀌는 것을 싫어한다.
- **환자(서명 화면)**: 태블릿에서 한 번 서명한다. 큰 글자·큰 버튼(`touch` 테마)이 필요하다.
- **전산 담당자(작성자)**: 여러 앱을 만들고 유지한다. 앱끼리 같은 부품·같은 단축키이길 원한다.

## 14. States

| 상태 | 표현 |
|---|---|
| hover | 흰 면 + 1px hover-edge (버튼·도구·입력·탭) / hover 면 (목록·표·트리 라벨) / toolbar-face (메뉴 항목) |
| 눌림 | 베벨은 control-pressed 단색, 도구는 pressed 그라데이션 + toolbar-edge |
| 켜짐(토글) | 툴바: pressed 그라데이션 + toolbar-edge + accent-pressed 아이콘 / 세그먼트·리본: accent-subtle + 진한 글자 |
| 선택 | accent-subtle + 진한 글자. 강한 선택(메뉴 키보드 선택 등)만 accent 채움 + 흰 글자 |
| 포커스 | 안쪽 1px 점선 / 입력은 accent 테두리 |
| 비활성 | 글자 text-disabled, 아이콘 0.35, 면 sunken. 불투명도로 통째로 흐리게 하지 않는다 |
| 오류 | danger 테두리 + 아래 11px danger 문장 |
| 빈 상태 | 회색 12px 한 문장 + 할 수 있는 동작 버튼 하나. 일러스트 없음 |
| 로딩 | 상태 줄 진행 막대, 버튼은 폭 유지 스피너 |

## 15. Motion & Easing

8절과 같다. 곡선 토큰을 두지 않는다. 대화상자·메뉴·툴팁 등장 애니메이션이 없으므로 이징이 필요 없다.

## 16. Do's and Don'ts

**Do**

- 메뉴바 + 툴바 + 본문 + 상태 줄의 데스크톱 골격으로 시작한다.
- 패널은 제목 띠 + 1px 테두리, 섹션은 그룹 박스(fieldset)로 나눈다.
- 툴바 항목을 세로 가운데 24px 한 줄로 맞춘다.
- 테마(스킨·브랜드·터치)를 골라 변형한다. 베이스 값을 화면 코드에서 덮지 않는다.
- 새 화면을 만들면 쇼케이스 부품과 나란히 놓고 같은지 확인한다.

**Don't**

- 둥근 모서리, pill 칩, 둥근 아바타, 카드형 대시보드, 큰 여백, 히어로 영역.
- 크고 부드러운 그림자, 유리·블러, 크롬 밖 그라데이션, 큰 마케팅 헤딩.
- Fluent·Material 기본 모양 그대로 두기 (32px 체크박스, Mica, 물결 효과, 탭 밑줄).
- 탭 선택 시 글자 굵게·크게. 트리 행 전체 칠하기, 트리에 폴더 아이콘.
- 툴바·패널에만 있는 기능. 호버해야만 보이는 버튼.
- 14px 넘는 크롬 글자, 비정수 글자 크기, letter-spacing, 대문자 변환.
- 강조 파랑을 성공·배지에 재사용. 라이트 테마 본문에 순검정.
- 화면 코드의 hex·px 리터럴. 남의 제품 이미지·아이콘·CSS 복사(수치와 배치만 참고).
- UI 문구의 em-dash, 느낌표, 이모지, 영어 상수.

## 17. Project rules (sh-cs-archive)

이 절은 sh-cs-archive 가 sh-classic 위에 더한 규칙이다. 1~16절은 sh-design-system 이 소유하고 이 절은 프로젝트가 소유한다.
근거는 `docs/adr/0002-stack.md`, 구현은 `src/app/globals.css`. sh-design-system 을 갱신한 뒤에는 이 절이 남아 있는지 확인한다.

### 17.1 사용자 결정

- **역슬래시 글자 (2026-12-15)**: 맑은 고딕은 역슬래시(U+005C)를 ₩ 모양으로 그려 고정폭 글자의 `\` 와 다른 글자처럼 보인다. 이 한 글자만 `sh-backslash` 글꼴 면(`unicode-range: U+005C`, Segoe UI, Arial, Helvetica, DejaVu Sans 순)으로 그린다. UI 글꼴 목록은 `"sh-backslash", "Malgun Gothic", ...`. ADR-0006.
- **글자 한 단계 키우기 (2026-12-15)**: 피드백 "글씨가 조금 작다". sh-classic 글자 단계를 `:root` 에서 한 칸씩 올린다: caption 12, body 13, emphasis 14, title 15, heading 18 (원래 11/12/13/14/16). ADR-0004.
- **굵게 없음 (2026-12-15)**: 모든 글자 굵기 400. `--sh-font-weight-semibold`, `--sh-font-weight-bold` 를 regular 로 덮는다. 선택된 세그먼트, 패널 제목, 표 머리글, 제목(h1~h3)도 400. 강조는 `strong` 에 옅은 노란 바탕(`warning-subtle`). 16절 "베이스 값을 화면 코드에서 덮지 않는다"의 예외이며, e2e `기본 글꼴은 맑은 고딕이고 굵게가 없다` 가 검사한다.
- **기본 글꼴 맑은 고딕**: 토큰 기본값(`--sh-font-family-ui`) 그대로. 코드는 `--sh-font-family-mono`.

### 17.2 화면 구성

- 골격: 메뉴바(`.sh-menubar`) + 왼쪽 목차 패널(`.sh-panel` + 검색칸 + `.sh-tree`, 기본 폭 288px) + 분할 막대(5px, `size-splitter`) + 본문 + 상태 줄(`.sh-statusbar`). 상태 줄 오른쪽 칸에 저작권 표기.
- 분할 막대: `sunken` 면 + 오른쪽 1px `chrome-frame`, hover 면 `hover`, 끄는 중과 키보드 초점은 `hover-edge` 면. 커서 `col-resize`. 끌기, 왼쪽/오른쪽 화살표(16px), Home(최소), End(최대), 두 번 누르기(기본 288). 폭 범위 200px ~ min(480px, 창 폭 - 본문 열 폭): 목차를 넓히면 본문 좌우 여백만 줄고 본문 열 폭은 그대로다(피드백 2026-12-15). 폭은 이 브라우저의 화면 배치 설정으로 localStorage 에 기억한다(학습 기록이 아니다). 768px 미만에서는 숨긴다.
- 메뉴바: 왼쪽에 홈, 사용법. 오른쪽에 언어 전환(한국어 화면에서는 `English`, 영어 화면에서는 `한국어`)과 좁은 화면의 [목차]. 사이트 이름 항목은 두지 않는다(홈과 겹친다는 피드백, 2026-12-15). 사이트 이름은 문서 제목(`<title>`)에만 쓴다.
- 768px 미만: 목차는 메뉴바 오른쪽 [목차] 버튼으로 여는 서랍(본문 위에 겹침, `shadow-raised`). 레슨 링크를 누르면 닫힌다.
- 목차 트리: 주제 > 묶음(몇 단계든) > 레슨. 주제와 묶음은 펼침 상자를 갖고 각각 접고 펼친다(피드백 2026-12-15). 기본은 주제만 펼치고 그 아래 묶음은 접되 지금 페이지까지 가는 길은 펼친다. 사용자가 누른 상자는 페이지를 옮겨도 남고, 지금 길을 접은 뜻만 그 페이지에서 끝난다(ADR-0012). 주제와 묶음 이름은 그 페이지 링크이고 지금 페이지면 레슨과 같은 강조(피드백 2026-12-15). 이름이 잘릴 때를 위해 줄마다 `title` 로 전체 이름을 띄운다. 현재 레슨은 `accent-subtle` 면 + `hover-edge` 테두리. 준비 중 레슨은 `text-disabled` 글자이고 링크가 아니다.
- 트리 여백: 패널 안 트리는 왼쪽 20px(`space-20`), 위 6px, 오른쪽과 아래 8px. 1단계 [+]/[-] 상자가 패널 벽에서 약 15px 떨어진다(피드백 2026-12-15: 벽에 붙어 보임). e2e 가 12px 이상인지 검사한다.
- 검색칸: 패널 제목 띠 아래 `.sh-input` 한 줄(여백 6px 8px, 아래 1px `chrome-frame` 선). 검색어가 있으면 트리 대신 결과 목록을 보인다. 결과 한 건 = 위 줄 레슨, 절, 주제나 묶음 이름(12px `text`) + 아래 줄 종류와 맥락(11px `text-muted`, 예: `절: 이 아카이브 읽는 법`, `레슨 목록: 운영체제`). 주제와 묶음 페이지 결과가 레슨보다 앞에 온다. 맞은 글자는 `warning-subtle` 바탕(`mark`). hover 면은 `hover` + 1px `border`. 준비 중 레슨 결과는 `text-disabled` 이고 링크가 아니다. 결과 수와 결과 없음 안내는 11px `text-muted`, `role="status"`.
- 검색 조작: `/` 키로 검색칸에 들어가고(입력칸 안에서는 가로채지 않음), Esc 로 검색어를 지운다.
- 홈 표: 주제 | 단원 | 레슨 | 상태 네 칸(피드백 2026-12-15). 주제는 주제마다 tbody 하나에 행 머리글(`th scope="rowgroup"`)로 합치고, 단원(주제 바로 아래 묶음)도 같은 단원이 이어지면 합친다. 단원 아래 묶음(예: 파일 시스템)은 레슨 이름 위 11px `text-muted` 갈피. 칸 위아래 여백 6px(표 기본은 한 줄 높이에 여백 0이라 여러 줄 칸이 선에 붙는다). 합친 칸은 줄 hover 색을 받지 않는다(`canvas`). 상태 칩은 칸 가운데(가로, 세로). 768px 미만에서는 단원 칸을 숨기고 갈피를 단원부터 쓴다(`리눅스 > 파일 시스템`).
- li 에는 `aria-expanded` 를 쓸 수 없어(접근성 린트) 펼침 상태를 `li[data-expanded]` 와 토글 버튼의 `aria-expanded` 로 나타낸다.

### 17.3 레슨 글

- 본문 열: 폭 `clamp(840px, 100vw - 533px, 1200px)` + 좌우 여백 24px, 본문 영역 가운데 정렬. 창이 넓을수록 열이 넓어진다(1440 에서 907px, 1920 에서 1200px. 피드백 2026-12-15: 여백이 너무 크다). 기본 목차 폭으로 계산해 목차를 넓혀도 열 폭은 그대로다. 글자 15px(`font-size-title`), 줄 높이 1.7. 화면 틀 글자 13px. ADR-0004.
- 레슨 끝: 위 1px `chrome-frame` 선 아래에 이전/다음 레슨 칸 두 개(`sunken` 면 + 1px `border`, hover 시 `hover-edge` 테두리). 방향 글자 11px `text-muted`, 레슨 이름 `link` 색.
- 절 제목(h2, h3)에는 검색 결과가 이동할 앵커 id 가 붙고, 이동했을 때 위로 12px 여유(`scroll-margin-top`)를 둔다.
- 제목: h1 16px(`font-size-heading`) + 아래 1px `chrome-frame` 선. h2 는 베벨 띠(`gradient-bevel` + 1px 테두리), h3 은 아래 점선.
- 글 규칙은 MDX 가 만든 class 없는 요소에만 건다(`p:not([class])` 등). 레슨에 넣는 부품은 class 를 가진 요소로 만든다. 그렇지 않으면 글 여백과 목록 표시가 부품 안으로 샌다.
- 인라인 코드: `sunken` 면 + 1px 테두리 + mono 13px. 코드 블록: 언어 띠(`gradient-status`) + Shiki light-plus 색, 안쪽 여백 8px 12px. 언어 표시 없는 블록(명령 출력)도 같은 여백(피드백 2026-12-15: 글자가 왼쪽 선에 붙음).
- 표: sh-table 에 칸 좌우 여백 8px, 몸통 칸 위아래 4px (sh-table 기본 4px 는 글자가 선에 붙어 보인다. 피드백 2026-12-15).
- 링크: `link` 색 + 밑줄 (Tailwind preflight 가 지운 것을 되살린다).
- 바깥 링크(http, https): 날것 주소를 보이지 않는다. 링크 글자(밑줄, 밑줄 간격 2px) + 사이트 이름 칩(11px `text-secondary`, `sunken` 면, 1px `border`, 왼쪽 4px) + 12px 바깥 링크 아이콘(1.2px 선, `currentColor`). hover 시 칩 글자 `link`, 테두리 `hover-edge`. 새 탭으로 열고 화면 읽기용 "(새 탭에서 열림)" 을 숨겨 둔다(피드백 2026-12-15).
- 갈피: 본문 열 밖, 본문 칸 왼쪽 위(여백 8px 12px). `운영체제 > 리눅스 > 파일 시스템 > 지금 페이지`. 주제와 묶음은 `link` 색 밑줄 링크(그 주제, 묶음 페이지), 지금 페이지는 `text-muted`, 구분자 `>` 는 `text-disabled` 이고 화면 읽기에서 빠진다. 13px. 피드백 2026-12-15.
- 쪽 목차(레슨만, ADR-0007): 본문 칸이 컨테이너(`container: main`)이고, 칸 폭 1240px 이상이면 왼쪽 목차 | 본문 열 | 쪽 목차 세 영역이다(피드백 2026-12-15 두 번). 네 열 그리드 `minmax(48px, 1fr) | 본문 열 | minmax(48px, 1fr) | 240px(--app-toc-width)`: 쪽 목차는 본문 칸 오른쪽 끝에 붙고(오른쪽 안쪽 여백 16px), 본문 열은 두 목차 사이 가운데라 왼쪽 목차와 본문 사이 = 본문과 쪽 목차 사이. 모자라면 두 여백은 48px 에서 멈추고 본문 열이 좁아진다. 1240px 보다 좁으면(1440 기본 화면, 휴대폰) 쪽 목차를 숨기고 본문 열만 가운데. 목차 nav 는 본문 칸 안에서 붙어 있고(sticky, 위 16px), 높이는 본문 칸에서 위아래 16px 과 갈피 한 줄(27px)을 뺀 값까지다. 넘치면 제목은 두고 목록만 스크롤하며(왼쪽 목차와 같은 `sh-scroll` 12px 막대), 지금 절의 줄과 이웃 두 줄이 보이게 따라간다(피드백 2026-12-16). 제목 "이 페이지" 13px `text-secondary`, 왼쪽 1px `chrome-frame` 선. 항목은 왼쪽 목차와 같은 `sh-tree` 점선 트리(접기 없음, ### 은 앞 ## 의 안쪽 목록), 13px `text`, 한 줄 고정에 넘치면 "...". 넘친 항목은 마우스를 올리거나 키보드 초점이 가면 `sh-tooltip` 말풍선(`warning-subtle` 면, `border-strong` 테두리, `raised` 그림자)이 전체 제목을 한 줄로 그 행에 꼭 맞게 덮는다. 오른쪽 끝을 행 끝에 맞추고 본문 쪽으로 늘어난다. hover 는 `hover` 면, 지금 절은 `accent-subtle` 면과 `hover-edge` 테두리, `aria-current="location"`. 지금 절은 본문 칸 위에서 96px 기준선을 지난 마지막 제목, 끝까지 내리면 마지막 절.
- 주제, 묶음 페이지: 갈피 + 제목 + (주제는 요약) + 레슨 수 한 줄(`text-muted`) + 레슨 표(단원 | 레슨 | 상태, 더 아래 묶음이 없으면 레슨 | 상태). 표의 주제, 단원 이름은 그 페이지 링크.

### 17.4 단계 재생기

- 구성: `.sh-panel` 제목 띠 -> 옵션 줄(`.sh-toolbar` + `.sh-segment` 입력 선택 + 입력값) -> 본문(코드 패널, 무대) -> 조작 줄(`.sh-toolbar`: 처음으로, 이전, 재생/일시정지, 다음, 구분선, 진행 막대, 속도 `.sh-select`, 이 단계 주소 복사 `.sh-tool` 16px 고리 아이콘) -> `.sh-statusbar`(상태, `단계 n / N`). 주소 복사 결과("주소 복사함", 클립보드를 못 쓰면 "주소 표시줄에 넣음")는 그 단계에 머무는 동안만 상태 칸에 보인다. 주소 꼴은 ADR-0010. 주소 복사 다음에 전체 화면 단추(16px 네 귀퉁이 아이콘, 키 F, 요소 전체 화면을 지원하는 브라우저에서만, ADR-0011). 전체 화면에서는 장면 칸이 남는 높이를 다 쓰고 그림은 비율을 지켜 가운데에 맞춘다. 레슨 글 안의 단계 링크는 장면 아래 시나리오 목록의 항목 끝에 "바로 가기: 5단계, 6단계" 처럼 두고, 모양은 레슨 글의 다른 링크와 같다(class 없음).
- 재생기 폭이 720px 미만이면(컨테이너 쿼리) 코드 패널을 무대 위로 쌓는다.
- 옵션 줄의 시나리오 단추(`.sh-segment`)는 재생기 폭을 넘으면 줄을 바꾼다. 단추 글자는 짧게(한국어 7자, 영어 18자 안팎). 휴대폰에서 권한 장면 단추가 오른쪽으로 넘친 일(2026-12-15), e2e 가 모든 재생기에서 검사한다.
- 코드 패널: 줄 번호 + mono 12px. 현재 줄은 `accent-subtle` 면, `aria-current="step"`. 칸보다 긴 줄은 접고, 접힌 줄은 그 줄의 들여쓰기 + 4ch 에서 시작한다(내어쓰기, v0.31.2). 줄 번호는 첫 줄 기준선에 맞추고 글자 줄 높이는 행 높이(`size-row`).
- 무대: 배경 `stage-image`. 셀 기본 `stage-checker-a`, 지난 셀 `stage-viewer`, 현재 셀 `accent` + `hover-edge` 테두리. 값 글자 `on-accent`, 보조 글자 `text-disabled`, 포인터 `hover-edge`. SVG 최대 높이 240px(코드 패널 옆 장면). 코드 패널이 없는 장면(viewBox 폭 640, 넓은 장면은 688 에 `stage-svg--wide`)은 높이 제한 없이 무대 폭을 다 쓴다(넓은 화면에서 640 은 약 1.3배, 688 은 약 1.2배). viewBox 폭은 688 을 넘기지 않는다(넓은 화면 1.2배 미만이 되면 글자가 작아진다, e2e 가 배율 검사). 재생기가 그림 폭보다 좁으면 그림을 1배 아래로 줄이지 않고 장면 칸(`.anim__scene`)만 가로로 스크롤한다. 넓은 장면은 좁은 배치(viewBox 폭 400, 세로로 쌓기)를 함께 그리고 재생기 폭이 600 미만이면 그쪽만 보인다(`stage-only-wide`, `stage-only-narrow`, 좁은 배치는 480px 까지만 키운다, ADR-0008). 새 넓은 장면은 처음부터 두 배치로 만든다(코드 패널 없는 장면은 v0.31.1 에 모두 두 배치가 되었다. 가로 스크롤 규칙은 앞으로 한 배치로 남는 장면을 위해 둔다). 장면 글자는 지정 크기(가장 작은 것 11px) 아래로 줄지 않는다(피드백 2026-12-15: 0.7배로 줄어 글자가 뭉개짐, e2e 가 배율 검사). 단계 설명은 무대 아래 14px `on-accent` 글자, `aria-live="polite"`.
- 진행 막대: sh-classic 에 슬라이더가 없어 확장했다. 파인 홈(4px, `sunken` + 1px `border-strong`) + 베벨 손잡이(12x20, `gradient-bevel` + 1px `border-strong`), 반경 0.
- 아이콘: 16px 단색 `currentColor`, 직접 그린다(7절 웹 문서 허용 범위).
- 키보드: 초점이 재생기 안에 있을 때만 받는다. 왼쪽/오른쪽 화살표 = 이전/다음, Home = 처음으로(입력칸, 선택칸에서는 가로채지 않는다). 스페이스바 = 재생/일시정지(단추와 선택칸 위에서는 원래 동작, 진행 막대와 무대에서는 재생/일시정지). 재생기 밖의 스페이스바는 브라우저 기본 스크롤. 무대를 누르면 재생기(figure, tabIndex -1)가 초점을 받고, 이때는 초점 띠를 그리지 않는다(키보드 초점은 DS 점선 그대로). 초점이 재생기 안에 있는 동안 상태 줄의 상태 칸과 단계 칸 사이에 키 안내 칸(`.anim__keys`, `sh-pane`, `aria-hidden`: 단추 이름에 키가 이미 있다)을 보이고, 터치 화면((pointer: coarse))에서는 보이지 않는다.
- 1배속의 한 단계는 설명 길이에 맞춰 2.4 ~ 5.5초(`STEP_MS`). 재생하는 동안 설명 칸 위에 남은 시간을 2px 줄로 보인다.
- 무대 크기(ADR-0015): 높이는 모든 레슨에서 `--app-stage-height`(`clamp(320px, 100cqh - 232px, 540px)`)로 같다. 재생기 전체가 본문 칸 안에 들어가 위나 아래가 잘리지 않는다. 설명 칸은 가운데 정렬 두 줄 자리다.

#### 장면 도구 (`src/components/stage/`, 2026-12-17 부터 모든 새 장면)

- 캔버스는 둘: 넓은 960 x 540, 좁은 400 x 460(재생기 폭 600px 미만). 가장자리 비움 40 / 12, 가장 작은 글자 15 / 12. 모든 단계를 겹친 그림의 가운데가 캔버스 가운데에 온다.
- 물건은 입체다: 빛은 왼쪽 위, 두께는 오른쪽 위. 상자는 앞면, 윗면, 옆면 셋이고 지금 보는 것은 떠오른다(`lift`). 받침 그림자는 아래 하나.
- 색은 뜻이다(`tone.ts`, 값은 `stage.css` 의 `--tone-*`): idle 아직, active 지금, done 끝남, focus 가리키거나 바뀐 값, danger 막히거나 버려짐, violet 과 teal 두 무리, dark 배경 물건, ghost 빈 자리. 물건 위 글자와 무대 위 글자의 대비는 4.5 이상(`stage-kit.test.ts`).
- 주인공 하나, 한꺼번에 아홉 개 안팎. 모퉁이에 범례, 시각, 명령 줄을 두지 않는다. 글자 대신 물건(장치, 상자, 줄, 쌓음, 나무, 자물쇠, 눈금)으로 보인다.
- 같은 물건은 같은 `key`. 장면마다 CSS 를 더하지 않고, 모자란 것은 도구에 같은 모양으로 더한다.
- 검사: `e2e/stage.spec.ts`(크기, 겹침, 넘침, 글자 크기, 가운데, 설명 줄 수)와 `src/animations/scenes.test.ts`(단계 수, 설명 길이, 두 언어). 둘 다 `scene.tsx` 가 있는 폴더를 저절로 찾는다.

#### 옛 장면 (`plans/0005-small-lessons.md` 차례로 바뀌고, 바뀌면 그 줄을 지운다)

- 리눅스 경로 장면(viewBox 640): 위 띠에 경로 조각 사슬(칸 높이 20, 12px mono. 시작점 `stage-viewer`, 처리함 `stage-checker-b` + `text-muted` 테두리, 지금 `accent`, 남음 점선 테두리, 오류 `danger`, 조각 사이 `/` 는 `text-disabled`). 마운트 장면은 같은 자리에 친 명령 한 줄(`$ ...`, 13px mono). 왼쪽 나무는 `tree` 명령처럼 가지선(1px `text-muted`, 지나온 길 2px `hover-edge`, 가려진 항목으로 가는 가지 점선), 줄 앞 10px 칩 = 파일 시스템 색(마운트 표와 같음), 지금 줄 `accent` 막대(오류 `danger`). 오른쪽은 마운트 표, 그 아래 찾는 곳, 지금 항목(+ 종류 한 줄), 파일 시스템(+ 짧은 설명). 지금 파일 시스템의 마운트 지점 줄과 마운트 표 줄을 1.5px `hover-edge` 점선(4 3)으로 잇되, 줄 글자 끝에서 골까지 가로, 골을 따라 세로, 표까지 가로로 꺾어 다른 줄 글자를 지나지 않게 한다. 좁은 배치(viewBox 400 x 672, v0.30.1)는 나무를 전체 폭으로 그리고 마운트 표를 나무 아래에, 지금 상태 셋은 이름표와 값을 한 줄에(값 x 124), 설명은 그 아래 줄. 이음선은 오른쪽 골(x 394)을 따라 내려가 표 줄 오른쪽 끝에서 멈춘다.
- 윈도우 경로 장면(viewBox 640): 위 띠에 경로 두 줄(전, 후. 이름표 13px mono `text-disabled` 계열 `stage-label--small`, 경로 13px mono `on-accent`). 글자마다 x 를 8 간격으로 주어 강조 칸이 글꼴과 상관없이 글자에 맞는다. 붙인 글자 `accent` 면, 지운 글자 `danger` 면 + 1.5px 취소선, 종류를 정한 앞부분 1.5px `hover-edge` 테두리. 왼쪽은 정규화 다섯 단계 묶음 틀(1px `stage-viewer`, 이름 12px `text-disabled`) 안에 단계 줄(높이 38: 번호 칸 18 + 단계 이름 13px + 결과 한 줄 12px). 번호 칸은 할 일 테두리만, 끝냄 `stage-viewer` 면, 지금 흰 테두리, 건너뜀 점선. 지금 단계 `accent` 막대만 움직인다. 틀 아래 볼륨 찾기 줄. 오른쪽은 프로세스 현재 디렉터리, 드라이브별 현재 디렉터리, 드라이브 문자와 볼륨 표(12px mono). 지금 쓰는 줄은 1.5px `hover-edge` 테두리, 그 줄에서 띠의 붙인 글자까지 리눅스 장면과 같은 꺾인 점선(골 x 322, 띠 아래 y 62). 좁은 배치(400, ADR-0008): 이름표를 경로 위 줄에 따로 두고 경로는 12px mono 를 7.2 간격으로(가장 긴 경로 49자), 단계 묶음은 그림 폭 가득, 오른쪽 칸 셋은 그 아래에 같은 차례로 쌓는다. 연결선은 그림 왼쪽 가장자리(x 4)를 따라 올라가 단계 묶음을 가로지르지 않는다.
- 윈도우 실행 파일 찾기 장면(viewBox 660, 높이 = 74 + 줄 수 x 28 + 40): 위에 친 명령(14px mono `on-accent`)과 PATH, PATHEXT 줄(12px mono `text-disabled`, 두 조각 사이 18 간격. SVG 는 연속 공백을 하나로 줄이므로 `dx` 로 띄운다), 열 머리(11px `text-disabled`). 찾는 곳마다 한 줄(높이 28): 순서 번호, 역할(12px, 지금 줄은 `on-accent` + 왼쪽 4px `accent` 막대), 폴더 12px mono `on-accent`, 붙여 보는 이름 칩(42 x 20, 간격 4, 11px mono. 아직 1px `text-muted` 테두리만, 없음 `stage-checker-b` 면 + 점선 + `text-disabled` 글자, 찾음 `accent` 면 + 2px `hover-edge`), 오른쪽에 그 폴더에 실제로 있는 tool 파일(12px mono `text-disabled`). 찾지 않는 줄은 흐리게(불투명도 0.45)와 "찾지 않음". 맨 아래 실행한 파일 14px mono `on-accent`. 좁은 배치(400, ADR-0008, 높이 = 106 + 줄 수 x 48 + 40): PATH 와 PATHEXT 를 두 줄로, 열 머리도 두 줄(순서와 찾는 곳 / 붙여 보는 이름과 tool 파일). 찾는 곳마다 두 줄(높이 48): 윗줄에 순서, 역할, 폴더(x 150), 아랫줄에 이름 칩(x 38 부터)과 tool 파일(x 234).
- TCP 와 UDP 장면(넓은 688 x 182 `stage-svg--wide`, 좁은 400 x 330: 두 상자 186 x 144 를 위에 나란히, 길 세 줄을 그 아래 그림 폭 가득, 길 간격 44 는 같음): 왼쪽 보내는 쪽, 오른쪽 받는 쪽 상자(168 x 144, 1px `text-muted` 테두리, 이름 13px `on-accent`). 상자 안 바이트 칸 다섯(26, 간격 4, 글자 14px mono). 칸 상태: 안 보냄, 빈자리는 점선 테두리만, 보냄, 보관 중은 `stage-viewer` 면, 확인됨, 앱에 넘김은 `stage-checker-b` 면 + `success` 테두리, 이번 단계에 다룬 칸은 2.5px `hover-edge` 테두리, 순서가 뒤바뀐 앱 글자는 2px `danger` 테두리. TCP 순서 번호는 칸 아래 12px mono `text-disabled`, 받는 쪽이 다음에 기다리는 번호만 `hover-edge`. 보내는 쪽 아래 두 줄(받은 ACK와 중복 수, 타이머 끝 시각과 RTO, 12px mono, 만료 단계는 `danger`). 가운데 네트워크 길 세 줄(데이터 오른쪽, 늦어진 조각이 도는 "다른 길" 오른쪽, ACK 왼쪽. 1px `text-muted` 점선 + 화살표 머리, 이름 12px `text-disabled` 를 길 위에). 길 위 조각 56 x 22(데이터 `stage-viewer` 면 + 1px `on-accent`, ACK `stage-checker-b` 면 + `success`, 재전송 `accent` 면 + 2px `hover-edge`, 손실 `danger` 면 + 흰 X 와 아래 "손실" 글자). 조각만 Motion 으로 길을 따라 움직이고, 맨 위 가운데에 시각 `t = n`. UDP 는 ACK 길과 순서 번호, 버퍼 칸 없이 "번호가 없어 오는 대로 넘김" 한 줄.
- IP 헤더와 TTL 장면(viewBox 688 x 292, `stage-svg--wide`): 위에 길(1.5px `text-muted` 선) 위 노드 다섯(A, R1, R2, R3, B. 72 x 26, `stage-checker-a` 면 + 1px `text-muted`, 이름 13px `on-accent`, 아래 주소 11px mono `text-disabled`). 지금 일하는 노드는 2.5px `hover-edge` 테두리(버린 노드는 `danger`). 패킷 칩(84 x 20)은 노드 위나 두 노드 사이 길 위: IP 는 `accent` 면, ICMP 는 `stage-checker-b` 면 + 1.5px `warning` 테두리, 버림은 `danger` 면 + 흰 X. 칩만 Motion 으로 길을 따라 움직인다. 아래는 RFC 791 그림 그대로 한 줄 32비트(비트 폭 14) 다섯 줄 헤더 격자(줄 높이 30, `stage-checker-b` 면 + 1px `text-muted`). 칸 왼쪽 위에 필드 이름 11px `text-disabled`, 가운데 값 13px mono `on-accent`. 이번 단계에 바뀐 칸은 2.5px `hover-edge`(TTL 0 은 `danger`), TTL 과 체크섬 값은 "앞 값 -> 새 값". 격자 위 비트 눈금(0, 8, 16, 24, 31, 11px mono). 격자 오른쪽에 줄마다 바이트 오프셋(+0 ... +16, 12px mono `text-disabled`)과 16진수 바이트 4개(13px mono, 바뀐 바이트 `hover-edge`). 바이트 열 머리 "바이트 (16진수)"(눈금과 같은 줄, 11px mono). 맨 아래 검사 줄(1의 보수 합, 12px `text-disabled`). 좁은 배치(400 x 416, ADR-0008): 노드 60 x 26 을 78 간격으로, 주소는 짝수 번째(A, R2, B)와 홀수 번째(R1, R3)를 두 줄로 엇갈려 쓴다. 격자는 비트 폭 11.75(376), 필드 이름 10px(3비트 Flags 칸에 들게). 바이트 표는 격자 아래 다섯 줄(줄 간격 18), 검사 줄은 그 아래.
- 리눅스 권한 장면(viewBox 640 x 254): 위 줄에 프로세스(13px `on-accent`)와 오른쪽 끝 연 경로(12px mono `text-disabled`). 경로 칸마다 한 줄(높이 36): 경로 13px mono(지금 칸은 `on-accent` + 왼쪽 4px `accent` 막대), 소유자:그룹 12px mono, 모드 열 칸(16 x 24, 종류 칸은 점선, 묶음 사이 8). 고른 묶음은 2px `hover-edge` 테두리, 본 비트 칸은 통과 `accent`, 거부 `danger` 면. 오른쪽 상태 글자(통과 `on-accent`, 거부 `danger`, 보지 않음 `text-disabled` + 줄 전체 흐리게). 아래 띠 세 칸(소유자인가, 그룹에 있나, 비트): 해당하면 2px `hover-edge`, 비트가 없으면 `danger` 테두리. 끝 단계는 띠 대신 결과 한 줄(15px, 열림 `on-accent`, EACCES `danger`). umask 장면(viewBox 520, 줄 이름 열 116, 높이는 시나리오의 줄 수로 2줄 118, 5줄 214): 머리 두 줄(부류, `r 4 w 2 x 1`), 줄 이름 13px mono(이번 단계에 나온 줄은 `on-accent`), 비트 칸 30 x 24(켜짐 `stage-viewer`, umask 의 켜진 비트 2px `danger` 테두리, 결과와 2진수 `accent`, 빼기 `danger`, 꺼진 0 은 `text-disabled`). 숫자 자리 칸은 세 칸 폭 하나. 빼기 줄 끝에 판정(틀림 `danger`, 같음 `on-accent`). 좁은 배치(viewBox 400, v0.30.1): 접근 검사는 프로세스와 연 경로를 두 줄로, 경로 칸마다 두 줄 카드(높이 58, 1줄 경로와 오른쪽 소유자:그룹, 2줄 모드 칸과 상태 글자), 판단 세 칸은 전체 폭으로 세로로 쌓는다. umask 는 줄 이름을 비트 칸 위 줄에 쓰고(줄 높이 48) 비트 칸을 왼쪽 16 에서 시작한다.
- BFS 장면(viewBox 400, 코드 패널 옆. 그래프 시나리오 높이 304, 미로 236. 코드 패널 옆 장면의 높이 상한 240px 대신 `stage-svg--tall` 로 432px, 1배 아래로 줄지 않게): 정점은 원(반지름 18, 이름 16px `on-accent`). 아직 못 본 정점 `stage-checker-a`, 큐에 든(표시한) 정점 `stage-viewer`, 지금 꺼낸 정점 `accent` + 2px `hover-edge`, 처리 끝난 정점 `stage-checker-b`, 버리는 정점(꺼낼 때 표시하는 코드) 3px `danger` 테두리. 지금 보는 이웃은 바깥 고리(2px `hover-edge`), 그 간선은 3px `hover-edge` 점선. 찾은 간선(edgeTo)은 3px `accent` 로 BFS 나무가 드러난다. 큐 띠: 이름 12px mono `text-disabled`, 칸 40 x 26 `stage-viewer`(이번 단계에 들어간 칸 2px `hover-edge`, 같은 정점이 두 번 든 칸 2px `danger`), 아래 앞/뒤 11px. 배열 표: 머리 줄 정점 이름, 줄마다 marked, distTo, edgeTo(이번 단계에 바뀐 칸 2px `hover-edge`). 미로: 칸 40, 벽은 `stage-image` 면에 1.5px `text-muted` 빗금, 본 칸 `stage-viewer`, 지금 칸과 최단 경로 칸 `accent`, 칸 안 거리 16px mono, 모서리 S/G 10px `on-accent`, 경로 선 3px `hover-edge`(칸 위, 거리 숫자 아래), 오른쪽 범례 12px.
- DFS 장면(viewBox 400 x 324, 코드 패널 옆, `stage-svg--tall`): BFS 장면의 그래프 자리, 정점과 간선 색, 띠 칸, 배열 표 부품(`stage-bfs-*`)을 그대로 쓴다. 띠는 큐 대신 스택(호출 스택, ArrayDeque 스택, pathTo 의 덱)이고 이름이 길어 표 열(x 96)에 맞춰 시작, 왼쪽이 바닥(덱은 앞), 아래에 "바닥", "꼭대기" 11px. 같은 정점이 띠에 두 번이면 `danger` 테두리, 덮어쓴 edgeTo 칸은 2px `danger` 테두리(`stage-dfs-tcell--over`). 맨 아래 두 줄(12px `text-disabled`)은 방문 순서와 끝난 순서, 길 비교에서는 DFS 길과 BFS 길. 길 비교: BFS 나무 간선 3px `success`(`stage-dfs-edge--bfs`), 길 간선은 나무 색 그대로 6px(`stage-dfs-edge--path`), 목표 정점에 2px `warning` 점선 고리.
- 프로세스 상태도(넓은 640 x 290, 좁은 400 x 384, 코드 패널 없음): 상태 상자 다섯(넓은 120 x 48, 좁은 112 x 48)과 직선 전이 화살표 여섯, 이번 전이는 `hover-edge` 화살표와 도착 상자 테두리. 좁은 배치는 위에 New, Terminated, 가운데 Ready, Running, 아래 Waiting: 승인과 종료는 세로, 디스패치와 인터럽트는 가로, 입출력 두 화살표는 좌우 대칭 사선. 화살표 이름(12px)은 어느 화살표와도 닿지 않는다(Vitest)
- 윈도우 서비스 장면(넓은 640, 좁은 400, 높이는 가장 긴 시나리오에 맞춤, 코드 패널 없음): 맨 위 한 줄은 이번 단계의 명령(`C:\>` 프롬프트 13px mono `text-disabled` + 명령 13px mono `on-accent`)이거나 사건("사건:" 12px `text-disabled` + 12px `on-accent`). 서비스 표는 공용 표 칸(`stage-join-*`): 넓은 배치는 서비스, 상태, 받는 코드, 검사점, 대기 힌트, 프로세스(의존 서비스 시나리오는 의존 대상) 여섯 칸, 좁은 배치는 앞 세 칸 + 줄 아래 11px mono `text-disabled` 한 줄(검사점, 대기 힌트, 오른쪽 끝 프로세스나 "~에 의존"). 상태 칩 STOPPED `stage-viewer`, START_PENDING 과 STOP_PENDING `warning`, RUNNING `success`, 글자 12px mono `on-accent`. 앞 단계와 달라진 칸 `hover-edge` 2px, 오류의 까닭인 칸 `danger` 2px 점선. 표 바로 아래 덩어리: SCM 결과(성공 `success` 칩, 오류 번호와 이름 `danger` 칩, 실패와 복구에는 없음), 시작하기는 서비스 잠금 칩(잡음 `accent`, 풂 `stage-viewer`)과 Services 키 값 네 줄, 실패와 복구는 실패 횟수 칩(이번 단계에 늘면 `accent`)과 동작 세 줄(`stage-checker-a` 바탕, 이번에 쓰는 줄 `accent`)과 재설정 안내. 키 값과 동작 줄은 이름 11px mono `text-disabled`, 값 12px mono `on-accent`
- DNS 장면(넓은 688 x 432, 좁은 400 x 551, 코드 패널 없음): 맨 위 왼쪽 시간 `t`(11px mono `text-disabled`). 세로줄 다섯(스텁, 재귀 리졸버, 루트, com, 권한 서버): 이름 12px `on-accent`, 넓은 배치는 그 아래 서버 이름과 주소(11px mono `text-disabled`), 좁은 배치는 주소만 두 줄로 엇갈려. 1px `text-disabled` 세로선. 메시지는 시간이 위에서 아래로 흐르는 가로 화살표(지난 것 1.5px `text-muted`, 지금 2px `hover-edge` 로 그어 나감, 화살촉 같은 색). 화살표 글자(`Q 4321`, `R 39001 NX`, 11px mono)는 보내는 세로줄 바로 옆에 붙여 사이 세로선과 겹치지 않는다. 시간이 건너뛴 자리는 `text-muted` 점선과 오른쪽 끝 "30초 뒤". 아래 왼쪽(좁은 배치는 위) 지금 메시지 상자: 제목 12px, 헤더 줄(11px mono), 질문, 답, 권한, 덧붙임 구역(이름 11px `text-disabled`, 레코드 11px mono, 긴 레코드는 낱말 사이에서 접고 두 칸 들여 씀, 빈 구역 `-`). 오른쪽(좁은 배치는 아래) 리졸버 캐시: 줄마다 `stage-checker-a` 바탕의 레코드(남은 TTL), 이번 단계에 들어오거나 바뀐 줄은 `accent` 바탕, 이번 단계에 읽은 줄은 `hover-edge` 2px 테두리. 메시지 줄(최대 8), 상자 줄(최대 6), 캐시 줄(최대 8) 자리를 늘 비워 시나리오를 바꿔도 그림 높이가 같다
- 라우팅 표 장면(넓은 640 x 336, 좁은 400 x 352, 코드 패널 없음): 맨 위 목적지 줄(고정폭 13px, 이름표 `text-disabled`)과 오른쪽 끝 A 줄(11px `text-disabled`), 좁은 배치는 그 아래 R, R2 주소 범례. 비트 비교 네 줄(목적지, 마스크, AND, 경로. 이름 12px `text-disabled`, 2진수 12px 흰 글자, 글자마다 x 를 정해 비트 칸이 줄 사이에 맞는다)과 지금 줄의 접두사 길이만큼의 띠(`stage-checker-b` 바탕, `hover-edge` 1px, 위에 `/n` 11px `hover-edge`). 띠 안에서 AND 와 경로가 다른 비트는 두 줄 모두 `danger` 칸, 경로 줄 끝에 같음(`success`)/다름(`danger`) 칩. 넓은 배치만 2진수 옆에 점 십진수. 아래 표는 공용 표 칸: 넓은 배치 5칸(접두사, 다음 홉 주소와 이름, 인터페이스, AND 값, 결과), 좁은 배치 4칸(다음 홉을 `R2 eth0` 꼴로 합침). 지금 줄 `accent` 바탕, 맞음은 `success` 칩, 안 맞음은 `text-disabled` 글자, 지금까지 가장 긴 맞는 줄은 줄 전체에 `hover-edge` 2px 테두리, 고른 뒤 나머지 줄 글자는 `text-disabled`. 표 아래 두 줄: 가장 긴 줄 또는 고른 줄(흰 글자), ARP 로 물을 주소(`text-disabled`)
- 격리 수준 장면(넓은 640 x 442, 좁은 400 x 574, 코드 패널 없음): 맨 위 격리 수준 줄(고정폭 13px, 이름표 `text-disabled`), 그 아래 행 버전 표(공용 표 칸: 행, 확정 값, 확정 전 새 버전과 주인, 잠금. 이번 단계에 바뀐 확정 값은 `hover-edge` 2px, 확정 전 새 버전은 `hover-edge` 점선, 잠금 칸은 `stage-checker-b`). 아래에 T1, T2 세로줄: 머리에 이름(고정폭 13px)과 상태 칩(진행 중 `accent`, 기다림 `warning`, 확정 `success`, 실패 `danger`, 흰 글자), 스냅숏 줄(11px `text-disabled`). 기록 줄은 두 세로줄이 같은 시간 축(줄 i 는 같은 높이), 지금 줄은 `accent` 바탕. 결과의 기다림은 `warning`, `40001` 과 `ROLLBACK` 은 `danger` 칩. 다시 하는 시도의 첫 줄 위에 `text-muted` 점선. 넓은 배치는 문장과 결과를 한 줄에(줄 26), 좁은 배치는 두 줄에(줄 38). 기록 줄 수(최대 11)만큼 자리를 늘 비워 시나리오와 수준을 바꿔도 그림 높이가 같다
- MVCC 장면(넓은 640, 좁은 400, 코드 패널 없음): 맨 위 이번 단계를 일으킨 쪽 칩(T1, T2 `accent`, VACUUM `stage-viewer`, 글자 12px mono `on-accent`)과 보낸 SQL(12px mono, 넓은 배치는 칩 오른쪽, 좁은 배치는 칩 아래 줄). 그 아래 T1, T2 상태 칩(시작 전 `stage-viewer`, 진행 중 `accent`, 확정 `success`, 되돌림 `danger`)과 T2 스냅숏(`xmin:xmax:xip`, 없으면 "-" 와 까닭을 `text-disabled`, 좁은 배치는 상태 아래 줄), `pg_xact` 칩 줄(확정 `success`, 진행 중 `warning`, 되돌림 `danger`, 이번에 바뀐 칩은 `on-accent` 2px 테두리). 페이지 표는 공용 표 칸(`stage-join-*`): lp, xmin, xmax, t_ctid, balance, T2 에게, 까닭(넓은 배치는 마지막 열, 좁은 배치는 줄마다 표 폭 가득한 아래 칸 `stage-checker-b`, 12px 비례 글꼴). redirect 줄은 xmin 부터 balance 까지 한 칸. 앞 단계와 달라진 칸 `hover-edge` 2px, 보이는 버전의 판정 칸 `success` 바탕, 안 보이는 버전은 `text-disabled` 점선 칸과 흐린 글자. 맨 아래 결과: 읽은 값은 `accent` 칩, VACUUM 은 12px mono 한 줄(청소 기준, 지움, 아직 못 지움)
- NAT 장면(넓은 640 x 318, 좁은 400 x 500, 코드 패널 없음): 안쪽 망과 바깥은 `text-muted` 점선 영역과 12px `text-disabled` 이름표, 호스트 A, B, S, C 와 공유기 R 은 `stage-checker-a` 상자(이름 14px, 주소 12px mono, R 은 안쪽과 바깥 주소 두 줄). 넓은 배치는 세 열과 가로 선, 좁은 배치는 세 줄과 세로 선. 시나리오에 나오지 않는 호스트는 불투명도 0.35. 패킷이 지나는 선은 `hover-edge` 2.5px 와 화살촉, R 안에서 표를 볼 때는 R 테두리 `hover-edge` 2px, 막히면 `danger` 2px. 그림 아래 패킷 줄: 종류 칩(`accent`, 막히면 `danger`), 구간 글자, 출발 칸과 도착 칸(12px mono, R 이 바꾼 칸은 `accent` 바탕과 `hover-edge` 2px, 좁은 배치는 칩 줄 아래에 두 칸). 그 아래 한 줄: 체크섬을 다시 계산한 값, 들어오는 연결은 포트 포워딩 규칙 상자(없으면 점선, 더한 단계는 `success` 2px). NAT 표는 공용 표 칸(`stage-join-*`): 번호, 안쪽, 바깥, 상대, 종류(좁은 배치는 상대를 줄마다 아래 칸 `stage-checker-b` 로). 새로 적은 줄 `success` 2px, 찾아낸 줄 `hover-edge` 2px. 표 두 줄 자리를 늘 비워 단계마다 그림 높이가 같다
- HTTP 응답 읽기 장면(넓은 640 x 316, 좁은 400 x 532, 코드 패널 없음): 맨 위 "보낸 요청" 이름표(12px `text-disabled`)와 요청 칩(`stage-checker-a`, 12px mono, 조건부 GET 은 붙인 헤더를 같은 칩에 흐리게, 지금 응답이 답하는 칩은 `hover-edge` 2px, 바뀐 단계는 `accent` 바탕. 넓은 배치는 옆으로, 좁은 배치는 아래로). 받은 바이트 열(넓은 배치 왼쪽, 좁은 배치 전체 폭): 11px 머리글(위치, 받은 줄, 줄 끝, 바이트), 줄마다 위치(11px mono `text-disabled`, 오른쪽 맞춤), 줄 글자(12px mono, 빈 줄은 "(빈 줄)" 흐리게), 줄 끝 칩(`CRLF`, `LF`, 11px mono, `stage-checker-b`), 바이트 수. 지금 읽은 줄은 `hover-edge` 2px 테두리, 안 읽은 줄은 `text-disabled` 글자와 흐린 칩(0.45). 둘째 응답 앞에는 `text-muted` 점선과 "응답 2" 칸. 파서 상태(넓은 배치 오른쪽 240, 좁은 배치 아래 전체 폭): 단계 칸 넷(지금 단계 `accent`, 앞으로 올 단계는 흐린 글자), 상태 줄 세 칸(버전, 코드, 이유 문구)과 종류 글자, 헤더 표 세 줄(이름, 값), 본문 길이 규칙, 본문(읽은 바이트 / 규칙이 정한 길이, chunked 는 오른쪽에 지금 덩어리), 연결. 모두 공용 표 칸이고 이번 단계에 바뀐 칸은 `accent` 바탕과 `hover-edge` 2px, 빈 칸은 흐린 이름표. 맨 아래 읽은 본문 한 줄(12px mono, LF 는 낱말로). 줄 칸 10개 자리를 늘 비워 시나리오를 바꿔도 그림 높이가 같다
- systemd 장면(넓은 640, 좁은 400, 높이는 시나리오마다 저널 아래까지, 코드 패널 없음): 맨 위 명령 줄(공용 표 칸, 시각 12px mono `text-disabled`, 명령 13px mono, 명령 없는 사건 12px). 유닛 표: 넓은 배치는 11px 머리글과 유닛마다 한 줄, 좁은 배치는 유닛마다 두 줄 카드에 칸 앞 흐린 이름표(작업, PID, 다시 시작)와 괄호 안 SUB(failed 는 `Result: ...`). ACTIVE 칩 색은 inactive `stage-viewer`, activating 과 deactivating `warning`, active `success`, failed `danger`, 글자 `on-accent` 12px mono. 나머지 칸은 공용 표 칸, 이번 단계에 바뀐 칸(칩 포함)은 `hover-edge` 2px. 표 아래: 시작 순서는 After= 와 Wants= 이름표(12px `text-disabled`)와 그 유닛의 ACTIVE 색 칩, 죽으면 다시는 0 ~ 10초 축(`text-muted` 1px, 2초마다 11px 눈금 글자), 시간 창(`stage-checker-b`), 시작 틱 칩 14 x 16(성공 `success` 와 번호, 대기 점선, 거절 `danger` 와 흰 X), 멈추기는 cgroup 상자(`text-muted` 1px, 바뀌면 `hover-edge` 2px) 안 프로세스 칩과 종료 훅 칸, 보낸 시그널(12px `hover-edge`), 기다림 막대(`stage-checker-b` 바탕, `accent` 채움, TimeoutStopSec 을 넘으면 `danger`). 맨 아래 이번 단계 저널 11px mono, 좁은 배치는 56자에서 낱말 사이로 접고 시각 뒤에 들여 쓴다
- 경쟁 상태 장면(넓은 640, 좁은 400, 높이는 시나리오마다 코드 줄 수와 아래 상자로): 위에 두 스레드가 함께 실행하는 코드 한 벌(넓은 13px, 좁은 12px mono, 줄 높이 24)과 끝 줄 `(끝)`(`text-disabled`). 스레드마다 다음 줄 칩(T1 은 왼쪽 골, T2 는 오른쪽 골, 코드 쪽으로 뾰족한 끝, 줄을 옮길 때 Motion 스프링)의 면 = 스레드 상태(준비 `stage-viewer`, 실행 `accent`, 멈춤 `warning`, 끝 `success`). 방금 실행한 줄은 `stage-checker-b` 면 + 1.5px `hover-edge` 테두리. 스레드 칸(높이 40, `text-muted` 테두리, 이번에 움직인 스레드는 2px `hover-edge`)에 이름, 상태 칸(같은 네 색), 지역 변수 r 칸. 공유 count 상자(`stage-checker-a`, 값 24px mono)와 끝난 증가, 잃은 증가(0 보다 크면 `danger`) 두 줄. 이번 단계의 읽기는 count 에서 r 로, 쓰기는 r 에서 count 로 2px `hover-edge` 화살표와 "읽기 0" 같은 이름표, 실패한 CAS 는 `danger` 점선. 넓은 배치는 T1 | count | T2 한 줄, 좁은 배치는 T1 / count / T2 를 위아래로(세로 화살표, 이름표는 바깥쪽 옆). 아래 상자: 뮤텍스는 lock 의 주인 칸(`accent`)과 기다리는 줄 칸(`warning`), CAS 는 compareAndSet 과 결과 두 줄(성공 `success` 테두리, 실패 `danger` 테두리와 글자). 바뀐 칸은 2px `hover-edge`.
- ICMP 장면(NET-010, 넓은 640 x 374, 좁은 400 x 480): 위에 A, R1, R2, B 상자(IP 헤더와 TTL 장면의 `stage-node`), 라우터 상자의 주소는 왼쪽 링크 쪽을 왼쪽, 오른쪽 링크 쪽을 오른쪽에 붙인다. 링크 MTU 글자는 11px mono `text-disabled`, 1500 보다 작은 링크만 `warning`. 넓은 배치는 링크 위 틈에, 좁은 배치는 상자 아래 줄에. 패킷 칩(152 x 34, `stage-chip-pkt`, ICMP 오류는 `--icmp`, 커널이 거절한 패킷은 `--drop`)은 지나는 링크 가운데, 도착하면 그 노드 아래, 가는 쪽에 `hover-edge` 화살촉. 라우터가 버린 단계는 그 상자 테두리 `danger` 와 오른쪽 위 `danger` 꼬리표. 지금 패킷 상자(`stage-checker-a`)는 IP 헤더, ICMP 또는 UDP, 담긴 원래 데이터그램 세 칸(좁은 배치는 두 칸 + 아래 한 칸), 칸 제목 11px `text-disabled`, 값 12px mono, 그 단계의 핵심 값(줄인 TTL, 다음 홉 MTU, 담긴 TTL)은 `hover-edge`. ICMP 메시지를 새로 만든 단계는 상자 테두리 2px `hover-edge`. 맨 아래 A 의 터미널(시그널 장면의 `stage-sig-term` 면, 넓은 12px, 좁은 11px mono), 방금 찍힌 줄은 `hover-edge`, traceroute 홉 줄 끝에 무슨 메시지로 알았는지 11px `text-disabled`, 경로 MTU 시나리오는 제목 띠 오른쪽에 경로 MTU 기억. 좁은 배치의 긴 줄은 쉼표 뒤나 괄호 묶음 앞에서 접고 이어지는 줄은 두 칸 들여 쓴다(글자를 줄이지 않는다).
- 잠금과 교착 상태 장면(DB-006, 넓은 640 x 390, 좁은 400 x 502): 맨 위 시각 칩(`stage-checker-b`, 바뀐 단계 2px `hover-edge`)과 오른쪽 11px `text-disabled` 의 `deadlock_timeout`. 트랜잭션 칸 둘(`stage-checker-a`, 넓은 196, 좁은 188 x 160): 이름 13px, 오른쪽 위 상태 칩(격리 수준 장면의 `stage-iso-chip--*`, 시작 전은 칩 면만), 마지막 답 12px mono(바뀐 단계 `hover-edge`), 줄인 SQL 네 줄(넓은 12px, 좁은 11px mono, 줄 간격 22), 다음 줄 앞 `hover-edge` 삼각, 이번 단계에 보낸 줄 1.5px 테두리(`hover-edge`, 그 줄에서 기다리게 되면 `warning`, 오류면 `danger`), 기다리는 동안 칸 아래에 기다리는 행과 기다린 시간의 `warning` 칩. 행 카드 둘(넓은 배치는 가운데 세로로, 좁은 배치는 트랜잭션 칸 아래 나란히): 제목 12px 와 오른쪽 15px mono 확정 잔액, 확정 전 값, 잠금(쥔 트랜잭션과 세기), 기다리는 줄 11px, 빈 값은 `text-disabled`, 바뀐 줄은 `hover-edge`. 대기 그래프: 원 둘(반지름 16, `stage-checker-b`), T1 -> T2 는 위, T2 -> T1 은 아래 곡선, 화살촉 끝이 원 테두리에 닿고, 고리가 생기면 선 2.5px 와 원 테두리 `danger`, 가운데 `danger` 칩. 검사한 단계는 검사한 쪽 원 바깥에 11px "검사" 와 결과 칩(고리 찾음 `danger`, 고리 없음 `success`). 맨 아래 오류 상자(`stage-checker-b`, 40P01 단계만 1.5px `danger` 테두리): psql 처럼 `ERROR:` 줄, `DETAIL:` 첫 줄, 다음 줄은 맨 앞부터, 11px mono, 좁은 배치는 공백에서 접고 이어지는 줄은 두 칸 들여 쓴다. 오류가 없는 단계는 가운데 "오류 없음". 장면 바탕 위에 `danger`, `success`, `warning` 글자를 바로 쓰지 않고 색 면 위 흰 글자 칩으로 쓴다(바로 쓰면 대비 1.8 ~ 2.2 : 1).
- HTTPS 장면(NET-011, 넓은 640 x 480, 좁은 400 x 752, 코드 패널 없음): 머리 줄 클라이언트와 서버(13px). 사다리는 두 생명선(`text-muted` 1px) 사이에 레코드마다 한 줄, 가장 긴 시나리오의 13줄과 왕복 경계 둘을 늘 비워 둔다(넓은 줄 간격 19, 좁은 16). 선은 보호 키로 평문 `text-muted` 1px, 핸드셰이크 키 `warning` 1.5px, 응용 데이터 키 `accent` 1.5px, 화살촉도 같은 색. 보낸 쪽 가까이 이름 12px, 받는 쪽 끝 바깥 형식 줄임과 길이(`hs 324`, `app 1008`) 11px 고정폭 `text-disabled`. 이번 단계 레코드는 `stage-checker-b` 바탕과 `hover-edge` 2px, 읽지 않은 레코드는 점선과 "읽지 않음", 경고는 `danger` 선 2px 와 흰 글자 `danger` 칩. 왕복 경계는 줄 사이 16 에 생명선 사이 점선(`text-disabled`), 오른쪽 4분의 1 자리를 끊고 "왕복 n" 11px. 범례 한 줄(넓은 배치는 양쪽 열 사이 폭을 쓴다, TLS 1.2 는 응용 데이터 키를 "세션 키"로). 끝점 카드(`stage-checker-a`, 넓은 176, 좁은 188 x 162): 보내기, 받기 키 칩(평문은 `text-muted` 테두리, 핸드셰이크는 `warning` 면, 응용 데이터는 `accent` 면, 11px), 판, 모음(11px 고정폭, 칸을 넘으면 `_WITH_` 뒤에서 접음), 그룹, ALPN, 빈 값 `-` `text-disabled`, 바뀐 칸 `hover-edge`. 인증서 검사 칸은 넓은 배치에서 클라이언트 카드 아래 세로(신뢰 두 줄, 이름, 기간, 사슬 칩, 끊긴 곳 칩), 좁은 배치에서 전체 폭 세 줄(제목 줄 오른쪽 신뢰, 검사 셋 가로, 끊긴 곳). 검사 칩은 기다림 점선 테두리와 `-`, 통과 `success` 면, 실패 `danger` 면의 흰 글자. 보낸 사슬 칸은 넓은 배치에서 서버 카드 아래(인증서 한 줄씩, DER 크기, 루트는 보내지 않음), 좁은 배치에서 제목 줄 오른쪽에 단위와 루트, 아래 한 줄. 맨 아래 엿보는 쪽 띠(`stage-checker-b`): 제목과 오른쪽 왕복 수, 평문 값 칩(11px 고정폭, `stage-checker-a` 면, 이번 단계에 새로 읽힌 값 `hover-edge` 2px)을 왼쪽부터 흘려 넣는다(넓은 3줄, 좁은 6줄 자리). 좁은 배치는 사다리를 전체 폭으로 올리고 카드를 둘씩 나란히 둔다. 사다리 13줄 때문에 좁은 배치가 가장 길다.
- cron 장면(OS-012, 넓은 640 x 250, 좁은 400 x 344, 코드 패널 없음, 높이는 세 시나리오 가운데 가장 긴 그림에 맞춰 같다): 머리 줄 왼쪽에 식 칩(`stage-checker-a` 바탕, `text-muted` 테두리, 13px mono), 오른쪽에 11px `text-disabled` 보조 글자(지금 시각, 식을 읽는 쪽) 또는 전원 칩(켜짐 `success`, 꺼짐은 테두리만). 다음 실행: 다섯 칸마다 이름표(11px `text-disabled`), 원문(15px mono, `*` 하나면 뒤에 "모두"), 값 띠(`stage-checker-b`, 값이 든 칸은 이어진 구간마다 `accent`, 요일 7 은 0 으로 접음), 띠 아래 `hover-edge` 삼각으로 후보의 값 자리. 넓은 배치는 다섯 칸을 가로 116 씩, 좁은 배치는 세로 다섯 줄(이름표, 원문, 띠). 아래에 후보 시각(15px mono), 월, 날짜, 시, 분 차례의 확인 칩(맞음 `success`, 아님 `danger` 에 2px `hover-edge` 테두리, 실패 뒤 칸은 테두리만 두고 이름만), 날짜 판정 한 줄, 다음 후보(13px mono) 또는 실행 칩, 찾은 실행(12px mono, 폭 안에서 흘려 줄바꿈). 칩 글자는 고정폭이라 O 와 0 이 헷갈려 맞음, 아님(ok, no) 낱말로 쓴다. 날짜 두 칸: 2026년 12월 달력(넓은 칸 50 x 38, 좁은 54 x 34, `stage-checker-a`, 도는 날은 `accent`), 요일 칸에 맞는 요일의 머리글은 `stage-checker-b` 바탕, 일 칸에 맞는 날은 칸 왼쪽 위 흰 네모, 요일 칸에 맞는 날은 오른쪽 위 흰 동그라미. 넓은 배치는 달력 오른쪽, 좁은 배치는 달력 위에 범례 두 줄(12px), 규칙 칩(`accent`), 스프링 식(12px mono), 도는 날과 횟수 또는 "12월에는 없음"과 다음 실행. 꺼진 동안: 54시간 시간 축 위 세 줄(cron, timer, timer + Persistent). 줄 이름(12px)과 설정(10px mono `text-disabled`)은 넓은 배치에서 트랙 위 한 줄, 좁은 배치에서 두 줄. 실행은 흰 점, 놓친 실행은 X 표, 다음 실행은 흰 점선 동그라미, 축 밖 다음 실행은 줄 오른쪽 끝 11px 글자, 이번 단계에 돈 점은 2px `hover-edge` 고리, stamp 는 트랙 아래 11px mono(바뀐 단계는 흰 글자). 날짜 경계(실선), 03:00(점선), 꺼진 구간(`stage-checker-b` 띠), 지금(2px `hover-edge`)은 줄 글자를 가로지르지 않게 트랙 위아래 10 안에만 긋고, 지금 선만 마지막 트랙에서 아래 시각 글자까지 잇는다. 마지막 단계는 줄 이름 뒤에 실행 횟수 칩(`accent`).
- 교착 상태 장면(OS-013, 넓은 640, 좁은 400, 높이는 시나리오마다 코드 줄 수로: 넓은 256 또는 346, 좁은 460 또는 550, 코드 패널 없음): 넓은 배치는 왼쪽 T1 칸과 오른쪽 T2 칸(각 244, `stage-checker-a`), 가운데 잠금 상자 A, B(124 x 58), 아래 기다림 그래프 띠. 좁은 배치는 T1 칸, 잠금 상자 한 줄(188 씩), T2 칸, 띠 차례. 칸 머리는 이름(13px), `Thread.State` 칩(RUNNABLE `accent`, WAITING `warning`, TIMED_WAITING 은 점선 테두리만, TERMINATED `stage-checker-b`, 흰 12px 고정폭 글자, 바뀐 단계 2px `hover-edge`)과 오른쪽 끝의 쥔 잠금 칩(20 x 20 `accent`). 코드는 12px 고정폭, 줄 높이 18, 다음 줄은 왼쪽 3px `accent` 막대, 이번 단계에 실행한 줄은 `stage-checker-b` 바탕과 1.5px `hover-edge` 테두리, 끝난 스레드의 코드는 `text-disabled`. tryLock 시나리오의 T2 칸 아래에 시도 횟수와 시한(11px). 잠금 상자는 이름(13px 고정폭), 오른쪽 맞춤 주인(11px `text-disabled`), 기다리는 스레드 칩(`warning`, 시간 제한이 있으면 점선 테두리만). 띠는 왼쪽 위 이름표, 왼쪽 아래 시각(12px 고정폭), 노드 T1, T2(반지름 16, 고리에 들면 2px `danger` 테두리), 기다림 화살표(1.5px `hover-edge`, T1 에서 가면 위로 T2 에서 가면 아래로 휘어 겹치지 않음, tryLock 의 기다림은 점선, 이름표 11px), 오른쪽 칩 열(고리와 검사기 보고는 `danger` 칩, tryLock false 는 `warning` 칩).
- 세마포어 장면(OS-014, 넓은 640, 좁은 400, 코드 패널 없음): 스레드 칸, 상태 칩, 코드 줄, 상자는 교착 상태 장면의 `stage-dl-*` 를 함께 쓴다. 세마포어 시나리오(스레드 둘, 넓은 640 x 252, 좁은 400 x 548)는 왼쪽 P 칸, 가운데 버퍼 q 상자(두 칸 40 x 40, 빈 칸 점선, 찬 칸 `stage-checker-b` 에 흰 13px 값, 오른쪽 위 시각)와 그 아래 판정 칩(모두 기다림 `danger`, 교착 상태 보고 없음 `warning`), 오른쪽 C 칸, 아래 세마포어 상자 셋(이름, 오른쪽 "허가" 와 16px 숫자, 기다리는 스레드 `warning` 칩). if 로 기다림(스레드 셋, 넓은 640 x 298, 좁은 400 x 480)은 위에 P, C1, C2 칸, 아래 버퍼 상자와 모니터 상자(주인, 입구 줄, 대기 집합 줄). 상태 칩은 BLOCKED 를 채우지 않고 1.5px `warning` 테두리로 WAITING(`warning` 면)과 가르고, 입구 줄의 칩도 같은 모양. 쥔 것은 `mutex` 또는 `q` 칩(`accent`), 스레드를 끝낸 예외는 칸 아래 `danger` 칩.
- IP 조각화 장면(NET-012, 넓은 640, 좁은 400, 코드 패널 없음): 노드 A, R, B 상자(이름과 11px 고정폭 주소, R 은 주소 둘)와 링크 선(`text-muted` 1.5px, 위에 "MTU 1500", "MTU 576"). 넓은 배치는 노드가 한 줄에 서고 자리(노드, 링크)마다 패킷 칩을 아래로 쌓으며, 좁은 배치는 노드를 위에서 아래로 놓고 칩을 그 줄 오른쪽에 가로로 늘어놓는다. 데이터 패킷은 `accent` 칩, ICMP 오류는 `danger` 칩, 잃은 조각은 채우지 않은 점선 칩(글자는 모두 흰색). 그 아래 헤더 표(패킷, 길이, ID, 오프셋 "8바이트 단위 (바이트)", MF, DF, 내용, 흰 고정폭 12px, 좁으면 11px, 칸 x 는 세 시나리오의 모든 단계를 함께 재 고정), A 상자(경로 MTU 와 MSS 칩, 오른쪽 아래 시각), B 의 다시 맞추기 상자(받은 바이트를 `accent` 로 채운 막대, 구멍 위 바이트 범위, 끝을 모르면 테두리 점선, 시한이 지나 버리면 받은 바이트를 `stage-checker-b` 로), 맨 아래 R 과 B 의 조각 카운터 두 줄. 이번 단계에 바뀐 칩, 표 줄, 상자는 `stage-dl-changed`, `stage-dl-ran`, `stage-dl-lock--changed` 테두리.
- WAL 장면(DB-007, 넓은 640, 좁은 400, 코드 패널 없음): 맨 위 트랜잭션 칩(클라이언트가 본 상태, 실행 중 `accent`, 기다림 `warning`, 커밋됨 `success`, 사라짐 `danger`, 흰 글자, 비동기 커밋은 끝에 off). 그 아래 메모리 칸과 디스크 칸(`stage-dl-panel`)이 나란히 서고, 칸마다 페이지 상자, WAL 상자, 아래 상자(`stage-dl-lock`)를 위에서 아래로 쌓는다. 메모리 칸 이름 오른쪽에 서버 상태 칩(도는 중 `accent`, 죽음 `danger`, 복구 중 `warning`). 페이지 상자는 페이지 LSN(11px 고정폭 `text-disabled`)과 행(흰 고정폭), 데이터 파일에 아직 쓰지 않은 페이지에는 `warning` 칩 dirty, 블록이 없으면 테두리 점선. WAL 상자는 기록 한 줄에 위치(11px `text-disabled`), 종류, 트랜잭션(오른쪽 끝)을 적고, 좁은 배치는 종류를 줄이며(CKPT_SHUT, +I) 11px. 디스크 쪽 WAL 은 마지막 체크포인트의 REDO 위치부터 그린다. 아래 상자는 WAL 위치 insert, flush(서버가 접속을 받지 않으면 -)와 `pg_control` 의 state, checkpoint, REDO. 맨 아래 `stage-checker-b` 띠에 그 단계의 서버 로그 한 줄(좁으면 ; 나 , 뒤에서 나눠 두 줄까지, 글자는 줄이지 않는다, 없으면 11px 로 없다고 적는다). 빈 WAL 상자에는 "비어 있음". 이번 단계에 생기거나 디스크로 내려간 기록 줄은 `stage-dl-ran`, 바뀐 상자는 `stage-dl-lock--changed`, 바뀐 칩은 `stage-dl-changed`, 복구가 지금 다시 하는 기록은 왼쪽 `accent` 막대(`stage-dl-pc`).
- 페이징 장면(OS-015, 넓은 640, 좁은 400, 코드 패널 없음): 맨 위 접근 줄(`stage-dl-panel`)에 명령 칩(read `accent`, write `warning`), 고정폭 가상 주소, 1단계 번호, 2단계 번호, 위치 칸과 "->" 뒤 물리 프레임, 위치 칸(`stage-dl-lock`, 흰 고정폭 13px 가운데, 칸 위에 11px `text-disabled` 칸 이름, 모르면 -), 단계 칩(적중과 번역 끝 `success`, TLB 부재, 커널 처리, 교환 `warning`, 표 걷기 `accent`, 페이지 부재와 SIGSEGV `danger`, 넓으면 줄 오른쪽 끝, 좁으면 둘째 줄). 넓은 배치는 그 아래 세 열(왼쪽 CPU 상자와 TLB, 가운데 1단계 표와 2단계 표, 오른쪽 메모리 영역과 페이지 부재), 좁은 배치는 두 상자씩 세 줄. CPU 상자는 프로세스 칩(`accent`)과 CR3, PCID. 표 상자는 차 있는 칸과 지금 읽는 칸만 줄로(칸, 프레임, 켜진 비트 P W U A D), 지금 읽는 칸은 상자 왼쪽 바깥 틈의 `accent` 막대(`stage-dl-pc`, 바뀐 줄의 테두리와 겹치지 않게), 부재가 난 칸은 오른쪽에 `danger` 칩(없음은 "부재", 보호 위반은 "위반"). 페이지 부재 상자는 오류 코드 칩과 SIGSEGV 칩(`danger`), 아래 11px 로 0, 1, 2번 비트의 뜻. 메모리 영역은 maps 처럼 시작-끝, 권한, 이름과 상주 페이지 수. 맨 아래 `stage-checker-b` 띠에 TLB 적중, 부재, 표 읽기, 페이지 부재의 누적 수(좁으면 두 줄). 이번 단계에 바뀐 줄은 `stage-dl-ran`, 바뀐 상자는 `stage-dl-lock--changed`, 바뀐 칩은 `stage-dl-changed`.
- 포트와 소켓 장면(NET-013, 넓은 640, 좁은 400, 코드 패널 없음): 컴퓨터 상자 셋(서버 198.51.100.20, 클라이언트 192.0.2.10, 203.0.113.7, `stage-dl-lock`)을 위에서 아래로 쌓고, 상자 높이는 시나리오 넷의 가장 많은 소켓 수(4, 2, 1)로 고정한다. 상자 머리는 11px `text-disabled` 역할, 13px 고정폭 주소(`stage-dl-lock-name`), 오른쪽 끝에 프로세스 목록(이름과 pid). 그 아래 칸 머리(주인, 종류, 상태, 로컬, 상대)와 `ss` 처럼 소켓 줄: 주인 `pid/fd`(accept 큐는 "큐", 프로세스가 놓은 소켓은 -, 둘 다 `text-disabled`), 종류, 폭 96 으로 고정한 상태 칩(LISTEN `accent`, ESTAB `success`, FIN-WAIT-2, CLOSE-WAIT, TIME-WAIT `warning`, UNCONN 과 새 소켓 new 는 `stage-checker-b` 바탕에 1px `text-muted` 테두리, 모두 흰 글자), 로컬, 상대(흰 고정폭 12px), 끝에 11px `text-disabled` reuse 와 TIME-WAIT 남은 초. 좁은 배치는 줄 하나를 두 줄로 그려 아랫줄에 "로컬", "상대" 이름표와 주소(11px). accept 큐의 연결은 줄 둘레 점선(`stage-dl-waiter--timed`), 조각을 받은 줄은 상자 왼쪽 바깥 틈의 `accent` 막대(`stage-dl-pc`), 이번 단계에 바뀐 줄은 `stage-dl-ran`. 맨 아래 `stage-sig-term` 띠 둘: 조각 띠는 `stage-chip-pkt` 칩(SYN, DATA, FIN, UDP, 받는 소켓이 없으면 `--drop`)과 `출발 > 도착 -> 받은 소켓`(좁으면 ">" 뒤에서 접음), 호출 띠는 `pid: 호출 =` 과 결과(실패면 `stage-iso-chip--error` 칩, 자바 예외는 11px `text-disabled`, 좁으면 아랫줄). 비어 있는 상자와 띠는 11px `text-disabled` 로 "소켓 없음", "이 단계에 오간 조각 없음", "이 단계의 시스템 호출 없음".
- 해시 테이블 장면(DSA-006, 넓은 640, 좁은 400, 코드 패널 없음): 맨 위 셈 띠 `stage-dl-panel` 에 연산 `put("kiwi", 1)` 과 11px `text-disabled` 이름표 뒤 흰 고정폭 값(hashCode, 섞은 hash, 칸 번호 `& 15 = 2 (0010)`, 크기, 문턱, equals, compareTo). 넓으면 두 줄, 좁으면 네 줄(연산과 돌려준 값, hashCode 와 hash, 칸 번호와 크기와 문턱, 호출 수). 앞 단계와 값이 달라진 칸은 `stage-dl-ran` 상자, 돌려준 값은 칩(값이면 `stage-iso-chip--committed`, null 이면 `stage-ps-chip--plain`, 흰 글자). 그 아래 배열: 칸 `stage-dl-lock`(36 x 24, 좁으면 44, 트리 시나리오의 좁은 칸 21), 칸 번호는 위에 `stage-pg-label`, 16칸씩 한 줄(좁은 배치의 넣기와 늘리기는 8칸씩), 아직 없거나 버린 배열의 칸은 점선 `stage-dl-state--timed`. 배열 이름은 11px `text-disabled`, `resize()` 를 부른 단계는 이름 옆에 `stage-iso-chip--waiting` 칩. 사슬 노드는 칸 아래로 매단 `stage-ht-node`(`stage-checker-b` 바탕, 1px `text-muted` 테두리, 11px 흰 고정폭 키, 늘리는 동안 옛 배열의 나누는 사슬은 키 뒤에 lo, hi 글자), 노드 사이는 `stage-bt-link`. 줄마다 매달 깊이는 그 시나리오의 가장 긴 사슬로 고정한다. 늘리기는 옛 16칸을 위에, 새 32칸을 아래에. 트리 시나리오는 64칸 배열에 노드 수만 쓰고, 노드가 든 칸은 아래 칸 상자에 그린다. 사슬이면 넓은 배치는 11개 한 줄, 좁은 배치는 6개씩 두 줄. 레드블랙 트리면 중위 순서로 가로, 깊이 0 ~ 4 로 세로에 놓고 간선은 `stage-bt-edge`, get 이 지난 간선은 `stage-bt-edge--path`. 빨강 노드는 빨간 색 대신 흰 1.5px 점선 테두리(`stage-ht-node--red`). 좁은 트리는 칩에 넣은 차례 번호 1 ~ 11 을 쓰고 상자 아래 한 줄에 지금 노드의 키. 지금 보는 칸과 노드는 안쪽 아래의 `accent` 막대(`stage-dl-pc`, 3px), 이번 연산에서 들른 노드와 바뀐 노드는 2px `hover-edge` 테두리(`stage-ht-node--path`), 바뀐 칸은 `stage-dl-lock--changed`.
- 페이지 교체 장면(OS-016, 넓은 640, 좁은 400, 코드 패널 없음): 위에서 아래로 상자 셋. 참조열 상자(`stage-dl-panel`): 11px `text-disabled` 이름 "참조열"(넓으면 왼쪽, 좁으면 윗줄), 칸 위 참조 순번 `stage-pg-label`, 칸 `stage-dl-lock`(넓은 40 x 28, 좁은 28) 안에 13px 고정폭 페이지 번호(쓰기면 뒤에 w), 지나간 칸 아래 부재 `stage-iso-chip--error` 칩 F 와 적중 `stage-ps-chip--plain` 칩 H(흰 글자), 지금 처리하는 칸은 안쪽 아래 `accent` 막대(`stage-dl-pc`, 3px). 프레임 상자(`stage-dl-panel`): 프레임마다 32px 줄 하나에 바늘 칩(`stage-iso-chip--active`, 시계만), 프레임 번호(좁으면 숫자만), 페이지 칸(`stage-dl-lock`), 정책 값(11px `text-disabled` 이름표 뒤 흰 고정폭 값: 들어온 때, 마지막 사용, 다음 사용, 다시 안 씀) 또는 시계의 A, D 칸(`stage-dl-lock` 안 고정폭 "A 1"), 내보냄 칩 `stage-iso-chip--error` 와 되쓰기 칩 `stage-iso-chip--waiting`, 상자 맨 아래 11px 규칙 한두 줄(좁으면 낱말 단위로 접음). 맨 아래 `stage-pg-strip` 띠에 부재, 적중, 시계는 되쓰기 누적 수와 범례(F 부재, H 적중, w 쓰기, 넓으면 오른쪽 끝, 좁으면 둘째 줄). 바뀐 칸은 `stage-dl-lock--changed`, 바뀐 값과 수는 `stage-dl-ran` 상자.
- 메모리 매핑 장면(OS-017, 넓은 640, 좁은 400, 코드 패널 없음): 맨 위 `stage-dl-panel` 호출 띠에 `stage-dl-small` 프로세스 번호와 고정폭 호출 한 줄(`stage-pg-mono`, 좁으면 `--small` 로 ", " 와 " | " 뒤에서 두 줄까지 접음), 아랫줄에 사건 칩: 큰 부재 `stage-iso-chip--error`, 작은 부재 `--waiting`, 복사와 새 페이지와 쓰기 허용 `--active`, 부재 없음과 복사 없음 `stage-ps-chip--plain`, 디스크에 씀 `--committed`, 모두 흰 `stage-iso-chip-label`. 넓으면 왼쪽에 프로세스 상자(`stage-dl-lock`, 바뀌면 `--changed`, fork 는 둘을 위아래로), 가운데 물리 프레임 세로 줄, 오른쪽 디스크 페이지. 좁으면 프로세스, 프레임 두 열, 디스크 한 줄을 위에서 아래로 쌓는다. 프로세스 상자 안에 주소와 권한을 적은 `stage-dl-small` 영역 한 줄, 그리고 페이지 표 칸 둘(찬 칸 `stage-dl-lock` 안 `stage-pg-cell` 글자, 빈 칸 점선 `stage-dl-state--timed`), 접근한 칸 안쪽 아래 `stage-dl-pc` 막대. fork 전 자식 자리는 점선 상자. 프레임은 첫 줄 이름과 종류(캐시, 익명, 0 페이지), 둘째 줄 매핑 수와 더러움 칩(`--waiting`), 오른쪽 내용 한 글자 칸, 빈 프레임은 점선. 넓으면 표 칸에서 프레임으로, 캐시 프레임에서 디스크 페이지로 `stage-bt-link` 선, 접근한 칸의 선은 `--path`. 맨 아래 `stage-pg-strip` 띠에 프로세스마다 작은 부재와 큰 부재 누적 수. 바뀐 값은 `stage-dl-ran` 상자. 높이는 시나리오로만 정해져 단계마다 바뀌지 않는다.
- 복제 장면(DB-008, 넓은 640, 좁은 400, 코드 패널 없음, 높이는 시나리오로만 정함): 위에서 아래로 앱 띠(명령 한 줄, 결과 칩, 읽은 값과 옛 값 또는 새 값 칩, 동기 시나리오만 remote_write, on, remote_apply 단계 칩 셋), 서버 칸 둘(넓으면 나란히, 좁으면 위아래, `stage-dl-panel` 안에 이름, 역할 칩과 TL 칩, 위치 상자 `stage-dl-lock` 의 흰 고정폭 LSN, `accounts` 줄, 최근 WAL 기록 세 줄), 메시지 띠(두 서버 사이 `stage-bt-link` 화살표에 w 또는 r, 받지 못한 WALData 와 끊긴 선은 `stage-repl-link--dashed` 점선), `pg_stat_replication` 칸(넓으면 6열, 좁으면 3 x 2), 슬롯 칸 3열, 승격 시나리오만 timeline history 칸. 꺼진 서버는 점선 상자. 칩은 `stage-iso-chip--active`, `--waiting`, `--committed`, `--error`, `stage-ps-chip--plain` 위 흰 `stage-iso-chip-label`, 바뀐 줄은 `stage-dl-ran`, 바뀐 상자는 `stage-dl-lock--changed`.
- TCP 흐름 제어 장면(NET-014, 넓은 640, 좁은 400, 코드 패널 없음, 높이는 시나리오로만 정함): 위에서 아래로 사건 줄(그 단계 마지막 사건 시각과 칩), 보내는 쪽 띠 16칸(확인됨, 날아감, 잃음, 다시 보냄은 기존 `stage-pkt` 변형, 다시 보냈지만 또 사라진 조각은 잃음 색 위 `stage-tf-rtx` 테두리, 보내도 됨은 점선, 파란 밑줄이 min(cwnd, rwnd)), 선 상자(이번 단계에 보낸 조각과 돌아온 ACK, 중복 ACK 는 회색), 받는 쪽 띠(앱에 넘김, 버퍼 대기, 구멍 점선, 받는 창 시나리오만 받는 버퍼 4칸 줄), 그래프(`stage-tf-line` 은 채우지 않는 꺾은선: cwnd 는 두꺼운 선, ssthresh 는 점선, rwnd 는 얇은 선, 아주 큰 ssthresh 는 그리지 않음, 지금 단계 세로선), 값 줄(바뀐 값은 상자). 좁은 배치는 줄마다 왼쪽에서 시작하고 이름표와 값 사이는 8 이상. 칩은 `stage-iso-chip--active`(느린 시작, 혼잡 회피, 한정 전송, 창 부풀리기, RTT 표본), `--committed`(ssthresh 도달, 빠른 회복 끝, 창 갱신), `--waiting`(중복 ACK, 창 탐색), `--error`(빠른 재전송, 창 0, 타임아웃) 위 흰 `stage-iso-chip-label`.
- CPU 스케줄링 장면(OS-018, 넓은 640, 좁은 400, 코드 패널 없음, 새 CSS 없음): 위에서 아래로 간트 상자(`stage-dl-panel` 안 12칸, 지난 토막은 `stage-dl-lock` 에 프로세스 이름, 이번 단계에 자란 토막은 `--changed`, 아직 안 온 칸은 점선 `stage-dl-state--timed`, 지금 칸 아래 `stage-dl-pc` 막대, 눈금 0 ~ 12), 실행 상자(실행 중 칩 `stage-iso-chip--active`, RR 이면 퀀텀 사용량, 준비 큐 칩 `stage-ps-chip--plain` 은 줄 선 차례), 프로세스 표(도착, 버스트, 남은 시간, 대기, 끝난 때, 이번 단계에 바뀐 값은 `stage-dl-ran` 틀, 사건 칩 도착 `stage-ps-chip--plain`, 밀려남 `stage-iso-chip--waiting`, 끝 `--committed`), 평균 띠 `stage-pg-strip`. 값 자리는 미리 잡아 단계 사이에 글자가 움직이지 않는다.
- 동적 계획법 장면(DSA-008, 400 x 214 ~ 268, 코드 패널 옆, 한 배치): 맨 위 문제와 오른쪽 센 수(13px mono `on-accent`, `stage-sort-range`), 그 아래 이번 단계의 셈 두 줄(점화식과 대입한 값). 열 번호 11px(`stage-sort-index`), 모서리의 열 이름 n, c 는 11px mono `text-disabled`(`stage-dp-corner`), 행 이름 12px mono 흰 글자(`stage-dp-label`). 표 칸 40 x 26, 간격 44, 행 간격 32, 값 14px mono 흰 글자. 칸 역할: 채움 `stage-checker-a` + 1px `text-muted`, 기저(fib(0), fib(1)) `stage-checker-b` + `stage-viewer` 테두리와 흐린 값, 아직 적지 않은 칸 `text-disabled` 점선, 지금 적는 칸 `accent` + 2px `hover-edge`, 읽는 칸 2.5px `hover-edge` 테두리, 거꾸로 따라가며 넣었다고 정한 칸 `success` 면에 흰 값. 표 아래 12px mono 흰 글자 줄 하나에 메모 없는 부른 수나 그 칸을 마지막으로 고친 물건(`stage-dp-aux`), 그 아래 호출 스택 줄 또는 물건 칩 셋(지금 물건 `stage-iso-chip--active`). 결과와 상태는 흰 글자 칩(메모 적중과 넣음은 `--committed`, 다시 넣음 `--waiting`, 앞으로 돈 답 24 는 `--error`, 뺌은 `stage-ps-chip--plain`), 옆 메모 13px, 범례 한 줄 11px. Motion 없음(칸 색만 바뀌고 셈 줄이 무엇이 바뀌었는지 글로 보인다)
- 이진 탐색 트리 장면(DSA-009, 400 x 364, 코드 패널 옆, 한 배치): 노드(반지름 17, 값 16px mono)의 가로 자리는 키의 차례, 세로 자리는 깊이라 회전하면 위아래로만 움직인다. 맨 위 왼쪽 연산, 오른쪽 높이와 견준 횟수(13px mono), 그 아래 상태 칩(`stage-iso-chip`: 끝남 success, 문제가 남음 warning, 알림 accent). 지금 노드 `accent`, 지나온 간선 `stage-heap-edge--active`, 멈춘 빈자리 점선 원. 레드블랙의 빨강은 해시 테이블 장면처럼 흰 점선 테두리이고, 지금 노드가 빨강이면 파란 바탕 위에 흰 점선을 겹친다. 이름표(p, s, x, 부모, 조부모, 삼촌)는 노드 오른쪽 11px, 자리가 없으면 왼쪽. 맨 아래 중위 순회 줄과 범례 11px. 새 CSS 없음
- 프로세스 만들기와 거두기 장면(OS-019, 넓은 640, 좁은 400, 코드 패널 없음, 새 CSS 없음): 맨 위 `stage-pg-strip` 호출 띠(고정폭 호출 한 줄, 아랫줄에 부른 프로세스, 사건 칩, 반환값), 가운데 프로세스 나무, 맨 아래 시나리오별 판(터미널과 out.txt, 상태 값의 상위 8비트와 하위 7비트, 거둔 기록, out.txt 의 줄 칸). 프로세스 상자는 `stage-dl-lock`, 호출한 쪽은 `--changed` 와 위쪽 `stage-dl-pc` 막대, 좀비는 `stage-sig-box--zombie`, 아직 없거나 거둬진 자리는 점선 `stage-dl-state--timed`. 상태 칩은 R `stage-iso-chip--active`, S `stage-ps-chip--plain`, Z `stage-iso-chip--waiting`. 바뀐 줄은 `stage-dl-ran`. 부모와 자식은 가로와 세로 선(`stage-bt-link`)으로만 잇고 새로 생기거나 옮겨진 선은 `--path`. 좁으면 `ps --forest` 처럼 위에서 아래로 쌓고 깊이마다 20px 들여 쓴다. 상자 자리와 높이는 시나리오로만 정해진다.
- 이름, inode, 데이터 블록 장면(OS-020, 넓은 640, 좁은 400, 코드 패널 없음, 새 CSS 없음): 맨 위 `stage-pg-strip` 명령 띠(친 명령, 아랫줄에 사건 칩과 호출), 가운데 세 열은 왼쪽 디렉터리 표(`stage-dl-panel`, 줄마다 이름과 번호)와 그 아래 프로세스의 fd 3, 가운데 inode 칸(`stage-dl-lock`, 바뀌거나 지나간 칸은 `--changed`, 지나간 칸은 위쪽 `stage-dl-pc` 막대), 오른쪽 데이터 블록. 맨 아래 결과 띠(출력, 쓰는 inode, df, du). 빈 자리는 점선 `stage-dl-state--timed`, 바뀐 값은 `stage-dl-ran`. 이름과 fd 에서 inode, inode 에서 블록은 실선 `stage-bt-link`(지나간 길 `--path`), 심볼릭 링크에 적힌 글자에서 이름으로는 점선 `stage-dl-edge--timed`. 선은 가로와 세로뿐이고, 좁아도 세 열을 지킨다(왼쪽에서 오른쪽이 "이름, 번호, 내용"의 차례라서).
- DHCP 장면(NET-015, 넓은 640, 좁은 400, 코드 패널 없음, 새 CSS 없음): 위는 DNS 장면의 세로줄과 메시지 화살표(`stage-dns-*`)이고 브로드캐스트는 모든 세로줄에 화살촉을 찍는다. 브로드캐스트가 닿는 곳을 보이려고 같은 망의 "다른 PC" 줄을 둔다. 꺼진 서버는 그때부터 점선(`stage-dns-gap`). 아래는 `stage-dl-panel` 상자: 지금 메시지의 주소와 헤더와 옵션(없는 값은 `stage-dns-record--empty` 의 "-"), 클라이언트 상태 칩(BOUND `--committed`, REBINDING `--waiting`, INIT 과 INIT-REBOOT `stage-ps-chip--plain`, 나머지 `--active`)과 임대 막대(`stage-pg-strip` 위에 `stage-dl-pc`, T1, T2, 끝 눈금), 서버의 임대 기록 표. 이번 단계에 바뀐 값은 `stage-dl-ran`. 좁으면 상자를 차례로 쌓는다. 높이는 시나리오로만 정해진다.
- 정규화 장면(DB-009, 넓은 640, 좁은 400, 코드 패널 없음, 새 CSS 없음): 맨 위 `stage-pg-strip` 띠(한 일인 SQL 이나 종속을 고정폭으로, 결과 칩, 표 나누기에서는 남은 사본 수), 그 아래 표들. 표는 공용 표 칸(`stage-join-*`)이고 이름 오른쪽에 만족하는 가장 높은 정규형, 후보 키 열의 머리 아래에 `stage-dl-pc` 막대. 칸 표시는 사본 `stage-arp-cell--broadcast`, 지금 읽는 칸 `stage-join-cell--outer`, 쓴 값과 견주는 칸 `--inner`, 문제가 된 칸 `stage-svc-cell--reason`, 새로 채운 칸 `--new`, 지운 줄과 떠난 열 `stage-gb-cell--dropped`. 떠난 열은 빈 점선 칸으로 자리를 남기고, 아직 없는 표는 점선 상자 `stage-dl-state--timed` 로 자리를 지켜 단계 사이에 움직이지 않는다. 조인 결과에는 키 막대와 정규형을 적지 않는다. 맨 아래 범례.
- 배열과 연결 리스트 장면(DSA-010, 넓은 640, 좁은 400, 코드 패널 없음, 새 CSS 없음): 맨 위 `stage-pg-strip` 띠에 부른 메서드와 돌려준 값 칩(`stage-iso-chip--committed`), 그 아래 구조마다 `stage-dl-panel` 상자 하나(위 ArrayList, 아래 LinkedList). 머리에는 이름과 센 수(옮김, 복사, 걸음, 링크, 크기, 용량)를 두고 좁으면 수를 이름 아래 줄로 내린다. 바뀐 수는 `stage-dl-ran`. 배열 칸과 노드는 `stage-dp-cell`(이번 단계 `--current`, 새 원소 `--chosen`, 남은 옛 값 `--base`, 빈 칸과 떼어 낸 노드 `--empty`). 배열 칸은 붙이고 번호를 아래에, 노드는 띄우고 사이에 `next`(위 선)와 `prev`(아래 선)를 `stage-edge` 로, 새로 적은 링크는 `stage-edge--active`. 새 노드는 두 노드 사이의 한 줄 아래에 그려 원래 노드가 움직이지 않는 것을 보인다. 원형 배열은 마지막 칸에서 첫 칸으로 돌아오는 선, head 는 칸 위, tail 은 번호 아래. 장면의 높이는 시나리오로만 정해진다.
- 이더넷과 ARP 장면(viewBox 688 x 376, 코드 패널 없음, `stage-svg--wide`): 위에 호스트 넷(136 x 60, 이름, IP, MAC 세 줄 가운데 맞춤, MAC 은 11px 고정폭 `text-disabled`), 가운데 스위치 막대와 포트 1 ~ 4(호스트 가운데 아래), 호스트와 포트를 잇는 세로 선. 선 위의 프레임은 칩(44 x 18, ARP 는 `accent`, IP 는 `success`)과 방향 삼각형, 지나가는 선은 굵은 `hover-edge`. 넘쳐 보낼 때는 여러 선에 칩이 함께 뜬다. 보내는 호스트는 2px `hover-edge` 테두리, 프레임을 버리는 호스트는 흐림(불투명도 0.35), 받아 처리하는 호스트는 `success` 점선 고리, 방금 배운 포트는 2px `hover-edge` 테두리. 스위치 아래 가운데에 판단 두 줄(12px 고정폭). 아래 왼쪽은 보내는 쪽의 ARP 캐시, 오른쪽은 스위치 MAC 표(조인 장면의 `stage-join-*` 칸, 빈 표는 점선 한 줄 "비었음", 방금 생긴 줄은 2px `hover-edge`), 맨 아래는 선 위 프레임의 칸(목적지 MAC, 출발지 MAC, 타입, 내용, 머리글 11px), 목적지가 브로드캐스트면 그 칸에 2px `warning` 테두리. 좁은 배치(400 x 506): 호스트 칸 86 x 52 에 이름, IP 끝 자리(.10), MAC 끝 바이트(:0a)만 쓰고 판단 줄 아래 범례 한 줄(12px 고정폭 `text-disabled`, "R: 라우터, IP 192.168.0.x, MAC 02:00:00:00:00:xx"), 스위치 이름은 포트 2 와 3 사이, ARP 캐시와 MAC 표는 위아래, 프레임 칸은 두 줄(목적지, 출발지, 타입 / 내용).
- 리눅스 프로세스와 시그널 장면(넓은 640 x 284, 좁은 400 x 472, 코드 패널 없음): 맨 위 터미널 줄(고정폭 13px, `stage-checker-b` 바탕), 왼쪽 프로세스 트리(상자 140 x 40: 첫 줄 PID(고정폭 12px `text-disabled`)와 이름 13px, 둘째 줄 메모 11px, 오른쪽 위 STAT 배지 18 x 18: R 은 `success` 바탕, S 는 기본, Z 는 2px `warning` 테두리), 오른쪽 ps 표(PID, PPID, STAT, CMD, `stage-join-*` 칸), 표 아래 시그널 줄과 종료 상태 줄. 이번 단계의 프로세스는 `accent` 상자와 표 줄 2px `hover-edge` 테두리, 좀비 상자는 2px `warning` 점선. 시그널은 부모와 자식을 잇는 트리 간선 위에 2px `warning` 점선과 화살촉으로 겹쳐 긋고, 이름표("SIGTERM 15", `warning` 바탕에 흰 11px 고정폭 글자. `warning` 은 어두운 무대에서 글자색으로는 대비가 모자라다)는 단 사이 틈에서 간선의 가로 범위 바깥, 자식 쪽에 둔다(제 선과 이웃 간선을 덮지 않는다, Vitest 가 선을 찍어 검사). 입양된 고아는 PID 1 아래 둘째 열로 Motion 으로 옮기고 간선도 따라 움직인다. 좁은 배치는 트리 아래에 표를 둔다.
- 윈도우 레지스트리 장면(넓은 640 x 410, 좁은 400 x 642, 코드 패널 없음): 맨 위 명령 줄(고정폭 13px, 좁은 배치는 두 줄로 나눔), 32비트 리디렉션 시나리오에서는 명령 줄 오른쪽 끝에 비트 칩(64비트 `accent`, 32비트 `warning` 바탕, 흰 글자). 왼쪽은 regedit 같은 키 나무(줄 20, 들여쓰기 16, 펼침 삼각형과 폴더 칸, 이름 고정폭 12px): 찾은 키 `accent` 바탕, 지나간 경로의 키 `hover-edge` 테두리, 리디렉션된 키 `warning` 바탕, 별칭(HKCU, HKCR)은 `text-disabled` 점선 테두리, 가려진 키는 취소선과 점선, 찾다가 없던 곳은 `danger` 점선. 줄 오른쪽 끝에 짧은 꼬리표(11px). 나무에는 시나리오에 필요한 키만 두고 줄 수(최대 12)만큼 자리를 늘 비워 둔다(시나리오를 바꿔도 그림 높이가 같다). 넓은 배치는 나무 오른쪽, 좁은 배치는 나무 아래에 메모 두 칸(이름표 `text-disabled`, 경로 고정폭)과 결과. 맨 아래 값 표는 공용 표 칸(이름, 종류, 데이터), 찾은 값 줄은 `hover-edge` 2px. 좁은 배치는 데이터를 이름과 종류 아래 줄로 내린다
- TCP 연결 장면(넓은 640 x 436, 좁은 400 x 590, 코드 패널 없음): 위에 두 끝의 상자(이름 11px `text-disabled`, 주소 고정폭 12px, 지금 상태 고정폭 13px, 이번 단계에 상태가 바뀐 쪽은 `hover-edge` 2px 테두리). 그 아래 세로 레인 둘(`text-disabled` 1px). 조각은 보낸 쪽 레인에서 받는 쪽 레인으로 비스듬히 내려가는 화살표(닿은 때가 보낸 때보다 아래), 지난 것은 `text-muted` 1.5px, 이번 단계에 보낸 것은 `hover-edge` 2px 로 그어 나간다. 화살표 위에는 플래그만(데이터가 있으면 `len`), 선을 따라 돌려 쓴다(고정폭 12px). 받은 쪽이 바로 답하는 조각은 닿은 자리에서 떠나므로 화살표가 꺾인 모양이 되고, 긴 번호 글자는 그 틈에 들어가지 않아 번호는 표로 뺀다. 상태가 바뀐 자리는 레인 위 점(r 3)과 바깥쪽 상태 이름(고정폭 11px). TIME-WAIT 의 2MSL 은 클라이언트 레인 위 `warning` 3px 점선. 아래에 조각 기록 표(#, 방향, 플래그, seq, ack, len)와 번호 표(SND.UNA, SND.NXT, RCV.NXT, 바뀐 칸 `hover-edge` 2px), 넓은 배치는 나란히, 좁은 배치는 위아래. Vitest 가 화살표 글자와 모든 화살표 선이 겹치지 않는지 검사한다
- 힙 장면(400 x 292, 코드 패널 옆, `stage-svg--tall`): 위에 완전 이진 트리(세 층, 마디 반지름 17, 값 고정폭 16px, 마디 왼쪽에 칸 번호 11px `text-disabled`), 아래에 같은 원소의 배열(칸 44 x 34, 인덱스는 칸 아래, 힙 밖의 빈칸은 점선). 역할 클래스를 마디와 칸에 함께 건다: 움직이는 원소 k 는 `accent` 바탕, 비교 상대(부모 p, 고른 자식 c)는 `hover-edge` 2.5px 테두리, 살펴보고 고르지 않은 자식은 `text-muted` 점선, 두 원소 사이 트리 간선은 `hover-edge` 2.5px. 원소는 값으로 구별해 바꾸기에서 트리와 배열 양쪽 자리로 함께 움직인다(Motion spring). 꺼낸 값은 왼쪽 위 `warning` 바탕 칩, 맨 아래 변수 줄(i, k, p 또는 c, n) 고정폭 13px
- 병합 정렬과 퀵 정렬 장면(400 x 254, 코드 패널 옆, 한 배치): 맨 위 지금 구간(`merge(lo, mid, hi)` 나 `partition [lo, hi)`, 13px mono `on-accent`)과 오른쪽 비교 누계(퀵 정렬은 분할 깊이도), 구간 괄호(`text-muted` 1.5px, 병합 정렬은 mid 눈금). 배열 여섯 칸(52 x 40, 값 18px mono, 같은 값 5 의 두 원소는 칸 오른쪽 아래 12px a, b 이름표), 인덱스는 칸 아래 11px `text-disabled`. 칸 역할: 이번 합치기가 쓴 칸과 기준보다 작은 무리 `accent`, 기준 `warning`, 제자리 `success`, 아직 안 쓴 칸과 꺼낸 보조 칸 `text-disabled` 점선 + 흐린 값, 구간 밖 `stage-checker-a`, 지금 칸(k 나 j) `on-accent` 2.5px 테두리. 병합 정렬은 배열 아래 보조 배열(aux, mid 자리 점선)과 손가락 i, j(13px mono `hover-edge`), k 는 배열 위. 퀵 정렬은 경계 i 를 `hover-edge` 2px 세로선, 바꾸기는 원소 열쇠로 두 칸이 자리를 바꾼다(Motion spring). 그 아래 살아 있는 재귀 호출의 구간 막대(높이 8, 한 줄에 한 층, 왼쪽 깊이 숫자, 바깥 호출 `stage-viewer`, 지금 호출 `text-disabled`), 맨 아래 범례 한 줄 11px. 이번 단계의 판단은 설명 줄이 말하므로 그림에 다시 쓰지 않는다
- 이진 탐색 장면(DSA-007, 400 x 281, 코드 패널 옆, 한 배치): 맨 위 부른 메서드와 오른쪽 살펴본 칸 수(13px mono `on-accent`, 정렬 장면의 `stage-sort-range`), 그 아래 이번 단계의 셈 한 줄(mid 계산, 견줌과 옮긴 포인터, 돌려준 값). 후보 구간 괄호(`stage-sort-bracket`). 배열 15칸(22 x 30, 간격 24, 값 14px mono), 반열린 구간 시나리오는 끝 다음 자리 15 를 `text-disabled` 점선 칸으로. 칸 역할: 후보 `stage-checker-a` + 1px `text-muted`, 후보 밖 `stage-checker-b` + `stage-viewer` 테두리와 흐린 값, 지금 보는 mid `accent` + 2px `hover-edge`, 찾음 `success` 면에 흰 값. 칸 아래 견줌 기호 <, <=, =, >=, > 는 11px mono `text-disabled` 이고 같음만 흰 글자이며, 한 번 견줄 때마다 버린 반 전체에 붙는다. 인덱스 11px, lo, mid, hi 포인터는 세 줄에 따로(Motion spring). 찾지 못하고 끝나면 넣을 자리에 `stage-sort-boundary` 세로선. 아래에 남은 후보 수 기록, 돌려준 값은 `stage-iso-chip--active` 흰 글자 칩과 옆 메모(넣을 자리, 같은 값의 칸 범위, 개수), 범례 한 줄과 기호 메모 한 줄 11px. 정렬 장면과 달리 셈 줄을 그림에 쓴다(포인터 셋이 한 단계에 하나만 움직여 무엇이 바뀌었는지 글로 보이는 편이 낫다)
- 공용 표 칸(`stage-join-cell`)에 붙이는 장면별 수식 클래스(새 줄, 지금 줄 테두리 등)는 `.stage-join-cell.stage-xxx--yyy` 로 겹쳐 쓴다. 공용 규칙이 globals.css 뒤쪽에 있어 클래스 하나짜리 수식은 같은 우선순위로 덮인다(v0.17.0 의 ARP 새 줄 테두리가 보이지 않던 일, e2e 가 테두리 굵기를 검사).
- 재생기 제목(`figcaption.sh-panel__title`)은 재생기 안에서만 줄을 바꾼다(높이 auto, 최소 22px). sh-classic 의 한 줄 고정이면 좁은 화면에서 긴 제목이 잘린다. e2e 가 모든 장면 페이지에서 제목이 잘리지 않는지 본다.
- B+트리 인덱스 장면(viewBox 400 x 268, 코드 패널 옆, `stage-svg--tall`): 노드는 키 칸(21 x 24) 3개, 빈 칸은 점선(`stage-bt-cell--empty`), 넘친 순간에만 칸이 4개. 리프는 한 줄에 왼쪽부터, 안쪽 노드는 자식들 가운데 위(단 사이 58). 리프 줄 높이는 시나리오 안에서 고정하고 시나리오에서 가장 높은 트리가 맨 위 질의 줄(12px 고정폭)과 아래 두 줄 사이 가운데에 오게 한다(`leafYFor`). 자식 간선은 키 칸 경계에서 나간다. 리프 사이 화살표가 리프 연결이고 범위 읽기에서 따라간 연결과 내려온 길 간선은 `accent`. 지금 읽은 노드는 `accent` 면, 비교하는 키와 위로 올라가는 키는 2px `warning` 테두리, 방금 넣은 키는 `hover-edge` 테두리, 찾은 키와 결과 키는 리프에서만 `success` 면, 넘친 노드는 바깥 3px 에 `danger` 테두리, 새 노드는 `hover-edge` 점선 테두리. 안쪽 노드를 쪼갤 때 위로 옮기는 키는 어느 노드에도 그리지 않고 두 반쪽 사이 반 단 위에 칸 하나로 띄운다. 아래 두 줄은 `stage-bfs-label`.
- 다익스트라 장면(viewBox 400 x 324, 코드 패널 옆, `stage-svg--tall`): BFS, DFS 장면의 그래프 자리, 정점과 간선 색, 띠, 배열 표, 아래 두 줄을 그대로 쓴다. 간선 가운데에 무게(12px 고정폭 `text-disabled`, 음수는 `warning`)를 무대 바탕색 상자(22 x 16, `stage-dj-wbox`)로 선을 가려 얹는다. 띠는 우선순위 큐이고 칸이 "(11,E)" 가 들어가게 넓다(52). 꺼낸 항목은 맨 왼쪽에 `accent` 면과 2px `hover-edge` 테두리(`stage-dj-qcell--polled`), 낡아서 버리는 항목은 BFS 의 중복 칸(`danger` 테두리). 방향 간선(음수 간선 시나리오)은 끝에 화살촉(`stage-dj-arrow`, 나무 간선이면 `accent`). 표는 `distTo`, `edgeTo`(BFS 와 비교에서는 두 나무의 `edgeTo`), 실제 최단 거리와 다른 칸은 2px `danger` 테두리.
- 서술자 표 장면(viewBox 400 x 290, 코드 패널 옆, `stage-svg--tall`): 맨 위에 친 명령(13px 고정폭 `on-accent`), 그 아래 프로세스마다 서술자 표가 x 8, 140, 272 에 많아야 셋 나란히. 표는 번호 열(24, 12px `text-disabled`)과 가리키는 곳 칸(96 x 22, `stage-checker-a`), 칸 왼쪽 4px 띠의 색이 대상을 말한다(터미널 `text-muted`, out.txt `accent`, 파이프 쓰기 `success`, 파이프 읽기 `warning`). 빈 칸은 점선 테두리와 "-", 이번 단계에 바뀐 칸은 2px `hover-edge` 테두리, 일하는 프로세스는 이름 앞 4 x 16 `accent` 막대와 밝은 이름. 아래 두 출력 상자(184 x 86, `stage-checker-b`)는 터미널 화면과 out.txt 내용, 파이프 시나리오는 파이프 안과 터미널 화면. 상자 제목 11px `text-disabled`, 줄은 12px 고정폭, 빈 상자는 "(비었음)" 또는 "(없음)". 글자 크기는 모두 11px 이상.
- GROUP BY 장면(viewBox 400 x 300, 코드 패널 옆, `stage-svg--tall`): 조인 장면의 표 부품(`Cell`, `Head`, `stage-join-*`)을 그대로 쓴다. 왼쪽 위 직원 표(name, dept_id, salary), 오른쪽 위 무리 표(key, count, sum, 정렬 시나리오에서는 누적값 한 줄), 왼쪽 아래 결과 표, 오른쪽 아래 판정 칸(식 16px 고정폭, 결론 14px: 새 무리와 참은 `success`, 더함과 같은 키는 `hover-edge`(`stage-gb-verdict--add`), 거짓은 `text-disabled`, 키 바뀜은 `warning`). 지금 읽는 행은 `accent` 채움, 새 무리와 내보낸 결과는 2px `success` 테두리, 더한 무리는 2px `hover-edge` 테두리. WHERE 에서 걸러진 행과 HAVING 에서 지운 무리는 점선 칸(`stage-gb-cell--dropped`)에 흐린 글자.
- SQL 조인 장면(viewBox 400 x 324, 코드 패널 옆, `stage-svg--tall`): 위에 조인 식(12px mono `on-accent`). 왼쪽 열에 employees 표와 아래 결과 표, 오른쪽 열에 departments 표와 아래 비교 칸(중첩 루프) 또는 해시 표(해시 조인). 표 이름 11px `text-disabled`, 머리 칸 `stage-checker-b` 면 + 11px mono `text-disabled`, 칸 `stage-checker-a` 면 + 1px `border-strong`, 값 12px mono `on-accent`(NULL 은 `text-disabled`). 바깥 행 `accent` 면, 안쪽 행과 찾은 해시 칸 2px `hover-edge` 테두리, 새로 넣은 결과 행과 해시 칸 2px `success` 테두리. 지금 비교하는 짝은 employees 의 dept_id 칸 오른쪽에서 departments(또는 해시 칸) 왼쪽으로 2px 선: 참 `success`, 거짓 `text-muted` 점선, 알 수 없음 `warning` 점선. 비교 칸은 세기(12px `text-disabled`), 식(16px mono `on-accent`), 판정(14px, 선과 같은 색).
- OSI 계층 더미: TCP/IP 4계층 묶음 틀(RFC 1122: 응용 7~5, 전송 4, 인터넷 3, 링크 2~1) 안에 OSI 칸. 틀은 1px(지금 계층이 든 틀은 2px), 색은 그 묶음 헤더의 PDU 색(응용은 데이터와 같은 `stage-document` 회색, 전송 `hover-edge`, 인터넷 `success`, 링크 `danger`). 틀 이름 글자는 11px `text-disabled`(어두운 무대에서 진한 파랑, 초록 글자는 대비가 모자라 무채색). 칸은 높이 34, 계층 이름 13px `on-accent` + 대표 예 11px `text-disabled` 두 줄.
- OSI 말풍선: PDU 위에 이 계층이 실제로 적거나 읽는 값(헤더 필드) 한 줄. `stage-checker-b` 면, 1px `text-muted` 테두리, 11px mono `on-accent`. 이 계층 헤더 칸이 있으면 말풍선 왼쪽을 그 헤더 위에 붙이고 1px `text-disabled` 지시선으로 잇는다. 6계층은 말풍선 대신 글자 -> UTF-8 바이트 표(칸 24 x 15, 위 줄 `stage-checker-a`, 아래 줄 데이터와 같은 `stage-viewer`, 공백은 받침 모양 선).
- OSI 데이터 칸: 7계층만 글자, 6계층부터 UTF-8 바이트 16진수 두 줄(줄 간격 15, 상자 높이 36).
- OSI PDU 장면: PDU 는 상자 안의 상자. 헤더가 있는 계층마다 감싸는 상자(1.5px 그 계층 색 테두리, `stage-checker-b` 면, 안쪽 여백 가로 3 세로 4)를 두고 헤더 칸은 상자 왼쪽, 트레일러 칸은 오른쪽, 맨 안은 데이터 칸. 이번에 붙인 상자는 흰 2px 실선, 떼는 상자는 흰 2px 점선(5 3)이고 맨 위 층에 따로 그린다. 반대편 같은 계층 칸은 1.5px `hover-edge` 점선, 두 칸 사이에 1px `text-muted` 점선. PDU 아래 두 줄: 계층 PDU 이름(13px `text-disabled`), 구성 한 줄(12px mono `on-accent`). 매체 단계의 선은 점선이 흐른다(움직임 줄이기 설정이면 멈춤). 왼쪽 아래 세 줄 범례(11px `text-disabled`). 더미 제목은 바깥쪽 끝에 맞춘다.
- OSI 좁은 배치(viewBox 400 x 626, v0.31.1): 두 계층 더미(칸 폭 176)를 위에 나란히, 매체 선을 그 바로 아래(글자는 선 아래 16), PDU 는 그 아래 전체 폭 띠(위 말풍선 또는 6계층 바이트 표 자리 36, 가장 높은 PDU 84, 아래 두 줄 36)에 높이를 고정해 둔다. 지금 계층은 PDU 높이 대신 더미의 칸 색으로 보인다. 범례는 띠 아래. 가장 바깥 PDU(OSI 그대로의 프레임)는 384 로 띠 폭을 다 쓴다. 계층 칸 글자는 이름 기준선 13, 예 29(두 글자 상자가 겹치지 않게, 두 배치 같음).
- 장면 배치 검사: 장면 글자끼리 겹치지 않고 그림 밖으로 나가지 않으며 상자 안 글자는 상자를 넘지 않는다. 새로 나타나는 조각은 제자리에서 나타난다(다른 부품을 가로질러 날아오지 않는다). e2e 가 모든 단계를 검사한다.
- 코드 패널이 없는 장면(상태도, 표 비교)은 무대가 본문 폭을 다 쓴다(`anim__body--single`).
- 상태도·그래프 장면: 상태 상자는 `stage-cell`, 이번 단계에서 들어간 상자는 채우지 않고 3px `hover-edge` 테두리(`stage-cell--target`, 안의 표가 묻히지 않게). 화살표 1.5px `text-muted`, 이번 단계 화살표 2.5px `hover-edge`, 화살표 머리도 같은 색. 화살표 이름 12px `text-disabled`, 이번 단계는 `on-accent`. 움직이는 표(프로세스 등)는 28x16, 1px `on-accent` 테두리, 첫째 `hover-edge` 면, 둘째 `success` 면, 글자 11px mono.

- 정지 장면(`figure.still`, ADR-0014): 레슨 글 옆에 두는 재생기의 한 단계. 폭은 가장 넓은 장면 688 + 테두리까지, 1px `chrome-frame` 테두리, 무대는 재생기와 같은 면, 설명은 아래 `sunken` 면에 13px `text-secondary`, 끝에 재생기의 그 단계로 가는 `link` 색 밑줄 링크. 조작 줄과 움직임이 없다.

### 17.5 확인 퀴즈

- 위치: 레슨 끝 "확인 퀴즈" 절. `.sh-panel` 제목 띠 -> 문항 목록(`canvas` 면, 안쪽 여백 12px, 문항 사이 12px) -> 아래 `.sh-toolbar` 한 줄(왼쪽 점수 `text-secondary`, 오른쪽 [다시 풀기] `.sh-btn`).
- 문항: `fieldset.sh-group` + `legend`(`문제 n / N`). 질문 14px, 보기는 `.sh-check` 라디오 세로 목록.
- 채점: 고르는 즉시. 정답 보기 `success-subtle` 면 + 1px `success` 테두리, 틀리게 고른 보기 `danger-subtle` 면 + 1px `danger-border` 테두리, 나머지 보기는 잠겨 `text-disabled`. 정답과 고른 보기 글자는 `text` 로 되살린다. 아래에 `.sh-alert--success` 또는 `--danger` 띠(첫 줄 판정, 둘째 줄 해설 `text` 색), `role="status"`.
- sh-classic 결함 보정: 아무것도 고르지 않은 라디오 묶음은 `:indeterminate` 에 걸려 체크박스용 네모가 그려진다. 라디오에서는 `::after` 를 지운다.

### 17.6 움직임

- 8절의 예외: **재생기 무대(`.anim__stage`) 안에서만** 이동과 색 전환을 허용한다. 새 장면의 시간은 `src/components/stage/motion.ts` 한 곳에서 정한다: 자리 옮김 spring 1초(튐 0.12), 길을 따라 오감 1.15초, 나타남 0.4초, 한 단계 안의 앞뒤 간격 0.55초. 옛 장면은 색 전환 200ms. 화면 틀, 메뉴, 목차, 서랍은 즉시 바뀐다.
- `MotionConfig reducedMotion="user"` 와 `.sh-root` 의 reduced-motion 규칙으로 움직임 줄이기 설정을 따른다.

### 17.7 언어

- 한국어가 기본(주소 접두사 없음), 영어는 `/en` 아래. 화면 틀 문구는 `src/lib/i18n/messages.ts`, 레슨 본문은 `<slug>.<언어>.mdx`, 애니메이션 단계 설명은 프레임 생성 함수가 언어를 받아 만든다. 결정 근거는 `docs/adr/0003-i18n-routing.md`.
- 404 는 주소로 언어를 알 수 없으므로 한국어 안내 아래 점선으로 나눈 영어 안내를 함께 둔다.

### 17.8 리터럴 예외

화면 코드는 `--sh-*` 토큰만 쓴다. 예외는 미디어·컨테이너 쿼리 경계값(767px, 719px), SVG viewBox 좌표와 SVG 안 글자 크기(viewBox 단위라 함께 줄어든다), 탭 아이콘 파일의 색(17.11), 장면 색 변수(`src/app/stage.css` 의 `--tone-*`, `--ink-*`, 무대 안에서만), 프로젝트 레이아웃 변수(`--app-stage-height`, `--app-nav-width`, `--app-reading-width`, `--app-reading-line-height`, `--app-toc-width`, `--app-touch-target`).

### 17.9 줄바꿈과 정렬

피드백 2026-12-15 (단어가 가운데서 갈라짐, 화살표가 세로로 안 맞음). ADR-0005.

- `overflow-wrap: break-word` (sh-classic 의 `anywhere` 를 덮는다). `word-break: keep-all` 은 그대로라 한국어는 어절 단위로 바뀐다.
- 하이픈, 슬래시, 역슬래시, 괄호, 세로선, 글자 사이 쌍점(`시:분:초`, ADR-0005 추가 결정)이 든 조각은 32단위(한글 2, 그 밖 1) 이하면 한 덩어리(`span.nobr`, `src/lib/keep-words.tsx`). 글자를 그리는 새 부품은 `keepText`/`keepWords` 를 거친다. 재생기 입력 줄의 코드처럼 공백 없이 32단위를 넘는 조각은 `keepCode` 로 점(.) 뒤에만 줄바꿈 자리(`<wbr>`)를 둔다(좁은 화면에서 잘리지 않고, 식별자 가운데서 갈라지지 않는다).
- 영문, 숫자, 닫는 괄호, 인라인 코드 뒤에 띄어 쓴 조사(`src/lib/particles.ts` 목록)는 앞 공백을 줄바꿈 없는 공백(U+00A0)으로 바꿔 앞 낱말과 함께 넘어간다(`keepText`, 요소 바로 뒤 글자는 `keepWords`). 앞 조각이 20단위보다 길면 조사도 한 덩어리로 묶어, 줄이 모자라도 조사 가운데서 갈라지지 않는다. 제목, 목차, 갈피, 표 칸, 재생기 제목과 시나리오 단추도 같은 함수를 거친다.
- 제목, 요약, 단계 설명, 표 머리는 `text-wrap: balance`, 문단, 목록, 표 칸, 퀴즈 글은 `text-wrap: pretty`.
- 표에서 모든 몸통 줄이 `A -> B` 인 열은 출발 | -> | 도착 세 칸(사이 선 없음, 화살표 `text-muted` mono, 세 칸은 글자 폭만큼). 화살표가 세로 한 줄에 선다.
- 표의 짧은 칸은 줄을 바꾸지 않는다(피드백 2026-12-17: "NAT 와 사설 / 주소"). 10em 까지는 어느 칸이든(`cell-short`), 첫 열의 이름은 18em 까지(`cell-name`), 창 폭 1280px 부터. 레슨 목록 표의 주제와 단원 칸은 1024px 부터. 좁은 창에서는 두 줄의 길이를 맞춘다(`text-wrap: balance`). 검사 CASE-360.
- 검사: e2e 가 모든 페이지를 1440, 1024, 820, 휴대폰에서 열어 담는 칸보다 짧은데 두 줄에 걸친 조각을 찾는다. 하나라도 있으면 실패. 조사 앞에 보통 공백이 남은 곳도 찾는다(CASE-028).

### 17.10 터치 화면 크기

9절 `touch` 테마 대신(설치한 토큰에 없다) 프로젝트 규칙으로. ADR-0009.

- `@media (pointer: coarse)` 에서만: `--app-touch-target`(44px, WCAG 2.5.5, Apple HIG)으로 크기 토큰(`--sh-size-control-*`, `tool-button`, `menubar`, `menu-item`, `tab`, `tree-row`)을 덮는다. 툴바 높이 44 + 위아래 4. 글자 크기는 그대로.
- 트리: 들여쓰기 32px, [+]/[-] 그림은 9px 그대로이고 누르기 칸은 들여쓰기 한 칸(32 x 44). 이름 글자와 겹치지 않는다. 트리 이름과 메뉴 칸은 폭도 44 이상.
- 재생기 조작 줄은 두 줄: 윗줄에 단추 넷(사이 8px)과 속도 선택, 아랫줄에 진행 막대(남는 폭 전부, 손잡이 20 x 32), 주소 복사, 전체 화면 단추. 360 폭에서도 두 줄(ADR-0011).
- 갈피와 홈 표의 링크는 높이 44(홀로 선 누르기 칸). 레슨 본문 문장 속 링크는 WCAG 2.5.8 예외라 그대로.
- 좁은 화면 목차 서랍 폭은 화면의 85%, 최대 384px(분할 막대 폭을 따르지 않는다).

### 17.11 탭 아이콘

- 원본은 `src/app/icon.svg` 하나(16 x 16 격자, 모서리 직각). 쌓인 기록 세 층 가운데 지금 층에 재생 표시를 둔다: 바탕 `stage-image`, 지나온 층 `stage-document`, 지금 층 `accent`, 표시 `on-accent`, 아직 안 간 층 `stage-viewer`. 파일 안에서는 CSS 변수를 쓸 수 없어 토큰 값을 그대로 적는다(17.8 의 예외).
- 16, 32, 48 을 담은 `favicon.ico` 와 180 크기 `apple-icon.png` 는 `node scripts/make-icons.mjs` 가 원본에서 만든다. 손으로 고치지 않는다.
