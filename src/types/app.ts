import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Mitgliedsantraege {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    mitgliedsart?: LookupValue;
    ermaessigung_nachweis?: string;
    foerderbetrag?: number;
    anrede?: LookupValue;
    vorname?: string;
    nachname?: string;
    geburtsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    strasse?: string;
    hausnummer?: string;
    plz?: string;
    ort?: string;
    email?: string;
    telefon?: string;
    zustimmung_erziehungsberechtigte?: boolean;
    eb_vorname?: string;
    eb_nachname?: string;
    eb_email?: string;
    arbeitsgruppen?: LookupValue[];
    zeitschrift?: LookupValue;
    spende?: number;
    kontoinhaber?: string;
    iban?: string;
    sepa_zustimmung?: boolean;
    jahresbeitrag?: number;
    satzung_akzeptiert?: boolean;
    datenschutz_akzeptiert?: boolean;
    mitgliedsnummer?: string;
    status?: LookupValue;
    eintrittsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    interne_notiz?: string;
  };
}

export interface Familienmitglieder {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    hauptmitglied?: RecordUrl; // applookup -> URL zu 'Mitgliedsantraege' Record
    vorname?: string;
    nachname?: string;
    geburtsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    als_mitglied_angelegt?: boolean;
    mitgliedsnummer?: string;
    interner_hinweis?: string;
  };
}

export const APP_IDS = {
  MITGLIEDSANTRAEGE: '6b197e839dd595d491c4ada8',
  FAMILIENMITGLIEDER: '6b197e893e9d2a239765690d',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'mitgliedsantraege': {
    mitgliedsart: [{ key: "einzelmitglied", get label() { return lookupLabel('mitgliedsantraege', 'mitgliedsart', "einzelmitglied") ?? "Einzelmitglied (60 €)"; } }, { key: "ermaessigt", get label() { return lookupLabel('mitgliedsantraege', 'mitgliedsart', "ermaessigt") ?? "Ermäßigt (30 €)"; } }, { key: "familie", get label() { return lookupLabel('mitgliedsantraege', 'mitgliedsart', "familie") ?? "Familie (90 €)"; } }, { key: "foerdermitglied", get label() { return lookupLabel('mitgliedsantraege', 'mitgliedsart', "foerdermitglied") ?? "Fördermitglied (ab 100 €)"; } }],
    anrede: [{ key: "frau", get label() { return lookupLabel('mitgliedsantraege', 'anrede', "frau") ?? "Frau"; } }, { key: "herr", get label() { return lookupLabel('mitgliedsantraege', 'anrede', "herr") ?? "Herr"; } }, { key: "divers", get label() { return lookupLabel('mitgliedsantraege', 'anrede', "divers") ?? "Divers"; } }, { key: "keine_angabe", get label() { return lookupLabel('mitgliedsantraege', 'anrede', "keine_angabe") ?? "Keine Angabe"; } }],
    arbeitsgruppen: [{ key: "amphibienschutz", get label() { return lookupLabel('mitgliedsantraege', 'arbeitsgruppen', "amphibienschutz") ?? "Amphibienschutz"; } }, { key: "streuobstwiesen", get label() { return lookupLabel('mitgliedsantraege', 'arbeitsgruppen', "streuobstwiesen") ?? "Streuobstwiesen"; } }, { key: "vogelzaehlung", get label() { return lookupLabel('mitgliedsantraege', 'arbeitsgruppen', "vogelzaehlung") ?? "Vogelzählung"; } }, { key: "umweltbildung", get label() { return lookupLabel('mitgliedsantraege', 'arbeitsgruppen', "umweltbildung") ?? "Umweltbildung"; } }, { key: "oeffentlichkeitsarbeit", get label() { return lookupLabel('mitgliedsantraege', 'arbeitsgruppen', "oeffentlichkeitsarbeit") ?? "Öffentlichkeitsarbeit"; } }],
    zeitschrift: [{ key: "gedruckt", get label() { return lookupLabel('mitgliedsantraege', 'zeitschrift', "gedruckt") ?? "Gedruckt"; } }, { key: "digital", get label() { return lookupLabel('mitgliedsantraege', 'zeitschrift', "digital") ?? "Nur digital"; } }],
    status: [{ key: "eingegangen", get label() { return lookupLabel('mitgliedsantraege', 'status', "eingegangen") ?? "Antrag eingegangen"; } }, { key: "in_pruefung", get label() { return lookupLabel('mitgliedsantraege', 'status', "in_pruefung") ?? "In Prüfung"; } }, { key: "aktiv", get label() { return lookupLabel('mitgliedsantraege', 'status', "aktiv") ?? "Aktiv"; } }, { key: "abgelehnt", get label() { return lookupLabel('mitgliedsantraege', 'status', "abgelehnt") ?? "Abgelehnt"; } }, { key: "gekuendigt", get label() { return lookupLabel('mitgliedsantraege', 'status', "gekuendigt") ?? "Gekündigt"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'mitgliedsantraege': {
    'mitgliedsart': 'lookup/radio',
    'ermaessigung_nachweis': 'file',
    'foerderbetrag': 'number',
    'anrede': 'lookup/select',
    'vorname': 'string/text',
    'nachname': 'string/text',
    'geburtsdatum': 'date/date',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'plz': 'string/text',
    'ort': 'string/text',
    'email': 'string/email',
    'telefon': 'string/tel',
    'zustimmung_erziehungsberechtigte': 'bool',
    'eb_vorname': 'string/text',
    'eb_nachname': 'string/text',
    'eb_email': 'string/email',
    'arbeitsgruppen': 'multiplelookup/checkbox',
    'zeitschrift': 'lookup/radio',
    'spende': 'number',
    'kontoinhaber': 'string/text',
    'iban': 'string/text',
    'sepa_zustimmung': 'bool',
    'jahresbeitrag': 'number',
    'satzung_akzeptiert': 'bool',
    'datenschutz_akzeptiert': 'bool',
    'mitgliedsnummer': 'string/text',
    'status': 'lookup/select',
    'eintrittsdatum': 'date/date',
    'interne_notiz': 'string/textarea',
  },
  'familienmitglieder': {
    'hauptmitglied': 'applookup/select',
    'vorname': 'string/text',
    'nachname': 'string/text',
    'geburtsdatum': 'date/date',
    'als_mitglied_angelegt': 'bool',
    'mitgliedsnummer': 'string/text',
    'interner_hinweis': 'string/textarea',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateMitgliedsantraege = StripLookup<Mitgliedsantraege['fields']>;
export type CreateFamilienmitglieder = StripLookup<Familienmitglieder['fields']>;