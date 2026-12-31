import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { makeQrBuffer } from "../plugins/qr.js";
import { validatePublicImageUrl } from "../plugins/imageurl.js";
import { pickMenuImage } from "../plugins/menu.js";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const menuDir = path.join(root, "plugins", "bin", "menu");

test("QR helper creates a PNG buffer", async () => {
  const buffer = await makeQrBuffer("https://example.com/image.jpg");
  assert.ok(Buffer.isBuffer(buffer));
  assert.equal(buffer.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
});

test("image URL validation accepts only http and https", () => {
  assert.equal(validatePublicImageUrl("https://example.com/a.jpg"), "https://example.com/a.jpg");
  assert.throws(() => validatePublicImageUrl("javascript:alert(1)"), /http\/https/);
  assert.throws(() => validatePublicImageUrl("not-a-url"), /valid http\/https/);
});

test("all four user menu images are present and selectable", () => {
  for (const file of ["user-01.jpg", "user-02.png", "user-03.png", "user-04.png"]) {
    assert.ok(fs.statSync(path.join(menuDir, file)).size > 0, file);
  }
  const picks = new Set(Array.from({ length: 20 }, () => pickMenuImage()));
  assert.ok(picks.size >= 2, "random selection should use more than one image");
});
