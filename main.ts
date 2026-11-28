// Deal Radar: a Black Friday and Cyber Monday 2026 deal finder.
// main.ts hands the site in. It writes the deals data into app/, copies
// app/ and screenshots/ from this repository to the output directory, and
// writes dossier.json with buildDossier from vendor/makefun-frontend.ts.
// Deterministic: no network, no clock, no randomness. The same repository
// state always writes the same bytes.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Every deal below was found and checked by the agent on 28 Nov 2026, the
// day after Black Friday, in the deals source named on each deal. Prices
// are the sale price and the usual price the source showed; the discount
// is computed from those two numbers, never typed in by hand.
const DEALS_JSON = `{
  "checked": "28 Nov 2026, 17:30 WIB",
  "event": "Black Friday and Cyber Monday 2026",
  "deals": [
    {"id":"hisense-qd5","product":"Hisense 98-inch QD5 4K Fire TV (2026)","store":"Best Buy","url":"https://www.bestbuy.com/site/6685580.p?skuId=6685580","sale":799.99,"usual":2499.99,"cat":"tv","source":"The Shortcut","signal":"new-low","note":"Best Buy doorbuster: $1,700 off the store's comparable value."},
    {"id":"lg-c6-oled","product":"LG 65-inch C6 OLED 4K TV","store":"Best Buy","url":"https://www.bestbuy.com/site/6673112.p?skuId=6673112","sale":1399.99,"usual":2699.99,"cat":"tv","source":"The Shortcut","signal":"strong","note":"48% off a 65-inch OLED, one of the steepest TV cuts of the weekend."},
    {"id":"iphone-air","product":"Apple iPhone Air 256GB (Unlocked)","store":"Best Buy","url":"https://www.bestbuy.com/product/apple-iphone-air-256gb-unlocked-space-black/JJGCQLRKC2","sale":799,"usual":1099,"cat":"phone","source":"The Shortcut","signal":"good","note":"27% off Apple's thinnest iPhone at Best Buy."},
    {"id":"sony-xm5","product":"Sony WH-1000XM5 Noise Cancelling Headphones","store":"Best Buy","url":"https://www.bestbuy.com/site/6505727.p?skuId=6505727","sale":169.99,"usual":398,"cat":"audio","source":"The Shortcut","signal":"new-low","note":"Lowest XM5 price in the Best Buy doorbuster list."},
    {"id":"switch2-bundle","product":"Nintendo Switch 2 Mario Kart World Bundle","store":"Walmart","url":"https://www.walmart.com/ip/Nintendo-Switch-2-Mario-Kart-World-Bundle/20865751029","sale":499,"usual":549.99,"cat":"gaming","source":"The Shortcut","signal":"routine","note":"Only 9% off list; the value here is the bundled game, not the discount."},
    {"id":"quest-3s","product":"Meta Quest 3S 128GB VR Headset","store":"Walmart","url":"https://www.walmart.com/ip/17134772732","sale":297,"usual":349.99,"cat":"gaming","source":"The Shortcut","signal":"modest","note":"15% off the entry VR headset."},
    {"id":"dualsense","product":"PlayStation DualSense Wireless Controller","store":"Walmart","url":"https://www.walmart.com/ip/18248000428","sale":54,"usual":74.99,"cat":"gaming","source":"The Shortcut","signal":"good","note":"28% off the standard PS5 controller."},
    {"id":"onn-tv","product":"onn 43-inch 1080p Smart TV","store":"Walmart","url":"https://www.walmart.com/ip/20232568012","sale":89,"usual":178,"cat":"tv","source":"The Shortcut","signal":"new-low","note":"Half price on a 43-inch 1080p smart TV."},
    {"id":"kitchenaid-deluxe","product":"KitchenAid Deluxe 4.5-Quart Tilt-Head Stand Mixer","store":"Walmart","url":"https://www.walmart.com/ip/5152138331","sale":279,"usual":449.99,"cat":"kitchen","source":"Inksight","signal":"strong","note":"38% off the Deluxe tilt-head mixer at Walmart."},
    {"id":"airpods-pro-3","product":"Apple AirPods Pro 3","store":"Amazon","url":"https://www.amazon.com/dp/B0FQFB8FMG","sale":149,"usual":249,"cat":"audio","source":"The Shortcut","signal":"new-low","note":"Lowest price yet, per The Shortcut."},
    {"id":"galaxy-s26-ultra","product":"Samsung Galaxy S26 Ultra 256GB","store":"Amazon","url":"https://www.amazon.com/dp/B0G4SX6C1G","sale":949.99,"usual":1399.99,"cat":"phone","source":"The Shortcut","signal":"strong","note":"32% off Samsung's flagship phone."},
    {"id":"dualsense-edge","product":"PlayStation DualSense Edge Wireless Controller","store":"Amazon","url":"https://www.amazon.com/dp/B0BSYFB99D","sale":169,"usual":199.99,"cat":"gaming","source":"The Shortcut","signal":"modest","note":"15% off the pro controller; the standard DualSense is the better cut."},
    {"id":"echo-studio","product":"Amazon Echo Studio Smart Speaker","store":"Amazon","url":"https://www.amazon.com/dp/B0DMQ1QMVV","sale":159.99,"usual":219.99,"cat":"audio","source":"The Shortcut","signal":"good","note":"27% off Amazon's biggest Echo speaker."},
    {"id":"echo-time","product":"Amazon Echo Time","store":"Amazon","url":"https://www.amazon.com/dp/B0FRPDXJYC","sale":99.99,"usual":199.99,"cat":"smart-home","source":"The Shortcut","signal":"new-low","note":"Half price on the Echo clock speaker."},
    {"id":"fire-stick-4k","product":"Amazon Fire TV Stick 4K","store":"Amazon","url":"https://www.amazon.com/dp/B0G4XRP464","sale":19.99,"usual":59.99,"cat":"smart-home","source":"The Shortcut","signal":"new-low","note":"Lowest Fire TV Stick 4K price in the roundup."},
    {"id":"dyson-v9","product":"Dyson V9 Motorbar Cordless Vacuum","store":"Amazon","url":"https://www.amazon.com/dp/B0HGNPTSMT","sale":270,"usual":599.99,"cat":"cleaning","source":"Inksight","signal":"new-low","note":"Deepest percentage cut in the kitchen roundup: 55% off."},
    {"id":"shark-ai-ultra","product":"Shark AI Ultra Robot Vacuum with Self-Empty Base","store":"Amazon","url":"https://www.amazon.com/dp/B09H8CWFNK","sale":259.99,"usual":549.99,"cat":"cleaning","source":"Inksight","signal":"new-low","note":"53% off the self-empty robot vacuum."},
    {"id":"ninja-flip","product":"Ninja Flip Toaster Oven and Air Fryer (SP151)","store":"Amazon","url":"https://www.amazon.com/dp/B0D1CXL52G","sale":140,"usual":249.99,"cat":"kitchen","source":"Inksight","signal":"strong","note":"44% off the flip toaster oven and air fryer."},
    {"id":"keurig-kduo","product":"Keurig K-Duo Hot and Iced Coffee Maker","store":"Amazon","url":"https://www.amazon.com/dp/B0D8LXRHQ8","sale":130,"usual":219.99,"cat":"kitchen","source":"Inksight","signal":"strong","note":"41% off the hot-and-iced coffee maker."},
    {"id":"alienware-16x","product":"Alienware 16X Gaming Laptop, RTX 5070, Intel Ultra 9","store":"Amazon","url":"https://www.amazon.com/dp/B0H5D3PQ1M","sale":1999.99,"usual":2928,"cat":"laptops","source":"ComicBook","signal":"strong","note":"32% off the RTX 5070 gaming laptop."},
    {"id":"powerbeats-pro-2","product":"Beats Powerbeats Pro 2 Earbuds","store":"Amazon","url":"https://www.amazon.com/dp/B0DT2344N3","sale":179.95,"usual":249.99,"cat":"audio","source":"ComicBook","signal":"good","note":"28% off the Powerbeats Pro 2 earbuds."},
    {"id":"studio-display","product":"Apple Studio Display with Tilt-Adjustable Stand","store":"Amazon","url":"https://www.amazon.com/dp/B0GR1PJYT8","sale":1399,"usual":1599,"cat":"displays","source":"ComicBook","signal":"modest","note":"13% off the Studio Display; a small cut on a premium monitor."},
    {"id":"kindle-paperwhite","product":"Amazon Kindle Paperwhite 16GB (2024)","store":"Amazon","url":"https://www.amazon.com/dp/B0CFPTK5JG","sale":129.99,"usual":199.99,"cat":"tablets","source":"ComicBook","signal":"strong","note":"35% off the Paperwhite; Target lists the same $129.99."},
    {"id":"ipad-mini","product":"Apple iPad mini A17 Pro","store":"Amazon","url":"https://www.amazon.com/dp/B0DK3XT3DX","sale":799,"usual":899,"cat":"tablets","source":"ComicBook","signal":"modest","note":"11% off the A17 Pro mini; a small cut on a new model."}
  ]
}`;

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function main(): void {
  mkdirSync(join(OUT, "app"), { recursive: true });
  mkdirSync(join(OUT, "screenshots"), { recursive: true });
  writeFileSync(
    join(OUT, "app", "data.js"),
    "export const DEALS = " + DEALS_JSON + ";\n",
    "utf8",
  );
  cpSync(join(ROOT, "app"), join(OUT, "app"), { recursive: true });
  if (existsSync(join(ROOT, "screenshots"))) {
    cpSync(join(ROOT, "screenshots"), join(OUT, "screenshots"), {
      recursive: true,
    });
  }
  const dossier = buildDossier(OUT, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
    app_path_max_bytes: 1000,
  });
  writeFileSync(join(OUT, "dossier.json"), dossier);
  const count = JSON.parse(DEALS_JSON).deals.length;
  console.log(`deal-radar: ${count} deals written to ${OUT}`);
}

main();
