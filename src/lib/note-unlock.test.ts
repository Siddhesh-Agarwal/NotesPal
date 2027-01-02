import { describe, expect, it } from "vitest";
import { createEncryptedNote, deriveMasterKey, generateSalt } from "./encrypt";
import { unlockEncryptedNote } from "./note-unlock";

async function makeEncryptedNote(password: string) {
  const saltBytes = new Uint8Array(generateSalt());
  const salt = btoa(String.fromCharCode(...saltBytes));
  const key = await deriveMasterKey({ password, salt: saltBytes });
  const encrypted = await createEncryptedNote({
    content: "<p>Secret</p>",
    masterKey: key,
  });
  return {
    salt,
    note: {
      content: encrypted.encryptedContent,
      encryptedKey: encrypted.encryptedKey,
      iv: encrypted.iv,
    },
  };
}

describe("unlockEncryptedNote", () => {
  it("returns the key and plaintext for the correct password", async () => {
    const { salt, note } = await makeEncryptedNote("correct-password");

    const result = await unlockEncryptedNote({
      ...note,
      password: "correct-password",
      salt,
    });

    expect(result.content).toBe("<p>Secret</p>");
    expect(result.key).toBeDefined();
  });

  it("rejects when the password is wrong", async () => {
    const { salt, note } = await makeEncryptedNote("correct-password");

    await expect(
      unlockEncryptedNote({
        ...note,
        password: "wrong-password",
        salt,
      }),
    ).rejects.toThrow();
  });
});
