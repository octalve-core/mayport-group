import { pbkdf2Sync, randomBytes } from "node:crypto";
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
const rl = createInterface({ input: stdin, output: stdout });
const password = await rl.question("Enter a strong administrator password: ");
rl.close();
if (password.length < 12)
  throw new Error("Password must contain at least 12 characters.");
const iterations = 310000,
  salt = randomBytes(24),
  hash = pbkdf2Sync(password, salt, iterations, 32, "sha256");
stdout.write(
  `${iterations}.${salt.toString("base64url")}.${hash.toString("base64url")}\n`,
);
