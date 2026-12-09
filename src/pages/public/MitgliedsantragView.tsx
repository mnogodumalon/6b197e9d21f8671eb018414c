import { useEffect, useRef, type ReactNode } from 'react';
import { IconArrowLeft, IconLoader2 } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { tx } from '@/i18n';
import { useMitgliedsantragPage } from '@/lib/journey/pages/Mitgliedsantrag';
import type { StepForm } from '@/lib/journey/useStepForm';
import { Bound } from '@/components/blocks/Bound';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessCard } from '@/components/blocks/SuccessStep';
import { ListEntries } from '@/components/blocks/ListEntries';
import { PublicShell } from '@/components/PublicShell';
import { CustomSlot } from '@/components/public/CustomSlot';

const SLUG = 'mitgliedsantrag';

export default function MitgliedsantragView() {
  const page = useMitgliedsantragPage();
  const e = page.entry;
  const thanksRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (page.state === 'sent') thanksRef.current?.focus?.();
  }, [page.state]);

  if (page.state === 'loading') return <PublicShell loading />;
  if (page.state === 'unavailable') {
    return (
      <PublicShell>
        <div className="flex flex-col items-start gap-3" role="alert">
          <p className="text-sm">{tx('Der Mitgliedsantrag konnte gerade nicht geladen werden.')}</p>
          <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Erneut versuchen')}</Button>
        </div>
      </PublicShell>
    );
  }
  if (page.state === 'missing-link') {
    return (
      <PublicShell>
        <p className="text-sm" role="alert" data-public-link-invalid="">
          {tx('Dieser Link ist unvollständig. Bitte öffne den Link oder QR-Code, den du bekommen hast.')}
        </p>
      </PublicShell>
    );
  }

  const displayBlocks = (place: 'before' | 'after'): ReactNode =>
    e.displayBlocks.filter(b => b.place === place).map(b => (
      <CustomSlot key={`${place}-${b.contract.id}`} slot={`${SLUG}/${b.contract.id}`} contract={b.contract} fallback={null} />
    ));

  const fieldGrid = (keys: string[], of: StepForm = e.form): ReactNode => (keys.length > 0 ? (
    <div className="grid gap-4 sm:grid-cols-2" data-entry-fields="">
      {keys.map(k => {
        if (of === e.form && !e.fields.includes(k)) return null;
        const fb = of === e.form ? e.fieldBlock(k) : null;
        const kind = of.rules[k]?.kind;
        const wide = kind === 'textarea' || kind === 'lookup' || kind === 'multilookup' || kind === 'bool' || kind === 'file';
        const drawn = <Bound key={k} form={of} name={k} className={wide ? 'sm:col-span-2' : undefined} rows={4} />;
        return fb ? (
          <div key={k} className="sm:col-span-2"><CustomSlot slot={`${SLUG}/${fb.id}`} contract={fb} fallback={drawn} /></div>
        ) : drawn;
      })}
    </div>
  ) : null);

  const sendBlock = e.submit.error ? (
    <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{e.submit.error.message}</p>
  ) : e.blocked ? (
    <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" data-entry-blocked="">{e.blocked}</p>
  ) : null;

  const preview = e.previews.some(p => p.value !== null) || e.derived.length > 0 ? (
    <div className="rounded-xl border border-border bg-muted/40 p-3 text-sm" aria-live="polite" data-entry-preview="">
      <p className="text-xs text-muted-foreground">{tx('Dein Jahresbeitrag wird nach dem Absenden berechnet.')}</p>
    </div>
  ) : null;

  const W = e.wizard;
  let body: ReactNode;
  if (page.state === 'empty') {
    body = (
      <div className="flex flex-col items-start gap-3" data-entry-state="empty">
        <p className="text-sm text-muted-foreground">{tx('Gerade kannst du hier keinen Antrag stellen. Schau später noch einmal vorbei.')}</p>
        <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Neu laden')}</Button>
      </div>
    );
  } else if (page.state === 'sent') {
    body = (
      <SuccessCard focusRef={thanksRef} tabIndex={-1} className="outline-none" role="status"
        heading={tx('Danke — dein Mitgliedsantrag ist bei uns angekommen.')}
        rows={e.sent.map(r => ({ key: r.key, label: r.label, value: r.value }))}
        actions={(
          <Button type="button" variant="outline" className="min-h-11" onClick={e.another} data-journey-again="">
            {tx('Weiteren Antrag stellen')}
          </Button>
        )}>
        {e.code ? <p className="text-sm">{tx('Dein Kürzel')}: <span className="rounded-md bg-muted px-2 py-0.5 font-mono font-semibold tracking-widest">{e.code}</span></p> : null}
      </SuccessCard>
    );
  } else if (W) {
    body = (
      <div className="flex flex-col gap-6">
        {displayBlocks('before')}
        <IntentWizardShell currentStep={W.step} onStepChange={W.go} forms={[e.form]} draftKey={W.draftKey} back={false} surface="plain">
          {W.steps.map((keys, i) => {
            const n = i + 1;
            const kind = W.kinds[i];
            const title = page.stepTitles[i] || tx('Angaben');
            const last = n === W.steps.length && !W.review;
            const next = page.stepTitles[i + 1] || (n === W.steps.length ? tx('Prüfen') : undefined);
            return (
              <WizardStep key={`step-${n}`} label={title}>
                <form
                  onSubmit={ev => {
                    if (last) { void e.send(ev); return; }
                    ev.preventDefault();
                    ev.currentTarget.querySelector<HTMLButtonElement>('[data-journey-next]')?.click();
                  }}
                  noValidate
                  className="flex flex-col gap-4"
                  data-entry-state="form"
                  data-entry-step={n}
                >
                  {kind === 'parent' && e.parent ? fieldGrid(keys, e.parent.form)
                    : kind === 'children' && e.children ? (
                      <>
                        <ListEntries list={e.children}>{fieldGrid(keys, e.children.form)}</ListEntries>
                        {e.childError ? <p role="alert" className="text-sm text-destructive">{e.childError}</p> : null}
                      </>
                    )
                    : kind === 'also' && e.also ? <ListEntries list={e.also}>{fieldGrid(keys, e.also.form)}</ListEntries>
                    : fieldGrid(keys)}
                  {last ? (
                    <>
                      {preview}
                      {sendBlock}
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                        <Button type="button" variant="ghost" className="min-h-11 gap-1.5" onClick={() => W.go(n - 1)} data-journey-back="">
                          <IconArrowLeft size={16} aria-hidden="true" />{tx('Zurück')}
                        </Button>
                        <Button type="submit" disabled={e.submit.submitting} className="min-h-11 w-full sm:w-auto" data-journey-confirm="">
                          {e.submit.submitting ? <IconLoader2 size={16} stroke={1.5} className="mr-2 animate-spin" aria-hidden="true" /> : null}
                          {e.submit.submitting ? tx('Wird gesendet …') : tx('Antrag senden')}
                        </Button>
                      </div>
                    </>
                  ) : (
                    <StepNav onNext={W.check} nextStepLabel={next} />
                  )}
                </form>
              </WizardStep>
            );
          })}
          {W.review ? (
            <WizardStep key="review" label={tx('Prüfen')}>
              <div className="flex flex-col gap-4">
                <SummaryStep
                  forms={e.parent ? [e.parent.form, e.form] : [e.form]}
                  submit={e.submit}
                  variants={[{ id: 'send', label: tx('Antrag absenden'), confirm: () => e.send() }]}
                  items={[
                    ...(e.children ? e.children.entries.map(en => ({ ...en.line, key: en.id, step: W.kinds.indexOf('children') + 1 })) : []),
                    ...(e.also ? e.also.entries.map(en => ({ ...en.line, key: en.id, step: W.kinds.indexOf('also') + 1 })) : []),
                  ]}
                >
                  {preview}
                </SummaryStep>
                {sendBlock}
              </div>
            </WizardStep>
          ) : null}
        </IntentWizardShell>
        {displayBlocks('after')}
      </div>
    );
  } else {
    body = null;
  }

  return (
    <PublicShell title={page.heading} description={page.lead || undefined}>
      {body}
    </PublicShell>
  );
}
