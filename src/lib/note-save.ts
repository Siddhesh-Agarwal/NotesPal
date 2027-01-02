type SaveNote = {
  content: string;
  tapeColor: string;
  encryptedKey: string | null;
};

type SaveData = {
  content: string;
  tapeColor: string;
  encryptedKey: string | null;
};

export type NoteSaveDecision =
  | { kind: "skip" }
  | {
      kind: "save";
      hasContentChanged: boolean;
      hasColorChanged: boolean;
      shouldEncrypt: boolean;
    };

export function getNoteSaveDecision({
  note,
  data,
  hasMasterKey,
  decryptedContent,
}: {
  note: SaveNote;
  data: SaveData;
  hasMasterKey: boolean;
  decryptedContent: string | null;
}): NoteSaveDecision {
  if (note.encryptedKey && !hasMasterKey) {
    return { kind: "skip" };
  }

  if (data.encryptedKey && hasMasterKey && decryptedContent === null) {
    return { kind: "skip" };
  }

  const hasContentChanged =
    data.encryptedKey && hasMasterKey
      ? note.content !== decryptedContent
      : note.content !== data.content;
  const hasColorChanged = note.tapeColor !== data.tapeColor;
  const isNowEncrypted = !!note.encryptedKey;
  const wasEncrypted = !!data.encryptedKey;

  if (
    !hasContentChanged &&
    !hasColorChanged &&
    isNowEncrypted === wasEncrypted
  ) {
    return { kind: "skip" };
  }

  return {
    kind: "save",
    hasContentChanged,
    hasColorChanged,
    shouldEncrypt: hasMasterKey && isNowEncrypted,
  };
}
