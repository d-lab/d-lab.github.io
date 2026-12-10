import Link from 'next/link';
import { Download, ExternalLink } from 'lucide-react';
import { CollectionPage } from '@/components/PageFrame';
import StructuredData from '@/components/StructuredData';
import { newsletters } from '@/data/newsletters';
import { absoluteUrl, canonicalUrl, createPageMetadata, organizationId, siteName } from '@/lib/site';
import { withBasePath } from '@/lib/withBasePath';

const description =
  'Annual research newsletters from DLab at The University of Queensland covering our projects, publications, international visits, and events.';

export const metadata = createPageMetadata({
  title: 'Newsletters',
  description,
  path: '/newsletters/',
});

export default function NewslettersPage() {
  return (
    <CollectionPage
      eyebrow="Annual updates"
      title="Newsletters"
      description="Periodic research newsletters from DLab covering our projects, publications, international visits, and events."
    >
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${siteName} Newsletters`,
          description,
          url: canonicalUrl('/newsletters/'),
          about: { '@id': organizationId },
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: newsletters.map((issue, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              item: {
                '@type': 'DigitalDocument',
                name: issue.title,
                description: issue.summary,
                url: absoluteUrl(issue.href),
                datePublished: issue.datePublished,
                encodingFormat: 'application/pdf',
                publisher: { '@id': organizationId },
                inLanguage: 'en',
              },
            })),
          },
        }}
      />

      <ol role="list" className="divide-y divide-border border-y border-border">
        {newsletters.map((issue) => {
          const href = withBasePath(issue.href);
          const metadataParts = [
            'PDF',
            issue.pages ? `${issue.pages} pages` : null,
            issue.sizeLabel,
          ].filter(Boolean);

          return (
            <li key={issue.file}>
              <article className="grid gap-4 py-10 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10">
                <div>
                  {issue.dateLabel ? (
                    <p className="font-mono text-sm text-accent">
                      {issue.datePublished ? (
                        <time dateTime={issue.datePublished}>{issue.dateLabel}</time>
                      ) : (
                        issue.dateLabel
                      )}
                    </p>
                  ) : null}
                  <p className={`${issue.dateLabel ? 'mt-2 ' : ''}font-mono text-sm text-muted`}>
                    {metadataParts.join(' · ')}
                  </p>
                </div>

                <div className="max-w-[65ch]">
                  <h2 className="text-2xl font-semibold tracking-tight text-foreground">{issue.title}</h2>

                  {issue.summary ? (
                    <p className="mt-3 leading-7 text-muted">{issue.summary}</p>
                  ) : null}

                  {issue.highlights && issue.highlights.length > 0 ? (
                    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-foreground marker:text-muted">
                      {issue.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={href}
                      download={issue.file}
                      className="inline-flex min-h-11 items-center gap-2 rounded-md bg-foreground px-4 text-sm font-semibold text-background transition-opacity duration-150 hover:opacity-90"
                    >
                      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Download PDF
                      <span className="sr-only">
                        {' '}
                        — {issue.title} ({issue.sizeLabel})
                      </span>
                    </a>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border-strong px-4 text-sm font-semibold text-foreground transition-colors duration-150 hover:border-foreground"
                    >
                      Open PDF
                      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="sr-only">
                        {' '}
                        — {issue.title} (opens in a new tab)
                      </span>
                    </a>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      <p className="mt-10 text-sm leading-6 text-muted">
        For conference reports and lab reflections between issues, read the{' '}
        <Link href="/blog/" className="text-link font-medium">
          DLab blog
        </Link>
        .
      </p>
    </CollectionPage>
  );
}
