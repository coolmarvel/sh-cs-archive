"""장면 글꼴을 만든다 (ADR-0022). 한 번 만들어 커밋해 두고, 레슨을 더해도 다시 돌리지 않는다.

받아 둘 것 (둘 다 SIL Open Font License 1.1):
  Pretendard-Regular.otf    https://github.com/orioncactus/pretendard/releases/tag/v1.3.9
  JetBrainsMono-Regular.ttf https://github.com/JetBrains/JetBrainsMono
쓰는 법: python scripts/make-stage-fonts.py <글꼴을 받은 폴더>   (fonttools 와 brotli 가 필요하다)

한글은 KS X 1001 의 2,350자를 이 저장소의 글에 자주 나오는 차례로 나눠 여러 파일에 담는다. 브라우저는 쪽에 나온
글자가 든 파일만 받는다(unicode-range). 고친 글꼴에는 원래 이름을 쓸 수 없어(예약 이름) 이름을 바꾼다.
"""
import re
import sys
from collections import Counter
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "app" / "fonts"
FIRST, REST = 256, 256
LATIN = [*range(0x20, 0x7F), *map(ord, "\u00a0·×÷°€ê…₩‘’“”"), *range(0x3131, 0x3164)]


def hangul_by_use():
    common = [bytes([a, b]).decode("euc_kr") for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF)]
    seen = Counter()
    for pattern in ("src/content/**/*.ko.mdx", "src/animations/**/frames.ts", "src/animations/**/scene.tsx"):
        for file in ROOT.glob(pattern):
            seen.update(c for c in file.read_text(encoding="utf-8") if "가" <= c <= "힣")
    extra = sorted(c for c in seen if c not in set(common))
    print("KS X 1001 밖인데 쓰는 글자:", "".join(extra) or "없음")
    return [ord(c) for c in sorted(common + extra, key=lambda c: (-seen[c], c))]


def ranges(codes):
    codes, out = sorted(codes), []
    for c in codes:
        if out and c == out[-1][1] + 1:
            out[-1][1] = c
        else:
            out.append([c, c])
    return ", ".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in out)


def cut(source, codes, family, name, features):
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = features
    options.name_IDs = [0, 1, 2, 3, 4, 6, 13, 14]
    options.notdef_outline = True
    options.desubroutinize = True
    options.hinting = False
    font = TTFont(source)
    tool = subset.Subsetter(options)
    tool.populate(unicodes=codes)
    tool.subset(font)
    for record in list(font["name"].names):
        text = {1: family, 3: f"{family} 1", 4: family, 6: family.replace(" ", "")}.get(record.nameID)
        if text:
            font["name"].setName(text, record.nameID, record.platformID, record.platEncID, record.langID)
    if "CFF " in font:
        cff = font["CFF "].cff
        cff.fontNames = [family.replace(" ", "")]
        top = cff.topDictIndex[0]
        for key in ("FullName", "FamilyName"):
            if hasattr(top, key):
                setattr(top, key, family)
    font.flavor = "woff2"
    font.save(OUT / name)
    return f"""@font-face {{
  font-family: "{family}";
  src: url("./fonts/{name}") format("woff2");
  font-display: block;
  unicode-range: {ranges(codes)};
}}
"""


def main():
    source = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.woff2"):
        old.unlink()
    hangul = hangul_by_use()
    parts = [LATIN + hangul[:FIRST]] + [hangul[i : i + REST] for i in range(FIRST, len(hangul), REST)]
    css = [
        "/* scripts/make-stage-fonts.py 가 만든 파일. 직접 고치지 않는다 (ADR-0022, 라이선스는 public/licenses/) */\n",
        cut(source / "JetBrainsMono-Regular.ttf", LATIN[:102], "SH Stage Mono", "stage-mono.woff2", []),
    ]
    for i, codes in enumerate(parts):
        css.append(cut(source / "Pretendard-Regular.otf", codes, "SH Stage Sans", f"stage-sans-{i}.woff2", ["kern", "tnum"]))
    # Prettier 는 긴 줄을 꺾는다. 만든 뒤 npm run format 으로 맞춘다
    (ROOT / "src" / "app" / "stage-fonts.css").write_text(re.sub(r"\n{3,}", "\n\n", "\n".join(css)), encoding="utf-8", newline="\n")
    for file in sorted(OUT.glob("*.woff2")):
        print(f"{file.name:24} {file.stat().st_size / 1024:6.1f} KB")


main()
