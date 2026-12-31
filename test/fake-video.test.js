import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DEMO_NOTICE, listDemoVideos, pickDemoVideo } from "../plugins/fake.js";

test("fake video demo has local videos and an explicit non-call notice", () => {
  const videos = listDemoVideos();
  assert.ok(videos.length > 0);
  assert.ok(videos.every((file) => fs.existsSync(file)));
  assert.match(DEMO_NOTICE, /real WhatsApp video call নয়/);
});

test("fake video picker avoids immediate repeats when multiple videos exist", () => {
  const videos = listDemoVideos();
  const picks = Array.from({ length: 12 }, () => pickDemoVideo());
  assert.ok(picks.every((file) => videos.includes(file)));
  if (videos.length > 1) {
    for (let i = 1; i < picks.length; i++) assert.notEqual(picks[i], picks[i - 1]);
  }
});
