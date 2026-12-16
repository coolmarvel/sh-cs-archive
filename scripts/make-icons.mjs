// src/app/icon.svg 하나에서 favicon.ico(16, 32, 48)와 apple-icon.png(180)를 만든다.
// 아이콘을 고친 뒤 한 번 돌리고 결과 파일을 함께 커밋한다: node scripts/make-icons.mjs
// 그리기는 이미 있는 Playwright Chromium 이 하므로 이미지 라이브러리를 더하지 않는다.
// 화면 캡처는 불투명한 그림을 RGB PNG 로 저장하는데 Next 의 ICO 읽기는 RGBA 만 받는다.
// 그래서 canvas 에서 픽셀을 읽어 RGBA PNG 를 직접 쓴다.
import { readFile, writeFile } from "node:fs/promises";
import { crc32, deflateSync } from "node:zlib";
import { chromium } from "@playwright/test";

const app = new URL("../src/app/", import.meta.url);
const svg = await readFile(new URL("icon.svg", app), "utf8");

const browser = await chromium.launch();
const page = await browser.newPage();

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const size = Buffer.alloc(4);
  size.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([size, body, crc]);
}

async function png(size) {
  const pixels = await page.evaluate(
    async ({ svg, size }) => {
      const image = new Image(size, size);
      image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
      await image.decode();
      const canvas = new OffscreenCanvas(size, size);
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0, size, size);
      return Array.from(context.getImageData(0, 0, size, size).data);
    },
    { svg, size },
  );
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6], 8); // 채널당 8비트, 색 종류 6(RGBA)
  const stride = size * 4;
  // 줄마다 맨 앞에 필터 번호 0(없음) 한 바이트
  const rows = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    rows.set(pixels.slice(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ICO: 6바이트 머리 + 그림마다 16바이트 항목 + PNG 본문 (PNG 를 그대로 담을 수 있다)
function ico(images) {
  const head = Buffer.alloc(6 + images.length * 16);
  head.writeUInt16LE(1, 2); // 종류: 아이콘
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + i * 16;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4); // 색 평면
    head.writeUInt16LE(32, at + 6); // 픽셀당 비트
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((image) => image.data)]);
}

const images = [];
for (const size of [16, 32, 48]) images.push({ size, data: await png(size) });
await writeFile(new URL("favicon.ico", app), ico(images));
await writeFile(new URL("apple-icon.png", app), await png(180));
await browser.close();
