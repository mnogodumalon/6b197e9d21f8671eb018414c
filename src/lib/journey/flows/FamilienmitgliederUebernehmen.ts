/**
 * useFamilienmitgliederUebernehmenFlow — the plumbing of the flow « Familienmitglieder übernehmen », generated from the plan.
 *
 * Writes `mitgliedsantraege` SEVERAL times — one record per entry of `flow.lists.mitgliedsantraege`; the form is the editor of one entry: asks `vorname`, `nachname`, `geburtsdatum`, `anrede`, `strasse`, `hausnummer`, `plz`, `ort`, `email`, `zeitschrift`, `kontoinhaber`, `iban`, `sepa_zustimmung`, `satzung_akzeptiert`, `datenschutz_akzeptiert`, `foerderbetrag`; sets `mitgliedsart`, `status`, `eintrittsdatum` itself.
Changes `familienmitglieder`: the record to change is picked (`flow.pick('familienmitglieder')`), the form is prefilled with its values; asks `interner_hinweis`; sets `als_mitglied_angelegt` itself.
 * The hook OWNS: the form(s) with exactly these fields and the plan's required
 * ingredients, one record search per picked field (columns and filter from
 * the plan), and the submit plan with its fixed and derived values. A page
 * that only calls `flow.submit.run()` cannot write a field the plan does not
 * know — there is no way to spell it.
 *
 * YOU decide what a person notices, through the options:
 *   steps     which wizard step asks which field (default: one step per pick,
 *             then one for the typed fields, then "Prüfen" = step 4)
 *   items     how a search hit is displayed per pick (title, subtitle, status …)
 *   initial   prefills for typed fields
 *   messages  the sentence for an empty required field, per field
 *
 *   Lists (several records of one entity per run): `flow.lists.<key>` holds the
 *   entries — `add()` validates the editor form and takes its values as one more
 *   record, `remove(id)`, `edit(id)` (back into the editor), `entries`, `count`.
 *   Render the editor's fields INSIDE <ListEntries list={flow.lists.<key>}> (the
 *   block adds „Hinzufügen“ and the entry list); „Weiter“ on that step takes a
 *   filled editor as one more entry and needs at least one entry.
 *
 *   const flow = useFamilienmitgliederUebernehmenFlow({
 *     steps: { familienmitglieder: 1, interner_hinweis: 2, vorname: 3, nachname: 3, geburtsdatum: 3, anrede: 3, strasse: 3, hausnummer: 3, plz: 3, ort: 3, email: 3, zeitschrift: 3, kontoinhaber: 3, iban: 3, sepa_zustimmung: 3, satzung_akzeptiert: 3, datenschutz_akzeptiert: 3, foerderbetrag: 3 },
 *     items: { familienmitglieder: r => ({ id: r.id, title: fieldText(r, 'vorname') }) },
 *   });
 *   <IntentWizardShell forms={flow.forms} draftKey={flow.draftKey} …>
 *     // the record this flow changes: <EntitySelectStep {...flow.picks.familienmitglieder.select} {...flow.pick('familienmitglieder')} />
 *     <Bound form={flow.forms.familienmitglieder} name="interner_hinweis" />
 *     <ListEntries list={flow.lists.mitgliedsantraege}><Bound form={flow.forms.mitgliedsantraege} name="vorname" /><Bound form={flow.forms.mitgliedsantraege} name="nachname" /><Bound form={flow.forms.mitgliedsantraege} name="geburtsdatum" /><Bound form={flow.forms.mitgliedsantraege} name="anrede" /><Bound form={flow.forms.mitgliedsantraege} name="strasse" /><Bound form={flow.forms.mitgliedsantraege} name="hausnummer" /><Bound form={flow.forms.mitgliedsantraege} name="plz" /><Bound form={flow.forms.mitgliedsantraege} name="ort" /><Bound form={flow.forms.mitgliedsantraege} name="email" /><Bound form={flow.forms.mitgliedsantraege} name="zeitschrift" /><Bound form={flow.forms.mitgliedsantraege} name="kontoinhaber" /><Bound form={flow.forms.mitgliedsantraege} name="iban" /><Bound form={flow.forms.mitgliedsantraege} name="sepa_zustimmung" /><Bound form={flow.forms.mitgliedsantraege} name="satzung_akzeptiert" /><Bound form={flow.forms.mitgliedsantraege} name="datenschutz_akzeptiert" /><Bound form={flow.forms.mitgliedsantraege} name="foerderbetrag" /></ListEntries>
 *     <StepNav onNext={() => flow.validateStep(n)} />
 *     {!flow.submit.done && <SummaryStep forms={flow.formList} submit={flow.submit} />}
 *     {flow.submit.result && <SuccessStep result={flow.submit.result} forms={flow.formList} submit={flow.submit} />}
 *   </IntentWizardShell>
 */
import { useEffect, useRef, useState } from 'react';
import { readJourneyExtra, writeJourneyExtra } from '@/lib/journey/draft';
import { DOOR_PARENTS, nounOne } from '@/config/plan';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import {
  useStepForm, useJourneySubmit, useRecordSearch,
  fieldText, fieldLookup, fieldLookups, fieldNumber, fieldDate, fieldRef,
  todayIso, nowIso, isEmptyValue, policyFixedValue, withPickPolicy, usePolicyVersion,  type StepForm, type JourneyRecord, type RefContext, type SelectItemLike, type FormValues, type PlanStep, type PlanContext, type SummaryItem,} from '@/lib/journey';
import { servicePort } from '@/services/journeyPort';
import { readOnly } from '@/lib/journey/port';
import { requestWizardStep } from '@/lib/journey/useStepForm';
import { reportReadFailure } from '@/lib/journey/readFailures';
import { pickHint, whereSentence, type PickWhere } from '@/lib/journey/policy';
import { labelOf, optionsOf, type EntityKey } from '@/lib/journey/rules';
import { entityLabel } from '@/lib/journey/rules';

export type FamilienmitgliederUebernehmenFieldKey = 'anrede' | 'datenschutz_akzeptiert' | 'email' | 'familienmitglieder' | 'foerderbetrag' | 'geburtsdatum' | 'hausnummer' | 'iban' | 'interner_hinweis' | 'kontoinhaber' | 'nachname' | 'ort' | 'plz' | 'satzung_akzeptiert' | 'sepa_zustimmung' | 'strasse' | 'vorname' | 'zeitschrift';

export interface FamilienmitgliederUebernehmenForms {
  mitgliedsantraege: StepForm<'mitgliedsantraege'>;
  familienmitglieder: StepForm<'familienmitglieder'>;
}

// Alias so the option generics stay readable.
type Key = FamilienmitgliederUebernehmenFieldKey;

export interface FamilienmitgliederUebernehmenFlowOptions {
  /** field → wizard step that asks it; drives „Ändern“ links and answer chips. */
  steps?: Partial<Record<Key, number>>;
  initial?: Partial<Record<Key, unknown>>;
  messages?: Partial<Record<Key, string>>;
  /** How a search hit reads — the card's title/subtitle/status per pick. */
  items?: {
    familienmitglieder?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
  };
  /** A page-side narrowing per pick, on top of the plan's filter (J-3): the
   *  questions of the picked event, the open ones — `r => fieldRef(r, 'veranstaltung') === eventId`. */
  where?: {
    familienmitglieder?: (record: JourneyRecord) => boolean;
  };
  /** The plan's checks BEFORE the write (custom-block spec, step 2: they had no way into the send — the page may
   *  not call useJourneySubmit next to its hook): fresh reads, the sentence that refuses, or null. */
  check?: (ctx: PlanContext) => Promise<string | null | undefined> | string | null | undefined;
}

/** One entry of a list the flow creates several records from (`flow.lists.<key>`). */
export interface ListEntry { id: string; values: FormValues; labels: Record<string, string>; rows: SummaryItem[] }

const DEFAULT_STEPS: Record<string, number> = {"anrede": 3, "datenschutz_akzeptiert": 3, "email": 3, "familienmitglieder": 1, "foerderbetrag": 3, "geburtsdatum": 3, "hausnummer": 3, "iban": 3, "interner_hinweis": 2, "kontoinhaber": 3, "nachname": 3, "ort": 3, "plz": 3, "satzung_akzeptiert": 3, "sepa_zustimmung": 3, "strasse": 3, "vorname": 3, "zeitschrift": 3};
/** The door a page of this flow reads through — one stable object, no write on it. */
const flowReadPort = readOnly(servicePort);

export const FAMILIENMITGLIEDERUEBERNEHMEN_REVIEW_STEP = 4;

function fromPick<T>(pick: { recordOf(id: string): JourneyRecord | undefined }, form: StepForm, field: string, read: (r: JourneyRecord) => T): T | undefined {
  const id = form.get(field);
  const rec = typeof id === 'string' && id ? pick.recordOf(id) : undefined;
  return rec ? read(rec) : undefined;
}
// local calendar day — the ISO-string of a Date is UTC and flips the date in the evening (J-7)
function isoDaysFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Returns T, not Partial<T>: a Record's index signature is already "maybe
// absent", and Partial<Record<string, string>> does not assign to the
// Record<string, string> useStepForm wants (tsc, live 23.09.2026 — eight
// errors, one per hook, caught only in the sandbox build).
function only<T extends Record<string, unknown>>(obj: T | undefined, keys: string[]): T | undefined {
  if (!obj) return undefined;
  const out: Record<string, unknown> = {};
  for (const k of keys) if (k in obj) out[k] = obj[k];
  return out as T;
}

function hasValues(form: StepForm): boolean {
  return form.keys.some(k => !isEmptyValue(form.values[k]));
}
// The picked record as `?record=<id>` in the address — a reload or a shared
// address opens the flow on the same record (J-8). replaceState: no navigation.
function mirrorRecordParam(id: string | null): void {
  try {
    const [base, query = ''] = window.location.hash.split('?');
    const q = new URLSearchParams(query);
    if (id) q.set('record', id); else q.delete('record');
    const qs = q.toString();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${base}${qs ? `?${qs}` : ''}`);
  } catch {
    /* ignore */
  }
}

export function useFamilienmitgliederUebernehmenFlow(options: FamilienmitgliederUebernehmenFlowOptions = {}) {
  const steps = { ...DEFAULT_STEPS, ...(options.steps ?? {}) } as Record<string, number>;
  const [familienmitgliederTargetId, setFamilienmitgliederTargetId] = useState<string | null>(null);
  const mitgliedsantraege = useStepForm('mitgliedsantraege', {
    fields: ["vorname", "nachname", "geburtsdatum", "anrede", "strasse", "hausnummer", "plz", "ort", "email", "zeitschrift", "kontoinhaber", "iban", "sepa_zustimmung", "satzung_akzeptiert", "datenschutz_akzeptiert", "foerderbetrag"],
    steps: only(steps, ["vorname", "nachname", "geburtsdatum", "anrede", "strasse", "hausnummer", "plz", "ort", "email", "zeitschrift", "kontoinhaber", "iban", "sepa_zustimmung", "satzung_akzeptiert", "datenschutz_akzeptiert", "foerderbetrag"]) as Record<string, number>,
    // the plan builds a value from these — required here, whatever the app's base view says
    required: { foerderbetrag: true },
    initial: only(options.initial as FormValues | undefined, ["vorname", "nachname", "geburtsdatum", "anrede", "strasse", "hausnummer", "plz", "ort", "email", "zeitschrift", "kontoinhaber", "iban", "sepa_zustimmung", "satzung_akzeptiert", "datenschutz_akzeptiert", "foerderbetrag"]),
    messages: only(options.messages as Record<string, string> | undefined, ["vorname", "nachname", "geburtsdatum", "anrede", "strasse", "hausnummer", "plz", "ort", "email", "zeitschrift", "kontoinhaber", "iban", "sepa_zustimmung", "satzung_akzeptiert", "datenschutz_akzeptiert", "foerderbetrag"]),
  });
  const familienmitglieder = useStepForm('familienmitglieder', {
    fields: ["interner_hinweis"],
    steps: only(steps, ["interner_hinweis"]) as Record<string, number>,
    initial: only(options.initial as FormValues | undefined, ["interner_hinweis"]),
    messages: only(options.messages as Record<string, string> | undefined, ["interner_hinweis"]),
  });
  const [mitgliedsantraegeEntries, setMitgliedsantraegeEntries] = useState<ListEntry[]>(() => readJourneyExtra<ListEntry[]>('familienmitglieder-uebernehmen', 'list:mitgliedsantraege') ?? []);
  useEffect(() => { writeJourneyExtra('familienmitglieder-uebernehmen', 'list:mitgliedsantraege', mitgliedsantraegeEntries.length ? mitgliedsantraegeEntries : null); }, [mitgliedsantraegeEntries]);
  const forms: FamilienmitgliederUebernehmenForms = { mitgliedsantraege, familienmitglieder };
  // the editor of a list is not a record of its own: the review and the success
  // page read the entries (PlanStep.review), never the half-filled editor
  const formList: StepForm[] = [familienmitglieder];
  const allForms: StepForm[] = [mitgliedsantraege, familienmitglieder];
  // The owner's rules after the build (intent-policies.json): a fixed value
  // for a field this flow sets itself, a narrower or wider pick — read at
  // render time, so a change works on the running application.
  usePolicyVersion();
  const searches = {
    familienmitglieder: useRecordSearch(servicePort, 'familienmitglieder', withPickPolicy('familienmitglieder', {
      searchFields: ["vorname", "nachname"] as never,
      where: options.where?.familienmitglieder,
      toItem: options.items?.familienmitglieder as never,
      includeTaken: true,
    })),
  };
  // Whether a pick offers „Neu anlegen“ is the plan's call: off for the record
  // this flow changes, for multi picks, for a catalogue entity and for an
  // entity with its own flow. The page spreads `.select` and writes no `create=`.
  // what the person sees under the search field: the rule that narrows the
  // pick (the owner's, else the plan's) — and the link that changes it
  const hintFor = (key: string, entity: EntityKey, planned: PickWhere | null) => pickHint(key, planned,
    w => whereSentence(w, f => labelOf(entity, f), (f, v) => optionsOf(entity, f).find(o => o.key === String(v))?.label ?? String(v)),
    `#/verwaltung/anwendung?line=intent:familienmitglieder-uebernehmen:read:${entity}`);
  // a fixed value the flow sets itself, as a review row with the link that changes it
  const setting = (entity: EntityKey, field: string, value: unknown): SummaryItem => ({
    key: `setting:${entity}.${field}`, label: labelOf(entity, field),
    value: optionsOf(entity, field).find(o => o.key === String(value))?.label ?? String(value ?? ''),
    href: `#/verwaltung/anwendung?line=intent:familienmitglieder-uebernehmen:write:${entity}.${field}`,
  });
  const picks = {
    familienmitglieder: { ...searches.familienmitglieder, select: { ...searches.familienmitglieder.select, create: false as boolean, hint: hintFor('familienmitglieder', 'familienmitglieder', {"conditions": [{"field": "als_mitglied_angelegt", "op": "ne", "value": "true"}], "mode": "all"} as PickWhere | null) } },
  };

  // Lists — several records of one entity in one run („ein paar Termine“): the
  // editor form takes one entry at a time, `add()` validates it and puts it on
  // the list, the plan creates one record per entry (02.11.2026: the wish said
  // several, the flow made exactly one and nobody reported the difference)
  const lists = {
    mitgliedsantraege: {
      entries: mitgliedsantraegeEntries,
      count: mitgliedsantraegeEntries.length,
      label: nounOne('mitgliedsantraege', entityLabel('mitgliedsantraege')),
      /** Validates the editor and takes its values as one more `mitgliedsantraege`; false when a required field is empty. */
      add: (): boolean => {
        if (!mitgliedsantraege.validate()) return false;
        const rows = mitgliedsantraege.summary().filter(r => r.value !== '—');
        const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        // the snapshot is taken HERE, never inside the updater: React may run the updater in the
        // next render, after reset() below emptied the editor — and payload() reads the latest
        // values (EF-38), so every entry arrived without its dates (EF-41, Doodle KB 5)
        const values = mitgliedsantraege.payload();
        const labels = { ...mitgliedsantraege.labels };
        setMitgliedsantraegeEntries(list => [...list, { id, values, labels, rows }]);
        mitgliedsantraege.reset();
        return true;
      },
      remove: (id: string) => setMitgliedsantraegeEntries(list => list.filter(e => e.id !== id)),
      /** Takes an entry back into the editor to change it. */
      edit: (id: string) => {
        const e = mitgliedsantraegeEntries.find(x => x.id === id);
        if (!e) return;
        setMitgliedsantraegeEntries(list => list.filter(x => x.id !== id));
        mitgliedsantraege.reset(e.values, e.labels);
      },
    },
  };
  const plan: PlanStep[] = [
    ...mitgliedsantraegeEntries.map((entry, i) => ({
      key: `mitgliedsantraege:${entry.id}`, entity: 'mitgliedsantraege', label: `${nounOne('mitgliedsantraege', entityLabel('mitgliedsantraege'))} ${i + 1}`,
      values: (): FormValues => ({
        ...entry.values,
        mitgliedsart: policyFixedValue('mitgliedsantraege', 'mitgliedsart') ?? "familie",
        status: policyFixedValue('mitgliedsantraege', 'status') ?? "aktiv",
        eintrittsdatum: policyFixedValue('mitgliedsantraege', 'eintrittsdatum') ?? todayIso(),
      }),
      // the review lists every entry („1. Termin: …“); „Ändern“ leads back to the list's step
      review: () => entry.rows.map(r => ({ ...r, key: `mitgliedsantraege:${entry.id}:${r.key}`, label: `${i + 1}. ${r.label}`, step: steps[r.key] })),
    } as PlanStep)),
    {
      key: 'familienmitglieder', entity: 'familienmitglieder', form: familienmitglieder, label: nounOne('familienmitglieder', entityLabel('familienmitglieder')), primary: true,
      updates: () => familienmitgliederTargetId ?? undefined,
      // the review names the record this step changes; "Ändern" leads back to its pick
      target: () => familienmitgliederTargetId
        ? { key: 'target:familienmitglieder', label: nounOne('familienmitglieder', entityLabel('familienmitglieder')), value: picks.familienmitglieder.labelOf(familienmitgliederTargetId) ?? familienmitgliederTargetId, step: steps.familienmitglieder }
        : undefined,
      values: (): FormValues => ({
        als_mitglied_angelegt: policyFixedValue('familienmitglieder', 'als_mitglied_angelegt') ?? true,
      }),

      // the review shows what this step sets itself — changeable on „Deine Anwendung“, not here
      settings: () => [setting('familienmitglieder', 'als_mitglied_angelegt', policyFixedValue('familienmitglieder', 'als_mitglied_angelegt') ?? true)],

      // the planner's assumptions that first act here — shown once with „Passt“ / „ändern“
      notices: () => [{"assumed": "vom Hauptmitglied", "id": "familie-adresse-felder", "question": "Familienmitglieder bekommen die Anschrift des Hauptmitglieds"}],
    },
  ];

  const submit = useJourneySubmit(servicePort, plan, { draftKey: 'familienmitglieder-uebernehmen', ...(options.check ? { check: options.check } : {}), onSuccess: (r) => {
    // EF-51: a created or changed parent record keeps its pair of doors in step (made, closed, reopened)
    for (const [k, rec] of Object.entries(r.records)) {
      const ent = plan.find(s => s.key === k)?.entity;
      if (ent && Object.values(DOOR_PARENTS).some(d => d.entity === ent)) void syncDoorsAfterWrite(ent, rec.id, rec.fields);
    }
  } });

  // A typed field the plan prefills from the picked record (`user:from_pick`),
  // still the person's to change: filled once, only while empty (PV-12)
  const prefillFrom = (pickKey: string, rec: JourneyRecord) => {
    void pickKey; void rec;
  };

  // Opened with `?<field>=<value>` for a field this flow asks — a dashboard
  // link that pre-picks the event, a form that hands the question on (J-2):
  // a typed field takes the value while it is empty (a draft wins), a pick
  // loads the record, takes it into the pick and selects it WITH its name.
  // `initial` with a bare record id gets its name the same way.
  const [linkedParams] = useState(() => new URLSearchParams(window.location.hash.split('?')[1] ?? ''));
  useEffect(() => {
    let on = true;
    const coerce = (form: StepForm, key: string, raw: string): unknown => {
      const kind = form.rules[key]?.kind;
      if (kind === 'number') { const n = Number(raw); return Number.isFinite(n) ? n : raw; }
      if (kind === 'bool') return raw === 'true' || raw === '1' || raw === 'ja';
      return raw;
    };
    { const v = linkedParams.get('interner_hinweis'); if (v !== null && isEmptyValue(familienmitglieder.get('interner_hinweis'))) (familienmitglieder.set as (k: string, v: unknown) => void)('interner_hinweis', coerce(familienmitglieder, 'interner_hinweis', v)); }
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per link
  }, []);

  /** The record(s) this flow CHANGES: picked through {...flow.picks.<entity>.select} {...flow.pick('<entity>')};
   *  picking prefills the form with the record's current values, and the plan step updates that record. */
  const targets = {
    familienmitglieder: {
      selectedId: familienmitgliederTargetId,
      onSelect: (id: string) => {
        setFamilienmitgliederTargetId(id);
        const rec = picks.familienmitglieder.recordOf(id);
        if (rec) familienmitglieder.reset({ interner_hinweis: fieldText(rec, "interner_hinweis"), });
        // survives a reload: in the draft's side data, and as `?record=` in the address (J-8)
        writeJourneyExtra('familienmitglieder-uebernehmen', 'target:familienmitglieder', id);
        mirrorRecordParam(id);
      },
      get record(): JourneyRecord | undefined { return familienmitgliederTargetId ? picks.familienmitglieder.recordOf(familienmitgliederTargetId) : undefined; },
    },
  };
  // Opened for one record — `#/intents/familienmitglieder-uebernehmen?record=<id>`, the dashboard's
  // flowActionFor(): that record is the one to change. Loaded, taken into the
  // pick and selected — when this flow may change it at all (the pick's rule).
  // After a reload the pick comes back the same way: from the address, else
  // from the draft's side data (J-8).
  const [linkedId] = useState(() => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('record')
    ?? readJourneyExtra<string>('familienmitglieder-uebernehmen', 'target:familienmitglieder'));
  useEffect(() => {
    if (!linkedId) return;
    let on = true;
    void servicePort.get('familienmitglieder', linkedId).then(rec => {
      if (!on || !rec) return;
      reportReadFailure('familienmitglieder-uebernehmen:linked', null);
      picks.familienmitglieder.adopt(rec);
      targets.familienmitglieder.onSelect(rec.id);
      // the link named the record — start after the steps that pick it, without the start screen
      const after = Math.max(...Object.keys(targets).map(k => steps[k] ?? 1)) + 1;
      if (new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('record') === linkedId) requestWizardStep(after);
    }).catch(() => { if (on) reportReadFailure('familienmitglieder-uebernehmen:linked', 'familienmitglieder'); });
    return () => { on = false; reportReadFailure('familienmitglieder-uebernehmen:linked', null); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per link
  }, [linkedId]);
  /** Props for a single-record pick step: {...flow.picks.x.select} {...flow.pick('x')} */
  const pick = (field: FamilienmitgliederUebernehmenFieldKey) => {
    if (field in targets) {
      const t = targets[field as keyof typeof targets];
      return { selectedId: t.selectedId, onSelect: t.onSelect };
    }
    const owner = allForms.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined; recordOf?(id: string): JourneyRecord | undefined }>)[field];
    return {
      selectedId: (typeof owner.get(field) === 'string' ? (owner.get(field) as string) : null) || null,
      // `field as never` collapsed the conditional SetArgs<E, never> to never and
      // no argument was assignable any more (tsc, live 23.09.2026); widen `set`
      // itself instead — the label stays a required third argument.
      onSelect: (id: string) => {
        (owner.set as (k: string, v: unknown, l?: string) => void)(field, id, search?.labelOf(id));
        const rec = search?.recordOf?.(id);
        if (rec) prefillFrom(field, rec);
      },
    };
  };
  /** Props for a multi-record pick step: {...flow.picks.x.select} {...flow.pickMany('x')} */
  const pickMany = (field: FamilienmitgliederUebernehmenFieldKey) => {
    const owner = allForms.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined }>)[field];
    return owner.records(field, id => search?.labelOf(id));
  };
  /** Validate every field the wizard asks in step `n` — for StepNav.onNext. */
  const validateStep = (n: number): boolean =>
    formList.every(f => f.validate(f.keys.filter(k => steps[k] === n)))    // the list's step: a filled editor is taken as one more entry; at least one entry is needed
    && (steps['vorname'] !== n || (hasValues(mitgliedsantraege) ? lists.mitgliedsantraege.add() : mitgliedsantraegeEntries.length > 0 || mitgliedsantraege.validate()))    && Object.entries(targets).every(([k, t]) => steps[k] !== n || !!t.selectedId);
  const reset = () => { submit.reset(); formList.forEach(f => f.reset()); mitgliedsantraege.reset(); setMitgliedsantraegeEntries([]); setFamilienmitgliederTargetId(null); writeJourneyExtra('familienmitglieder-uebernehmen', 'target:familienmitglieder', null); mirrorRecordParam(null); };

  return {
    slug: 'familienmitglieder-uebernehmen' as const,
    draftKey: 'familienmitglieder-uebernehmen' as const,    entity: 'familienmitglieder' as const,
    form: familienmitglieder,
    forms, formList, picks, submit, steps, targets, lists,    reviewStep: FAMILIENMITGLIEDERUEBERNEHMEN_REVIEW_STEP,
    pick, pickMany, validateStep, reset,    // the door the hook reads through — for what it does not own: availability
    // (useOccupancy(flow.port, …)), a count (useRecordCount(flow.port, …)). A page
    // importing servicePort next to the hook fails gate 3 (fewo 05.10.2026: the
    // gate taught useOccupancy(servicePort, …) and forbade servicePort at once)
    // READ ONLY (list, count, get): the hook's submit plan is the one way this flow
    // writes — `flow.port.create` / `.update` do not exist, in the type or at runtime.
    port: flowReadPort,
  };
}

export type FamilienmitgliederUebernehmenFlow = ReturnType<typeof useFamilienmitgliederUebernehmenFlow>;
