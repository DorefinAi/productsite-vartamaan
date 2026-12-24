// The site is plain files. The host publishes out/, so the build is a clean copy of site/.
import { cpSync, rmSync } from "node:fs";

rmSync("out", { recursive: true, force: true });
cpSync("site", "out", { recursive: true });
