import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
for (const name of [
  "components/PostComposer.tsx",
  "utils/content-taxonomy.ts",
]) {
  const from = new URL("../../cgp_website-main/" + name, import.meta.url);
  const to = new URL("../src/shared/" + name, import.meta.url);
  if (!existsSync(from) && existsSync(to) && !process.argv.includes("--check"))
    continue;
  const contents =
    "// Generated from cgp_website-main/" +
    name +
    ". Run npm run sync-editor.\n" +
    readFileSync(from, "utf8");
  if (process.argv.includes("--check")) {
    if (readFileSync(to, "utf8") !== contents)
      throw Error("Editor out of sync: " + name);
  } else {
    mkdirSync(new URL(".", to), { recursive: true });
    writeFileSync(to, contents);
  }
}
