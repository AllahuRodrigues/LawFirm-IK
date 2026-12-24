const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** IK-261224-K7PM. No 0, O, 1 or I, so that it can be read out on the phone. */
export function createReference(now = new Date()): string {
  const date = now.toISOString().slice(2, 10).replaceAll('-', '');
  const tail = Array.from(crypto.getRandomValues(new Uint8Array(4)), (byte) => letters[byte % letters.length]).join('');
  return `IK-${date}-${tail}`;
}

export const referencePattern = /IK-\d{6}-[A-HJ-NP-Z2-9]{4}/;
