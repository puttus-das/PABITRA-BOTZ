import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Module } from "../lib/plugins.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN_DIR = path.join(__dirname, "bin");
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const DEMO_NOTICE = "🎬 Fake video demo — এটি real WhatsApp video call নয়।";
let lastDemoVideo = "";

export function listDemoVideos() {
  const videos = [];
  const walk = (dir) => {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(mp4|webm|mov|mkv)$/i.test(entry.name)) videos.push(full);
    }
  };
  walk(BIN_DIR);
  return videos.sort();
}

export function pickDemoVideo() {
  const videos = listDemoVideos();
  if (!videos.length) return null;
  const pool = videos.length > 1 ? videos.filter((file) => file !== lastDemoVideo) : videos;
  lastDemoVideo = pool[Math.floor(Math.random() * pool.length)];
  return lastDemoVideo;
}

async function getVideoBuffer(message) {
  const quoted = message?.quoted;
  if (quoted && /video/i.test(String(quoted.type || "")) && typeof quoted.download === "function") {
    const buffer = await quoted.download();
    if (buffer?.length && buffer.length <= MAX_VIDEO_BYTES) return { buffer, source: "replied video" };
    throw new Error("Reply করা video-টি 50 MB-এর মধ্যে হতে হবে।");
  }
  const file = pickDemoVideo();
  if (!file) throw new Error("কোনো local demo video পাওয়া যায়নি।");
  const size = fs.statSync(file).size;
  if (size > MAX_VIDEO_BYTES) throw new Error("Local demo video-টি 50 MB-এর বেশি।");
  return { buffer: fs.readFileSync(file), source: path.relative(BIN_DIR, file) };
}

Module({
  command: "fake",
  aliases: ["fakevideo", "demovideo"],
  package: "media",
  description: "Send a clearly labelled fake-video demo (not a real call)",
  usage: ".fake or reply to a video with .fake",
})(async (message) => {
  try {
    const { buffer, source } = await getVideoBuffer(message);
    await message.conn.sendMessage(
      message.from,
      {
        video: buffer,
        mimetype: "video/mp4",
        caption: `${DEMO_NOTICE}\n📁 ${source}`,
      },
      { quoted: message.gift || message.key }
    );
  } catch (error) {
    await message.send(`❌ ${error?.message || "Demo video পাঠানো যায়নি।"}`);
  }
});
