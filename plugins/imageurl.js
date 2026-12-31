import axios from "axios";
import { Module } from "../lib/plugins.js";
import { makeQrBuffer } from "./qr.js";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export function validatePublicImageUrl(value) {
  const raw = String(value || "").trim();
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error("একটি valid http/https image URL দিন।");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("শুধু public http/https URL ব্যবহার করুন।");
  }
  return parsed.toString();
}

export async function fetchPublicImage(url) {
  const response = await axios.get(url, {
    responseType: "arraybuffer",
    timeout: 15000,
    maxContentLength: MAX_IMAGE_BYTES,
    maxBodyLength: MAX_IMAGE_BYTES,
    validateStatus: (status) => status >= 200 && status < 300,
  });
  const type = String(response.headers["content-type"] || "").split(";")[0].toLowerCase();
  if (!type.startsWith("image/")) throw new Error("URL-টি image file দিচ্ছে না।");
  const buffer = Buffer.from(response.data);
  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) throw new Error("Image size 8 MB-এর মধ্যে হতে হবে।");
  return { buffer, type };
}

Module({
  command: "imageurl",
  aliases: ["imgurl", "showurl"],
  package: "media",
  description: "Show a public image URL and create a QR for it",
  usage: ".imageurl <public-image-url>",
})(async (message, match = "") => {
  try {
    const url = validatePublicImageUrl(match);
    const { buffer, type } = await fetchPublicImage(url);
    await message.conn.sendMessage(
      message.from,
      { image: buffer, caption: `🖼️ Image URL\n${url}` },
      { quoted: message.gift || message.key }
    );
    const qr = await makeQrBuffer(url);
    await message.conn.sendMessage(
      message.from,
      {
        image: qr,
        caption: "📱 এই QR scan করলে encoded public URL browser-এ খুলবে। WhatsApp-এ নিজে থেকে নতুন image message পাঠাবে না।",
      },
      { quoted: message.gift || message.key }
    );
  } catch (error) {
    await message.send(`❌ ${error?.message || "Image URL process করা যায়নি।"}`);
  }
});
