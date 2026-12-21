import { z } from 'zod';

/** Search params arrive JSON-parsed (`?view=12` reads as a number), so each one is read back as text. */
const text = z.union([z.string(), z.number()]).transform(String).optional().catch(undefined);

export function searchOf<K extends string>(...keys: K[]) {
  return z.object(Object.fromEntries(keys.map(k => [k, text])) as Record<K, typeof text>);
}
