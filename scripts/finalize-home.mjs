// The home page used to be an iframe, which search engines read as an empty page.
// After `next build`, write the real page into out/index.html, with asset paths made absolute.
import { readFileSync, writeFileSync } from "node:fs";

const html = readFileSync("public/vartmaan/index.html", "utf8").replace(
  /(href|src)="assets\//g,
  '$1="/vartmaan/assets/',
);
if (!html.includes('rel="canonical"')) throw new Error("home page source lost its canonical tag");
writeFileSync("out/index.html", html);
console.log("out/index.html now holds the real home page");
