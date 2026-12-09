// Auto-generated. Per-entity form-enhancements config for "Mitgliedsanträge".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["mitgliedsart", "foerderbetrag", "anrede", {"row": ["vorname", "nachname"], "cols": "1fr 1fr"}, "geburtsdatum", {"row": ["strasse", "hausnummer"], "cols": "2fr 1fr"}, {"row": ["plz", "ort"], "cols": "1fr 2fr"}, "email", "telefon", "zustimmung_erziehungsberechtigte", {"row": ["eb_vorname", "eb_nachname"], "cols": "1fr 1fr"}, "eb_email", "arbeitsgruppen", "zeitschrift", "spende", "kontoinhaber", "iban", "sepa_zustimmung", "jahresbeitrag", "satzung_akzeptiert", "datenschutz_akzeptiert", "mitgliedsnummer", "status", "eintrittsdatum", "interne_notiz"],
  defaults: {
    'status': { kind: 'lookup', key: 'eingegangen', label: 'Antrag eingegangen' },
    'eintrittsdatum': { kind: 'today' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
