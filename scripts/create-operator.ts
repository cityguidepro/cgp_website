/** Run locally as a database maintainer, never through the public API. */
import { getPayload } from "payload";
import config from "../src/payload.config";
import { readFileSync } from "node:fs";

const email = process.argv[2]?.trim();
if (
  !email ||
  !process.env.DATABASE_URI ||
  !process.env.PAYLOAD_SECRET ||
  process.stdin.isTTY
) {
  throw Error(
    "Provide the operator email and pipe a password from a password manager through stdin.",
  );
}
const password = readFileSync(0, "utf8").replace(/\r?\n$/, "");
if (password.length < 16) throw Error("Use at least 16 characters.");
const cms = await getPayload({ config });
try {
  const user = await cms.create({
    collection: "users",
    overrideAccess: true,
    data: { email, password, role: "cgp-operator" },
  });
  console.log("Community operator ID", user.id);
} finally {
  await cms.destroy();
}
