/**
 * Accès sûrs aux dictionnaires persistés (objets JSON indexés par identifiant).
 * Une clé venue d'une requête (« __proto__ », « constructor »…) ne doit jamais atteindre le prototype d'Object.
 */
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);

/** Valeur d'une clé PROPRE du dictionnaire (jamais une propriété héritée du prototype). */
export function own<T>(map: Record<string, T> | undefined | null, key: string | number | null | undefined): T | undefined {
  if (!map || key === null || key === undefined) return undefined;
  const k = String(key);
  return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : undefined;
}

/** Clé utilisable pour écrire / supprimer dans un dictionnaire : refuse les noms qui altèrent le prototype. */
export function safeKey(key: string | number): string {
  const k = String(key);
  if (FORBIDDEN.has(k)) throw new Error(`Clé interdite : ${k}`);
  return k;
}

/** Retire les « / » finaux d'une URL sans expression régulière (aucun retour arrière coûteux sur une entrée hostile). */
export function stripTrailingSlashes(s: string): string {
  let end = s.length;
  while (end > 0 && s.charCodeAt(end - 1) === 47) end--;
  return s.slice(0, end);
}
