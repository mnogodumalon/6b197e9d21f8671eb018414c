/**
 * Familienmitglieder übernehmen — 4-Schritt-Wizard.
 * Steps: 1) Familienantrag wählen → 2) Offene Familienmitglieder ansehen & Hinweis → 3) Mitgliedsanträge anlegen → 4) Prüfen & übernehmen.
 * Reads: familienmitglieder, mitgliedsantraege. Writes: mitgliedsantraege (mehrere, via flow.lists), familienmitglieder (Update: als übernommen markieren).
 * Composes: IntentWizardShell, EntitySelectStep, ListEntries, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IconUsers } from '@tabler/icons-react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { ListEntries } from '@/components/blocks/ListEntries';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate, fieldRef } from '@/lib/journey';
import { useFamilienmitgliederUebernehmenFlow } from '@/lib/journey/flows/FamilienmitgliederUebernehmen';
import { tx } from '@/i18n';

export default function FamilienmitgliederUebernehmenPage() {
  const [step, setStep] = useState(1);
  const flow = useFamilienmitgliederUebernehmenFlow({
    steps: {
      familienmitglieder: 1,
      interner_hinweis: 2,
      vorname: 3, nachname: 3, geburtsdatum: 3, anrede: 3, strasse: 3, hausnummer: 3, plz: 3, ort: 3,
      email: 3, zeitschrift: 3, kontoinhaber: 3, iban: 3, sepa_zustimmung: 3, satzung_akzeptiert: 3,
      datenschutz_akzeptiert: 3, foerderbetrag: 3,
    },
    items: {
      familienmitglieder: (r, ctx) => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim() || tx('Ohne Namen'),
        subtitle: ctx.ref('hauptmitglied')
          ? tx`Familienantrag von ${ctx.ref('hauptmitglied') ?? ''}`
          : fieldDate(r, 'geburtsdatum') ?? undefined,
      }),
    },
    where: {
      familienmitglieder: r => r.fields.als_mitglied_angelegt !== true,
    },
  });

  const pickedId = flow.pick('familienmitglieder').selectedId;
  const picked = pickedId ? flow.picks.familienmitglieder.recordOf(pickedId) : undefined;
  const hauptName = picked ? flow.picks.familienmitglieder.refLabel(picked, 'hauptmitglied') : undefined;

  return (
    <IntentWizardShell
      title={tx('Familienmitglieder übernehmen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Aus einem Familienantrag eigene Mitgliedsanträge für Familienmitglieder anlegen.'),
        needs: [tx('Aktiver Familienantrag'), tx('Angaben zu den Familienmitgliedern')],
      }}
    >
      <WizardStep label={tx('Familienmitglied')} description={tx('Wähle das Familienmitglied, das noch nicht als eigenes Mitglied geführt wird.')}>
        <EntitySelectStep
          {...flow.picks.familienmitglieder.select}
          {...flow.pick('familienmitglieder')}
          searchPlaceholder={tx('Name suchen …')}
          emptyText={tx('Es gibt kein Familienmitglied, das noch übernommen werden muss.')}
        />
      </WizardStep>

      <WizardStep label={tx('Ansehen')} description={tx('Prüfe die Angaben und halte bei Bedarf einen internen Hinweis fest.')}>
        {picked ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 overflow-hidden">
              <IconUsers size={20} className="shrink-0 text-muted-foreground mt-0.5" />
              <div className="min-w-0">
                <p className="font-medium text-foreground truncate">
                  {`${fieldText(picked, 'vorname')} ${fieldText(picked, 'nachname')}`.trim()}
                </p>
                <p className="text-sm text-muted-foreground">
                  {tx`Geboren am ${fieldDate(picked, 'geburtsdatum') ?? '—'}`}
                </p>
                <p className="text-sm text-muted-foreground truncate">
                  {tx`Hauptmitglied: ${hauptName ?? fieldRef(picked, 'hauptmitglied') ?? '—'}`}
                </p>
              </div>
            </div>
            <Bound form={flow.forms.familienmitglieder} name="interner_hinweis" rows={3} />
            <StepNav onBack={() => setStep(1)} onNext={() => flow.validateStep(2)} nextStepLabel={tx('Mitgliedsanträge')} />
          </div>
        ) : (
          <StepNav onBack={() => setStep(1)} nextDisabled>
            {tx('Dieser Schritt braucht die Auswahl aus Schritt 1.')}
          </StepNav>
        )}
      </WizardStep>

      <WizardStep label={tx('Mitgliedsanträge')} description={tx('Lege je Familienmitglied einen eigenen Antrag an — Adresse und Bankdaten sind vom Hauptmitglied vorbelegt.')}>
        {picked ? (
          <div className="space-y-4">
            <ListEntries list={flow.lists.mitgliedsantraege}>
              <Bound form={flow.forms.mitgliedsantraege} name="anrede" />
              <Bound form={flow.forms.mitgliedsantraege} name="vorname" />
              <Bound form={flow.forms.mitgliedsantraege} name="nachname" />
              <Bound form={flow.forms.mitgliedsantraege} name="geburtsdatum" />
              <Bound form={flow.forms.mitgliedsantraege} name="strasse" />
              <Bound form={flow.forms.mitgliedsantraege} name="hausnummer" />
              <Bound form={flow.forms.mitgliedsantraege} name="plz" />
              <Bound form={flow.forms.mitgliedsantraege} name="ort" />
              <Bound form={flow.forms.mitgliedsantraege} name="zeitschrift" />
              <Bound form={flow.forms.mitgliedsantraege} name="foerderbetrag" />
              <Bound form={flow.forms.mitgliedsantraege} name="kontoinhaber" />
              <Bound form={flow.forms.mitgliedsantraege} name="iban" />
              <Bound form={flow.forms.mitgliedsantraege} name="sepa_zustimmung" />
              <Bound form={flow.forms.mitgliedsantraege} name="satzung_akzeptiert" />
              <Bound form={flow.forms.mitgliedsantraege} name="datenschutz_akzeptiert" />
            </ListEntries>
            <StepNav onBack={() => setStep(2)} onNext={() => flow.validateStep(3)} nextStepLabel={tx('Prüfen')} />
          </div>
        ) : (
          <StepNav onBack={() => setStep(1)} nextDisabled>
            {tx('Dieser Schritt braucht die Auswahl aus Schritt 1.')}
          </StepNav>
        )}
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[
              { key: 'art', label: tx('Mitgliedsart'), value: tx('Familie') },
              { key: 'status', label: tx('Status der neuen Anträge'), value: tx('Aktiv') },
            ]}
            whatHappensNext={tx('Für jedes Familienmitglied entsteht ein eigener Mitgliedsantrag, das Familienmitglied wird als übernommen markiert.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          whatHappensNext={tx('Die neuen Anträge kannst du jetzt prüfen und annehmen.')}
          next={[
            { label: tx('Antrag prüfen und annehmen'), href: '#/intents/antrag-pruefen-und-annehmen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
