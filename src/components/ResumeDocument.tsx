import type { ReactNode } from 'react';
import { profile } from '@/data/profile';
import { contacts } from '@/data/contacts';
import { about } from '@/data/about';
import { experience } from '@/data/experience';
import { education } from '@/data/education';
import { projects, categoryLabel } from '@/data/projects';
import { skillGroups, techs } from '@/data/skills';
import { avatar } from '@/data/photos';
import { jobDuration, withAge } from '@/data/documents';
import { formatPeriod } from '@/utils/date';
import { hostOf } from '@/utils/skills';
import { cn } from '@/utils/cn';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 break-inside-avoid-page">
      <h2 className="mb-2.5 border-b border-gray-200 pb-1 text-[11px] font-bold tracking-[0.14em] text-[#0a6cdf] uppercase">{title}</h2>
      {children}
    </section>
  );
}

/**
 * The résumé, generated from the same data as the rest of the site. Shown in
 * the Resume window and printed (Save as PDF) from a hidden copy.
 */
export function ResumeDocument({ className, eager = false }: { className?: string; eager?: boolean }) {
  const featured = projects.filter((p) => p.featured);
  const links = [
    ...contacts.map((c) => ({ label: c.value, href: c.href })),
    { label: `github.com/${profile.github.username}`, href: profile.github.url },
  ];

  return (
    <article
      className={cn('mx-auto w-full max-w-[210mm] bg-white px-10 py-9 text-[12.5px] leading-relaxed text-gray-800 [print-color-adjust:exact] max-sm:px-5 max-sm:py-6', className)}
    >
      <header className="flex items-center justify-between gap-6">
        <div className="min-w-0">
          <h1 className="text-[28px] leading-tight font-bold tracking-tight text-gray-900">{profile.fullName}</h1>
          <p className="mt-0.5 text-[15px] font-semibold text-[#0a6cdf]">{profile.role}</p>
          <p className="text-gray-500">{profile.location}</p>
        </div>
        <img
          src={avatar.thumb}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          className="size-20 shrink-0 rounded-full object-cover max-sm:size-16"
          style={{ objectPosition: avatar.position }}
        />
      </header>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-0.5 text-[12px] text-gray-600">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} className="hover:text-[#0a6cdf] hover:underline">
              {l.label}
            </a>
          </li>
        ))}
      </ul>

      <Section title="Profile">
        <p>{withAge(about.paragraphs[0])}</p>
      </Section>

      <Section title="Experience">
        <ul className="space-y-2.5">
          {[...experience].reverse().map((e) => (
            <li key={e.id} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="font-semibold text-gray-900">
                  {e.position} · {e.company}
                </h3>
                <span className="text-[11.5px] text-gray-500">
                  {formatPeriod(e.start, e.end)} · {jobDuration(e)}
                </span>
              </div>
              <p className="text-gray-600">
                {e.companyInfo.industry}
                {e.location ? ` · ${e.location}` : ''}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Selected projects">
        <ul className="space-y-2.5">
          {featured.map((p) => (
            <li key={p.slug} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="font-semibold text-gray-900">
                  {p.title} <span className="font-normal text-gray-500">· {categoryLabel[p.category]}, {p.year}</span>
                </h3>
                {p.demo && (
                  <a href={p.demo} className="text-[11.5px] text-[#0a6cdf] hover:underline">
                    {hostOf(p.demo)}
                  </a>
                )}
              </div>
              <p className="text-gray-700">{p.short}</p>
              <p className="text-[11.5px] text-gray-500">{p.stack.map((id) => techs[id].name).join(' · ')}</p>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11.5px] text-gray-500">
          {projects.length} projects in total — all on {`github.com/${profile.github.username}`}.
        </p>
      </Section>

      <Section title="Skills">
        <dl className="space-y-1">
          {skillGroups.map((g) => (
            <div key={g.id} className="grid grid-cols-[9.5rem_1fr] gap-3 max-sm:grid-cols-1 max-sm:gap-0">
              <dt className="font-semibold text-gray-900">{g.title}</dt>
              <dd className="text-gray-700">{g.items.map((id) => techs[id].name).join(', ')}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Education">
        <ul className="space-y-2.5">
          {[...education].reverse().map((ed) => (
            <li key={ed.id} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="font-semibold text-gray-900">
                  {ed.institution} · <span className="font-normal">{ed.program}</span>
                </h3>
                <span className="text-[11.5px] text-gray-500">{[ed.period, ed.duration].filter(Boolean).join(' · ')}</span>
              </div>
              <p className="text-gray-600">{ed.summary}</p>
            </li>
          ))}
        </ul>
      </Section>
    </article>
  );
}
