import { decryptNote, deriveMasterKey } from "./encrypt";

export async function unlockEncryptedNote({
  content,
  encryptedKey,
  iv,
  password,
  salt,
}: {
  content: string;
  encryptedKey: string | null;
  iv: string | null;
  password: string;
  salt: string;
}): Promise<{ key: CryptoKey; content: string }> {
  if (encryptedKey === null || iv === null) {
    throw new Error("Cannot decrypt a note that is not encrypted");
  }

  const saltBuffer = new Uint8Array(
    atob(salt)
      .split("")
      .map((c) => c.charCodeAt(0)),
  );
  const key = await deriveMasterKey({ password, salt: saltBuffer });
  const decryptedContent = await decryptNote(content, encryptedKey, iv, key);

  return { key, content: decryptedContent };
}
