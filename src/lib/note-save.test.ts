import { describe, expect, it } from "vitest";
import { getNoteSaveDecision } from "./note-save";

const base = {
  note: {
    content: "<p>Hello</p>",
    tapeColor: "#fbbf24",
    encryptedKey: null as string | null,
  },
  data: {
    content: "<p>Hello</p>",
    tapeColor: "#fbbf24",
    encryptedKey: null as string | null,
  },
  hasMasterKey: false,
  decryptedContent: null as string | null,
};

describe("getNoteSaveDecision", () => {
  it("skips when plaintext note is unchanged", () => {
    expect(getNoteSaveDecision(base)).toEqual({ kind: "skip" });
  });

  it("saves plaintext content changes without encrypting", () => {
    expect(
      getNoteSaveDecision({
        ...base,
        note: { ...base.note, content: "<p>Edited</p>" },
      }),
    ).toEqual({
      kind: "save",
      hasContentChanged: true,
      hasColorChanged: false,
      shouldEncrypt: false,
    });
  });

  it("skips locked encrypted notes without a master key", () => {
    expect(
      getNoteSaveDecision({
        ...base,
        data: { ...base.data, encryptedKey: "cipher-key" },
        note: { ...base.note, encryptedKey: "cipher-key" },
      }),
    ).toEqual({ kind: "skip" });
  });

  it("skips encrypted notes until they are decrypted", () => {
    expect(
      getNoteSaveDecision({
        ...base,
        data: { ...base.data, encryptedKey: "cipher-key" },
        note: { ...base.note, encryptedKey: "cipher-key" },
        hasMasterKey: true,
      }),
    ).toEqual({ kind: "skip" });
  });

  it("skips a decrypted encrypted note with no local edits", () => {
    expect(
      getNoteSaveDecision({
        ...base,
        data: {
          ...base.data,
          content: "ciphertext",
          encryptedKey: "cipher-key",
        },
        note: { ...base.note, encryptedKey: "cipher-key" },
        hasMasterKey: true,
        decryptedContent: "<p>Hello</p>",
      }),
    ).toEqual({ kind: "skip" });
  });

  it("saves and encrypts edits to a decrypted encrypted note", () => {
    expect(
      getNoteSaveDecision({
        ...base,
        data: {
          ...base.data,
          content: "ciphertext",
          encryptedKey: "cipher-key",
        },
        note: {
          ...base.note,
          content: "<p>Edited</p>",
          encryptedKey: "cipher-key",
        },
        hasMasterKey: true,
        decryptedContent: "<p>Hello</p>",
      }),
    ).toEqual({
      kind: "save",
      hasContentChanged: true,
      hasColorChanged: false,
      shouldEncrypt: true,
    });
  });

  it("re-encrypts on color-only changes while encrypted", () => {
    expect(
      getNoteSaveDecision({
        ...base,
        data: {
          ...base.data,
          content: "ciphertext",
          encryptedKey: "cipher-key",
        },
        note: {
          ...base.note,
          tapeColor: "#f472b6",
          encryptedKey: "cipher-key",
        },
        hasMasterKey: true,
        decryptedContent: "<p>Hello</p>",
      }),
    ).toEqual({
      kind: "save",
      hasContentChanged: false,
      hasColorChanged: true,
      shouldEncrypt: true,
    });
  });

  it("disables encryption without re-encrypting", () => {
    expect(
      getNoteSaveDecision({
        ...base,
        data: {
          ...base.data,
          content: "ciphertext",
          encryptedKey: "cipher-key",
        },
        note: { ...base.note, encryptedKey: null },
        hasMasterKey: true,
        decryptedContent: "<p>Hello</p>",
      }),
    ).toEqual({
      kind: "save",
      hasContentChanged: false,
      hasColorChanged: false,
      shouldEncrypt: false,
    });
  });

  it("enables encryption for a pending plaintext note", () => {
    expect(
      getNoteSaveDecision({
        ...base,
        note: { ...base.note, encryptedKey: "pending" },
        hasMasterKey: true,
      }),
    ).toEqual({
      kind: "save",
      hasContentChanged: false,
      hasColorChanged: false,
      shouldEncrypt: true,
    });
  });
});
