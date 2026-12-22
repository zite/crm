import { ArrowRight, CalendarBlank, ClipboardText, EnvelopeSimple, FileText } from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { getPublicDirectory } from '../functions/getPublicDirectory.functions';
import { useOrg } from '../lib/org';
import { Card, Loading, Masthead, Page } from '../ui/kit';

/**
 * Where someone lands without a specific link: the organization's live forms
 * and meeting links, so the bare URL is a useful page rather than a dead end.
 */
export default function HomePage() {
  const org = useOrg();
  const dir = useQuery({ queryKey: ['directory'], queryFn: () => getPublicDirectory({ data: {} }) });

  if (org.isPending || dir.isPending) return <Loading />;
  const name = org.data?.organizationName || 'Welcome';
  const { forms = [], meetings = [], sampleQuote = null } = dir.data ?? {};

  if (!meetings.length && !forms.length && !sampleQuote) {
    return (
      <Page>
        <Masthead name={name} logoUrl={org.data?.logoUrl}>Get in touch</Masthead>
        <Card className="text-center">
          <EnvelopeSimple size={24} weight="duotone" className="mx-auto text-ink-2" />
          <h1 className="mt-3 font-display text-display-sm text-ink">Nothing published yet</h1>
          <p className="mt-2 text-body text-ink-2">If someone sent you a link, open that one instead.</p>
          <p className="mt-4 text-meta text-ink-3">Web forms and meeting links published in the CRM show up here.</p>
        </Card>
      </Page>
    );
  }

  return (
    <Page>
      <Masthead name={name} logoUrl={org.data?.logoUrl}>Get in touch</Masthead>
      <h1 className="font-display text-display-sm text-ink">How can we help?</h1>
      <p className="mt-2 text-body text-ink-2">Send us a message or pick a time to talk.</p>

      <div className="mt-7 flex flex-col gap-6">
        {meetings.length > 0 && (
          <Section title="Book a meeting">
            {meetings.map(m => (
              <Row key={m.slug} to={`/m/${m.slug}`} icon={<CalendarBlank size={20} weight="duotone" />} title={m.name} meta={m.durationMinutes ? `${m.durationMinutes} min` : undefined} />
            ))}
          </Section>
        )}
        {forms.length > 0 && (
          <Section title="Send us a message">
            {forms.map(f => (
              <Row key={f.slug} to={`/f/${f.slug}`} icon={<ClipboardText size={20} weight="duotone" />} title={f.name} />
            ))}
          </Section>
        )}
        {sampleQuote && (
          <Section title="Sample quote" note="Buyers open their quote from a private emailed link. Here's what one looks like.">
            <Row to={`/q/${sampleQuote.token}`} icon={<FileText size={20} weight="duotone" />} title={sampleQuote.title} meta="Read, accept or decline" />
          </Section>
        )}
      </div>
    </Page>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-ui font-semibold text-ink-2">{title}</h2>
      {note && <p className="-mt-1 mb-2 text-meta text-ink-3">{note}</p>}
      <Card padded={false} className="divide-y divide-line overflow-hidden">{children}</Card>
    </section>
  );
}

function Row({ to, icon, title, meta }: { to: string; icon: ReactNode; title: string; meta?: string }) {
  return (
    <Link to={to as never} className="group flex items-center gap-4 px-5 py-4 transition hover:bg-hover">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-body font-medium text-ink">{title}</span>
        {meta && <span className="block truncate text-meta text-ink-3">{meta}</span>}
      </span>
      <ArrowRight size={18} className="text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-ink" />
    </Link>
  );
}
