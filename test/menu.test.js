import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { buildMenuButtons, buildMenuText, pickMenuImage } from "../plugins/menu.js";
import config from "../config.js";

test("menu uses the attached dynamic layout and requested branding", () => {
  const text = buildMenuText({ pushName: "Tester" }, ".");
  assert.match(text, /𝐏ᴀʙɪᴛʀᴀ-𝐁ᴏᴛ/);
  assert.match(text, /ᴍᴏᴅᴇ/);
  assert.match(text, /ᴄᴏᴍᴍᴀɴᴅs/);
  assert.match(text, /ᴡʜᴀᴛsᴀᴘᴘ ᴍᴜʟᴛɪ-ᴅᴇᴠɪᴄᴇ/);
  assert.match(text, new RegExp(config.brandLine.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.equal(config.brandLine, "*⎯꯭̽ꪹ𝐏𝐚𝐛𝐢𝐭𝐫𝐚 𝐏𝐚𝐮𝐥⎯꯭̽💜*");
});

test("menu chooses an existing local image and exposes five buttons", () => {
  const selected = new Set();
  for (let i = 0; i < 8; i++) selected.add(pickMenuImage());
  assert.ok([...selected].every((file) => fs.existsSync(file)));

  const buttons = buildMenuButtons(".", "919641092392");
  assert.equal(buttons.length, 5);
  const params = buttons.map((button) => JSON.parse(button.buttonParamsJson));
  assert.equal(params[0].id, ".owner");
  assert.equal(params[1].id, ".list");
  assert.equal(params[2].id, ".pair");
  assert.equal(params[3].id, ".ping");
  assert.match(params[0].display_text, /𝐏ᴀʙɪᴛʀᴀ/);
  assert.equal(buttons[4].name, "cta_url");
});
