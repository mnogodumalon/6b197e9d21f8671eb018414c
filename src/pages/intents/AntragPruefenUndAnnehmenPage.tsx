/**
 * Antrag prüfen und annehmen — 4-Schritt-Wizard.
 * Steps: 1) Antrag wählen → 2) Angaben, Nachweis, Zustimmung prüfen → 3) Notiz erfassen → 4) Entscheidung (aktiv / in Prüfung / abgelehnt).
 * Reads: mitgliedsantraege. Writes: mitgliedsantraege (status, eintrittsdatum, interne_notiz — update via hook).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep, StatusBadge.
 */
import { useState } from 'react';
import { differenceInYears, parseISO, format } from 'date-fns';
import { IconCheck, IconAlertTriangle } from '@tabler/icons-react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { StatusBadge } from '@/components/blocks/StatusBadge';
import { fieldText, fieldLookup, fieldNumber, fieldDate, uploadDisplayName, formatFieldValue } from '@/lib/journey';
import { useAntragPruefenUndAnnehmenFlow } from '@/lib/journey/flows/AntragPruefenUndAnnehmen';
import { tx } from '@/i18n';

export default function AntragPruefenUndAnnehmenPage() {
  const [step, setStep] = useState(1);
  const flow = useAntragPruefenUndAnnehmenFlow({
    steps: { mitgliedsantraege: 1, interne_notiz: 3 },
    items: {
      mitgliedsantraege: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: [fieldLookup(r, 'mitgliedsart')?.label, fieldLookup(r, 'status')?.label].filter(Boolean).join(' · '),
      }),
    },
    where: {
      mitgliedsantraege: r => {
        const key = fieldLookup(r, 'status')?.key;
        return key === 'eingegangen' || key === 'in_pruefung';
      },
    },
  });

  const pick = flow.pick('mitgliedsantraege');
  const rec = pick.selectedId ? flow.picks.mitgliedsantraege.recordOf(pick.selectedId) : undefined;

  const birth = rec ? fieldDate(rec, 'geburtsdatum') : null;
  const age = birth ? differenceInYears(new Date(), parseISO(birth)) : null;
  const minor = age !== null && age < 18;
  const consent = rec ? rec.fields.zustimmung_erziehungsberechtigte === true : false;
  const art = rec ? fieldLookup(rec, 'mitgliedsart') : null;
  const proof = rec ? uploadDisplayName(rec.fields.ermaessigung_nachweis) : '';
  const needsProof = art?.key === 'ermaessigt';

  const rows: Array<{ label: string; value: string }> = rec
    ? [
        { label: tx('Name'), value: `${fieldText(rec, 'vorname')} ${fieldText(rec, 'nachname')}`.trim() },
        { label: tx('Geburtsdatum'), value: birth ? `${format(parseISO(birth), 'dd.MM.yyyy')}${age !== null ? ` (${age})` : ''}` : '—' },
        { label: tx('Mitgliedsart'), value: art?.label ?? '—' },
        { label: tx('Adresse'), value: `${fieldText(rec, 'strasse')} ${fieldText(rec, 'hausnummer')}, ${fieldText(rec, 'plz')} ${fieldText(rec, 'ort')}` },
        { label: tx('E-Mail'), value: fieldText(rec, 'email') || '—' },
        { label: tx('Jahresbeitrag'), value: formatFieldValue('mitgliedsantraege', 'jahresbeitrag', fieldNumber(rec, 'jahresbeitrag')) },
      ]
    : [];

  return (
    <IntentWizardShell
      title={tx('Antrag prüfen und annehmen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Einen eingegangenen Antrag prüfen und aktiv setzen oder ablehnen.'),
        needs: [tx('Antrag in Prüfung oder neu eingegangen'), tx('Nachweis und ggf. Zustimmung')],
      }}
    >
      <WizardStep label={tx('Antrag')} description={tx('Welchen Antrag möchtest du prüfen?')}>
        <EntitySelectStep
          {...flow.picks.mitgliedsantraege.select}
          {...pick}
          searchPlaceholder={tx('Name suchen …')}
          emptyText={tx('Es gibt keinen eingegangenen Antrag, der noch geprüft werden muss.')}
        />
      </WizardStep>

      <WizardStep label={tx('Prüfen')} description={tx('Angaben, Nachweis und Zustimmung bei Minderjährigen durchsehen.')} needs={['mitgliedsantraege']}>
        <div className="space-y-4">
          {rec && (
            <>
              <div className="rounded-2xl border border-border bg-card overflow-hidden">
                <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                  <span className="font-medium min-w-0 truncate">{tx('Angaben im Antrag')}</span>
                  <StatusBadge statusKey={fieldLookup(rec, 'status')?.key} label={fieldLookup(rec, 'status')?.label} />
                </div>
                <dl className="divide-y divide-border">
                  {rows.map(r => (
                    <div key={r.label} className="flex flex-wrap justify-between gap-2 px-4 py-2 text-sm">
                      <dt className="text-muted-foreground">{r.label}</dt>
                      <dd className="min-w-0 break-words text-right">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {needsProof && (
                <div className={`flex items-start gap-3 rounded-xl p-3 text-sm ${proof ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {proof ? <IconCheck size={18} className="shrink-0" /> : <IconAlertTriangle size={18} className="shrink-0" />}
                  <span className="min-w-0 break-words">
                    {proof ? tx`Nachweis für die Ermäßigung liegt vor: ${proof}` : tx('Für die Ermäßigung fehlt der Nachweis.')}
                  </span>
                </div>
              )}

              {minor && (
                <div className={`flex items-start gap-3 rounded-xl p-3 text-sm ${consent ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                  {consent ? <IconCheck size={18} className="shrink-0" /> : <IconAlertTriangle size={18} className="shrink-0" />}
                  <span className="min-w-0 break-words">
                    {consent
                      ? tx`Minderjährig (${age ?? 0} Jahre): ${`${fieldText(rec, 'eb_vorname')} ${fieldText(rec, 'eb_nachname')}`.trim() || tx('Erziehungsberechtigte Person')} hat zugestimmt.`
                      : tx('Minderjährig: Die Zustimmung der Erziehungsberechtigten fehlt.')}
                  </span>
                </div>
              )}
            </>
          )}
          <StepNav onBack={() => setStep(1)} onNext={() => flow.validateStep(2)} nextStepLabel={tx('Notiz')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Notiz')} description={tx('Halte intern fest, was du geprüft hast. Das Eintrittsdatum setzt das System auf heute.')} needs={['mitgliedsantraege']}>
        <div className="space-y-4">
          <Bound form={flow.forms.mitgliedsantraege} name="interne_notiz" rows={4} />
          <StepNav onBack={() => setStep(2)} onNext={() => flow.validateStep(3)} nextStepLabel={tx('Entscheidung')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Entscheidung')} description={tx('Annehmen, in Prüfung lassen oder ablehnen.')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            variants={flow.actions}
            whatHappensNext={tx('Bei „Annehmen“ wird der Antrag aktiv, das Eintrittsdatum ist heute. Die Mitgliedsnummer vergibt ein Werkzeug.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          next={[
            { label: tx('Familienmitglieder übernehmen'), href: '#/intents/familienmitglieder-uebernehmen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
