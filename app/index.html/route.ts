import { readFileSync } from "node:fs";
import path from "node:path";

// The home page used to be an iframe, which search engines read as an empty page. This route writes the
// real page to out/index.html during `next build`, whatever build command the host runs.
export const dynamic = "force-static";

export function GET() {
  const html = readFileSync(path.join(process.cwd(), "public", "vartmaan", "index.html"), "utf8").replace(
    /(href|src)="assets\//g,
    '$1="/vartmaan/assets/',
  );
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
