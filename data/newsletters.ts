import 'server-only';
import fs from 'node:fs';
import path from 'node:path';

export type NewsletterEntry = {
  file: string;
  title: string;
  dateLabel?: string;
  datePublished?: string;
  pages?: number;
  summary?: string;
  highlights?: string[];
};

export type NewsletterIssue = NewsletterEntry & {
  href: string;
  sizeLabel: string;
};

const NEWSLETTERS_DIR = path.join(process.cwd(), 'public', 'newsletters');

// Listed newest first. Any unlisted PDF added to public/newsletters/ appears first
// automatically so a new upload is never hidden.
const newsletterEntries: NewsletterEntry[] = [
  {
    file: 'dlab-newsletter-dec-2026.pdf',
    title: 'UQ DLab 2026 Newsletter',
    dateLabel: 'December 2026',
    datePublished: '2026-12-01',
    pages: 6,
    summary:
      'Our 2026 annual update covering international conferences, two co-organised Dagstuhl seminars, research visits in Germany, international visitors to Brisbane, highlighted publications, and plans for 2027.',
    highlights: [
      'Conference presentations across ACM Web Science, ECIR, ICWSM, ACL, ACM HCOMP (Best Paper Honourable Mention for Bing Tuo), ACM SIGIR, IP&M, and ACM CIKM.',
      'Two co-organised Dagstuhl seminars on multimodal data quality and the role of responsible AI in combating misinformation.',
      'TUM-IAS Dieter Schwarz fellowship visits in Heilbronn, visits to GESIS and L3S, and 7 international visitors hosted in Brisbane.',
      'Highlighted 2026 publications in ACM TIST, HCOMP, and CIKM, plus upcoming 2027 work on AusPol Commons, Horizon Europe, and the DLab Visiting Students Scheme.',
    ],
  },
  {
    file: 'dlab-newsletter-dec-2025.pdf',
    title: 'UQ DLab 2025 Newsletter',
    dateLabel: 'December 2025',
    datePublished: '2025-12-01',
    pages: 4,
    summary:
      'Our inaugural research newsletter covering the launch of the ARC Future Fellowship project PBIAS, the TUM-IAS Dieter Schwarz fellowship, 2025 international conferences, visitors to Brisbane, and key publications.',
    highlights: [
      'Launch of the ARC Future Fellowship project PBIAS on bias management (2025–2028) and the TUM-IAS Dieter Schwarz fellowship on managing political bias in LLMs.',
      'Presentations at TheWebConf 2025 in Sydney (Best Paper Award at MM4SG for Stefano Civelli and Pietro Bernardelle), ICWSM in Copenhagen, SIGIR, SWIRL, and Dagstuhl.',
      'More than 10 international visitors from 7 countries hosted in Brisbane, plus collaboration with the University of Zurich on the Digital Deliberative Democracy project.',
      'Highlighted 2025 publications in TheWebConf, IP&M, and Computers in Human Behavior Reports, along with upcoming 2026 papers.',
    ],
  },
];

const formatFileSize = (bytes: number): string => {
  const megabytes = bytes / (1024 * 1024);
  if (megabytes >= 1) {
    return `${megabytes.toFixed(1)} MB`;
  }

  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

const titleFromFilename = (file: string): string => {
  const baseName = file.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ').trim();
  return baseName
    .split(/\s+/)
    .map((word) => {
      if (word.toLowerCase() === 'dlab') return 'DLab';
      if (word.toLowerCase() === 'uq') return 'UQ';
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
};

const toNewsletterIssue = (entry: NewsletterEntry): NewsletterIssue => {
  const fullPath = path.join(NEWSLETTERS_DIR, entry.file);

  if (!fs.existsSync(fullPath)) {
    throw new Error(`Newsletter PDF not found at public/newsletters/${entry.file}.`);
  }

  const { size } = fs.statSync(fullPath);

  return {
    ...entry,
    href: `/newsletters/${encodeURIComponent(entry.file)}`,
    sizeLabel: formatFileSize(size),
  };
};

const loadNewsletters = (): NewsletterIssue[] => {
  const listedFiles = new Set(newsletterEntries.map((entry) => entry.file));
  const filesOnDisk = fs
    .readdirSync(NEWSLETTERS_DIR)
    .filter((file) => path.extname(file).toLowerCase() === '.pdf');

  const unlistedEntries: NewsletterEntry[] = filesOnDisk
    .filter((file) => !listedFiles.has(file))
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
    .map((file) => ({
      file,
      title: titleFromFilename(file),
    }));

  return [...unlistedEntries, ...newsletterEntries].map(toNewsletterIssue);
};

export const newsletters: NewsletterIssue[] = loadNewsletters();
