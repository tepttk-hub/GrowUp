export interface SignatureIdentity {
  name: string;
  surname: string;
}

export const SIGNATURE_IDENTITIES: readonly SignatureIdentity[] = [
  { name: "Miguel", surname: "Vilela" },
  { name: "Peterson", surname: "Oliveira" },
  { name: "Rafael", surname: "Cardoso" },
] as const;

const STORAGE_KEY = "growalife_signature_name_progress";

interface SignatureNameProgress {
  counts: Record<string, number>;
  unlockedNames: string[];
}

export interface SignatureNameResult {
  count: number;
  unlockedNow: boolean;
  achievementId: "signature_name_threepeat";
}

export function selectSignatureIdentity(
  random: () => number = Math.random,
): SignatureIdentity {
  return SIGNATURE_IDENTITIES[
    Math.min(
      SIGNATURE_IDENTITIES.length - 1,
      Math.floor(random() * SIGNATURE_IDENTITIES.length),
    )
  ]!;
}

export function isSignatureIdentity(fullName: string): boolean {
  const normalizedName = fullName.trim();
  return SIGNATURE_IDENTITIES.some(
    ({ name, surname }) => `${name} ${surname}` === normalizedName,
  );
}

function emptyProgress(): SignatureNameProgress {
  return { counts: {}, unlockedNames: [] };
}

export function recordSignatureName(
  fullName: string,
  storage: Pick<Storage, "getItem" | "setItem"> | undefined =
    typeof localStorage === "undefined" ? undefined : localStorage,
): SignatureNameResult {
  const normalizedName = fullName.trim();
  if (!isSignatureIdentity(normalizedName)) {
    return { count: 0, unlockedNow: false, achievementId: "signature_name_threepeat" };
  }
  let progress = emptyProgress();
  if (storage) {
    try {
      progress = JSON.parse(storage.getItem(STORAGE_KEY) ?? "null") ?? emptyProgress();
    } catch {
      progress = emptyProgress();
    }
  }
  const count = (progress.counts[normalizedName] ?? 0) + 1;
  const alreadyUnlocked = progress.unlockedNames.includes(normalizedName);
  const unlockedNow = count >= 3 && !alreadyUnlocked;
  const next: SignatureNameProgress = {
    counts: { ...progress.counts, [normalizedName]: count },
    unlockedNames: unlockedNow
      ? [...progress.unlockedNames, normalizedName]
      : progress.unlockedNames,
  };
  storage?.setItem(STORAGE_KEY, JSON.stringify(next));
  return { count, unlockedNow, achievementId: "signature_name_threepeat" };
}
