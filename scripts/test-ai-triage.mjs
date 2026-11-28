/**
 * Repeatable 10-case AI Vision Triage test suite against POST /api/analyze.
 * Usage: node scripts/test-ai-triage.mjs [baseUrl]
 * Requires GEMINI_API_KEY in .env.local (or server environment) for live Gemini Vision tests.
 */

import zlib from 'node:zlib';

const BASE_URL = process.argv[2] || 'http://localhost:3000';

// Generate a valid 64x64 solid gray PNG (unreadable/featureless frame) so Vision API accepts its dimensions
function makeUnreadablePngDataUrl(width = 64, height = 64) {
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c >>> 0;
  }
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const t = Buffer.from(type, 'ascii');
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
    return Buffer.concat([len, t, data, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  const raw = Buffer.alloc(height * (1 + width * 3), 120);
  for (let y = 0; y < height; y++) raw[y * (1 + width * 3)] = 0;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString('base64')}`;
}

const TINY_BLUR_PNG = makeUnreadablePngDataUrl(64, 64);

const TEST_CASES = [
  {
    name: '1. Actual pothole',
    expectedCategory: 'pothole',
    expectAbstain: false,
    imageUrl:
      'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=640&q=75',
  },
  {
    name: '2. Waterlogged street',
    expectedCategory: 'waterlogging',
    expectAbstain: false,
    imageUrl:
      'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=640&q=75',
  },
  {
    name: '3. Garbage pile',
    expectedCategory: 'garbage',
    expectAbstain: false,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Pile_That_Garbage_-_New_Orleans_after_Hurricane_Ida.jpg/960px-Pile_That_Garbage_-_New_Orleans_after_Hurricane_Ida.jpg',
  },
  {
    name: '4. Open manhole',
    expectedCategory: 'open_manhole',
    expectAbstain: false,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Open_manhole.jpg/960px-Open_manhole.jpg',
  },
  {
    name: '5. Broken streetlight',
    expectedCategory: 'streetlight',
    expectAbstain: false,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/New_Orleans_after_Hurricane_Ida_-_Fallen_Lamp.jpg/960px-New_Orleans_after_Hurricane_Ida_-_Fallen_Lamp.jpg',
  },
  {
    name: '6. Dumper truck (non-hazard)',
    expectedCategory: 'none',
    expectAbstain: true,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/MAN_dump_truck_-_Kubota_U48-4.jpg/960px-MAN_dump_truck_-_Kubota_U48-4.jpg',
  },
  {
    name: '7. Normal road (non-hazard)',
    expectedCategory: 'none',
    expectAbstain: true,
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Amboy_%28California%2C_USA%29%2C_Hist._Route_66_--_2012_--_1.jpg/960px-Amboy_%28California%2C_USA%29%2C_Hist._Route_66_--_2012_--_1.jpg',
  },
  {
    name: '8. Regular dustbin (non-hazard)',
    expectedCategory: 'none',
    expectAbstain: true,
    imageUrl:
      'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=640&q=75',
  },
  {
    name: '9. Blurry / unreadable image',
    expectedCategory: 'none',
    expectAbstain: true,
    dataUrl: TINY_BLUR_PNG,
  },
  {
    name: '10. Completely unrelated photograph (coffee cup)',
    expectedCategory: 'none',
    expectAbstain: true,
    imageUrl:
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=640&q=75',
  },
];

async function toDataUrl(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'CivicSnap/1.0 (civic-test)' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  const ct = res.headers.get('content-type') || 'image/jpeg';
  const buf = Buffer.from(await res.arrayBuffer());
  return `data:${ct.split(';')[0]};base64,${buf.toString('base64')}`;
}

async function main() {
  console.log(`Testing ${TEST_CASES.length} cases against ${BASE_URL}/api/analyze\n`);
  for (const tc of TEST_CASES) {
    try {
      const imageDataUrl = tc.dataUrl || (await toDataUrl(tc.imageUrl));
      const res = await fetch(`${BASE_URL}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDataUrl }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        console.log(
          `[ERROR] ${tc.name} | HTTP ${res.status} | ${json.errorCode}: ${json.message}`
        );
        continue;
      }
      const abstained = !json.is_civic_issue || json.confidence < 55;
      const correct = tc.expectAbstain
        ? abstained
        : !abstained && json.category === tc.expectedCategory;
      console.log(
        `[${correct ? 'PASS' : 'FAIL'}] ${tc.name} | expected=${tc.expectedCategory} (abstain=${tc.expectAbstain}) | actual=${json.category} (is_civic=${json.is_civic_issue}, conf=${json.confidence}%, abstained=${abstained}) | detected="${json.detected_object}"`
      );
    } catch (err) {
      console.log(`[SKIP] ${tc.name} | ${err.message}`);
    }
    await new Promise((r) => setTimeout(r, 4000));
  }
}

main();
