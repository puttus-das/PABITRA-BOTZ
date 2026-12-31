import fs from "fs";
import { Module } from "../lib/plugins.js";
import { pickMenuImage } from "./menu.js";

Module({
  command: "randomimage",
  aliases: ["randimg", "randompic"],
  package: "media",
  description: "Send a random bot image",
  usage: ".randomimage",
})(async (message) => {
  const imagePath = pickMenuImage();
  if (!fs.existsSync(imagePath)) return message.send("❌ কোনো local image পাওয়া যায়নি।");
  await message.conn.sendMessage(
    message.from,
    { image: fs.readFileSync(imagePath), caption: "🎨 Random PABITRA image" },
    { quoted: message.gift || message.key }
  );
});
