import { useMemo, useState } from 'react';
import { IconInbox, IconUsers, IconUserCheck, IconEye, IconUserPlus, IconPlus } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor, countOf } from '@/config/plan';
import type { Mitgliedsantraege } from '@/types/app';
import { LOOKUP_OPTIONS } from '@/types/app';
import { formatDate, formatCurrency, lookupKey } from '@/lib/formatters';
import { tx, appLabel } from '@/i18n';
import { useClock, gruss, namen, undoToast } from '@/lib/polish';
import { Button } from '@/components/ui/button';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { KanbanWidget, type KanbanCard, type KanbanColumn, type KanbanTone } from '@/components/widgets/KanbanWidget';
import { ChartWidget, type ChartRow } from '@/components/widgets/ChartWidget';

type StatusFilter = 'eingegangen' | 'in_pruefung' | 'aktiv';

function fullName(r: { fields: { vorname?: string; nachname?: string } }): string {
  return `${r.fields.vorname ?? ''} ${r.fields.nachname ?? ''}`.trim();
}

// Jahresbeitrag inkl. Spende: gespeicherter Wert, sonst aus Art + Betrag errechnet.
function beitragOf(r: Mitgliedsantraege): number {
  if (typeof r.fields.jahresbeitrag === 'number') return r.fields.jahresbeitrag;
  const art = lookupKey(r.fields.mitgliedsart);
  const basis = art === 'einzelmitglied' ? 60 : art === 'ermaessigt' ? 30 : art === 'familie' ? 90 : art === 'foerdermitglied' ? (r.fields.foerderbetrag ?? 100) : 0;
  return basis + (r.fields.spende ?? 0);
}

function nextStatus(r: Mitgliedsantraege): string | null {
  const s = lookupKey(r.fields.status) ?? 'eingegangen';
  if (s === 'eingegangen') return 'in_pruefung';
  if (s === 'in_pruefung') return 'aktiv';
  return null;
}

function toneForStatus(s: string): KanbanTone {
  if (s === 'eingegangen') return 'warning';
  if (s === 'in_pruefung') return 'primary';
  if (s === 'aktiv') return 'success';
  return 'default';
}

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { mitgliedsantraege, familienmitglieder } = data;
  const clock = useClock();
  const [filter, setFilter] = useState<StatusFilter | null>(null);

  // Ein Schritt weiter: der Status gehört dem Ablauf — die Aktion öffnet ihn.
  const advanceFor = (r: Mitgliedsantraege) => {
    const next = nextStatus(r);
    return next ? flowActionFor('mitgliedsantraege', 'status', r.record_id, next) : null;
  };

  const crud = useEntityCrud(data, {
    footer: top => {
      if (top.type === 'mitgliedsantraege') {
        const go = advanceFor(top.record);
        const next = nextStatus(top.record);
        if (!go || !next) return undefined;
        return { label: next === 'aktiv' ? tx('Antrag annehmen') : tx('Prüfung starten'), onClick: () => { go(); } };
      }
      if (top.type === 'familienmitglieder') {
        const go = top.record.fields.als_mitglied_angelegt ? null : flowActionFor('familienmitglieder', 'als_mitglied_angelegt', top.record.record_id, 'true');
        return go ? { label: tx('Als Mitglied übernehmen'), onClick: () => { go(); } } : undefined;
      }
      return undefined;
    },
  });
  const enrichedFamilienmitglieder = crud.enriched.familienmitglieder;

  const statusOf = (r: Mitgliedsantraege) => lookupKey(r.fields.status) ?? 'eingegangen';
  const neu = mitgliedsantraege.filter(r => statusOf(r) === 'eingegangen');
  const pruefung = mitgliedsantraege.filter(r => statusOf(r) === 'in_pruefung');
  const aktiv = mitgliedsantraege.filter(r => statusOf(r) === 'aktiv');
  const offeneFamilie = enrichedFamilienmitglieder.filter(f => !f.fields.als_mitglied_angelegt);
  const offenSorted = useMemo(
    () => [...neu, ...pruefung].sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? '')),
    [neu, pruefung],
  );
  const beitragAktiv = aktiv.reduce((s, r) => s + beitragOf(r), 0);

  const COLUMNS = useMemo<KanbanColumn[]>(
    () => (LOOKUP_OPTIONS['mitgliedsantraege']?.['status'] ?? []).map(o => ({ key: o.key, label: o.label })),
    [],
  );

  const cards = useMemo<KanbanCard[]>(
    () =>
      mitgliedsantraege
        .filter(r => !filter || statusOf(r) === filter)
        .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
        .map(r => {
          const s = statusOf(r);
          return {
            id: `antrag:${r.record_id}`,
            column: s,
            title: fullName(r) || '—',
            subtitle: `${r.fields.mitgliedsart?.label?.replace(/ \(.*\)$/, '') ?? ''} · ${formatCurrency(beitragOf(r))}`,
            tone: toneForStatus(s),
          };
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mitgliedsantraege, filter],
  );

  const chartRows = useMemo<ChartRow<Mitgliedsantraege>[]>(
    () => aktiv.map(r => ({ id: `antrag:${r.record_id}`, data: r })),
    [aktiv],
  );

  const toggle = (f: StatusFilter) => setFilter(cur => (cur === f ? null : f));

  const context = (() => {
    if (neu.length > 0) {
      const n = namen(neu.map(r => r.fields.vorname ?? ''));
      return neu.length === 1
        ? tx`${n} wartet auf die erste Prüfung.`
        : tx`${n} warten auf die erste Prüfung.`;
    }
    if (pruefung.length > 0) return tx`${namen(pruefung.map(r => r.fields.vorname ?? ''))} ist bzw. sind gerade in Prüfung.`;
    if (offeneFamilie.length > 0) return tx`${namen(offeneFamilie.map(f => f.fields.vorname ?? ''))} muss noch als eigenes Mitglied angelegt werden.`;
    return tx`Alle Anträge sind bearbeitet — ${countOf('mitgliedsantraege', aktiv.length, appLabel('mitgliedsantraege'))} aktiv.`;
  })();

  const antragById = (id: string) => mitgliedsantraege.find(r => r.record_id === id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{context}</p>
        </div>
        {crud.mitgliedsantraege.canWrite && (
          <Button onClick={() => crud.mitgliedsantraege.openCreate({ status: 'eingegangen' })}>
            <IconPlus size={16} className="shrink-0" />
            <span>{tx('Antrag erfassen')}</span>
          </Button>
        )}
      </div>

      <DashboardGrid
        variant="wide"
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Neu eingegangen')}
              value={neu.length}
              icon={<IconInbox size={18} className="text-muted-foreground" />}
              tone={neu.length > 0 ? 'warning' : 'default'}
              onClick={() => toggle('eingegangen')}
              active={filter === 'eingegangen'}
            />
            <StatStripItem
              title={tx('In Prüfung')}
              value={pruefung.length}
              icon={<IconEye size={18} className="text-muted-foreground" />}
              onClick={() => toggle('in_pruefung')}
              active={filter === 'in_pruefung'}
            />
            <StatStripItem
              title={tx('Aktive Mitglieder')}
              value={aktiv.length}
              icon={<IconUserCheck size={18} className="text-muted-foreground" />}
              onClick={() => toggle('aktiv')}
              active={filter === 'aktiv'}
            />
            <StatStripItem
              title={tx('Beiträge aktiv / Jahr')}
              value={formatCurrency(beitragAktiv)}
              icon={<IconUsers size={18} className="text-muted-foreground" />}
            />
          </StatStrip>
        }
        primary={
          <KanbanWidget
            cards={cards}
            columns={COLUMNS}
            defaultCollapsed={['abgelehnt', 'gekuendigt']}
            onCardClick={card => {
              const r = antragById(card.id.split(':')[1] ?? '');
              if (r) crud.mitgliedsantraege.openDetail(r);
            }}
            onCardMove={(cardId, col) => {
              const id = cardId.split(':')[1] ?? '';
              const go = flowActionFor('mitgliedsantraege', 'status', id, col);
              if (go) { go(); undoToast(tx('Status wird im Ablauf gesetzt')); }
              return tx('Im Ablauf bestätigen');
            }}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Wartet am längsten')}
              icon={<IconInbox size={16} />}
              items={offenSorted.map(r => {
                const go = advanceFor(r);
                const s = statusOf(r);
                return {
                  id: r.record_id,
                  title: fullName(r),
                  secondLine: (
                    <>
                      <span className={s === 'eingegangen' ? 'font-medium text-amber-600' : 'font-medium text-primary'}>
                        {s === 'eingegangen' ? tx('Eingegangen') : tx('In Prüfung')}
                      </span>
                      <span className="text-muted-foreground"> · {formatDate(r.created_at)} · {formatCurrency(beitragOf(r))}</span>
                    </>
                  ),
                  action: go ? { label: s === 'eingegangen' ? tx('Prüfen') : tx('Annehmen'), onClick: go } : undefined,
                };
              })}
              onItemClick={id => { const r = antragById(id); if (r) crud.mitgliedsantraege.openDetail(r); }}
              empty={{ text: tx('Keine offenen Anträge — alles bearbeitet.') }}
            />
            <WorkList
              title={tx('Familienmitglieder ohne Mitgliedschaft')}
              icon={<IconUserPlus size={16} />}
              items={offeneFamilie.map(f => {
                const go = flowActionFor('familienmitglieder', 'als_mitglied_angelegt', f.record_id, 'true');
                return {
                  id: f.record_id,
                  title: fullName(f),
                  secondLine: (
                    <span className="text-muted-foreground">
                      {tx`bei ${f.hauptmitgliedName}`}{f.fields.geburtsdatum ? ` · ${formatDate(f.fields.geburtsdatum)}` : ''}
                    </span>
                  ),
                  action: go ? { label: tx('Übernehmen'), onClick: go } : undefined,
                };
              })}
              onItemClick={id => { const f = familienmitglieder.find(x => x.record_id === id); if (f) crud.familienmitglieder.openDetail(f); }}
              empty={{ text: tx('Alle Familienmitglieder sind als Mitglieder angelegt.') }}
            />
            <ChartWidget<Mitgliedsantraege>
              title={tx('Aktive Mitglieder je Mitgliedsart')}
              rows={chartRows}
              dimension={{ kind: 'category', accessor: r => r.data.fields.mitgliedsart, label: tx('Mitgliedsart') }}
            />
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
