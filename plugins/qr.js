import QRCode from "qrcode";
import { Module } from "../lib/plugins.js";

export function normalizeQrInput(value) {
  const text = String(value || "").trim();
  if (!text) throw new Error("প্রথমে QR-এ রাখার text বা URL লিখুন।");
  if (text.length > 2048) throw new Error("QR text সর্বোচ্চ 2048 characters হতে পারে।");
  return text;
}

export async function makeQrBuffer(value) {
  const text = normalizeQrInput(value);
  return QRCode.toBuffer(text, {
    type: "png",
    width: 900,
    margin: 3,
    errorCorrectionLevel: "M",
    color: { dark: "#111111", light: "#ffffff" },
  });
}

Module({
  command: "qr",
  aliases: ["qrcode"],
  package: "tools",
  description: "Create a scannable QR image from text or a public URL",
  usage: ".qr <text-or-url>",
})(async (message, match = "") => {
  try {
    const text = normalizeQrInput(match);
    const image = await makeQrBuffer(text);
    await message.conn.sendMessage(
      message.from,
      {
        image,
        caption: `📱 QR ready\nScan করলে এই text/URL খুলবে:\n${text}`,
      },
      { quoted: message.gift || message.key }
    );
  } catch (error) {
    await message.send(`❌ ${error?.message || "QR তৈরি করা যায়নি।"}`);
  }
});
