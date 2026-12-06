function decode(value: string) {
  return Buffer.from(value, "base64url");
}
export async function verifyPassword(password: string, stored: string) {
  try {
    const [iterationsText, saltText, hashText] = stored.split(".");
    const iterations = Number(iterationsText);
    if (!iterations || iterations < 210000) return false;
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const bits = await crypto.subtle.deriveBits(
        { name: "PBKDF2", hash: "SHA-256", salt: decode(saltText), iterations },
        key,
        256,
      ),
      actual = new Uint8Array(bits),
      expected = new Uint8Array(decode(hashText));
    if (actual.length !== expected.length) return false;
    let difference = 0;
    for (let i = 0; i < actual.length; i++)
      difference |= actual[i] ^ expected[i];
    return difference === 0;
  } catch {
    return false;
  }
}
