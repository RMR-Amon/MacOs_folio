import type { DocBlock, TextDocument } from '@/types';
import { ArrowUpRight, Info } from 'lucide-react';
import { cn } from '@/utils/cn';

function Block({ block }: { block: DocBlock }) {
  switch (block.type) {
    case 'heading':
      return <h3 className="mt-6 mb-2 text-[13px] font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400">{block.text}</h3>;
    case 'paragraph':
      return <p className="mb-3 text-[15px] leading-relaxed text-gray-700 dark:text-gray-300">{block.text}</p>;
    case 'list':
      return (
        <ul className="mb-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-gray-700 marker:text-gray-400 dark:text-gray-300">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case 'tags':
      return (
        <ul className="mb-3 flex flex-wrap gap-1.5">
          {block.items.map((item) => (
            <li key={item} className="doc-tag">
              {item}
            </li>
          ))}
        </ul>
      );
    case 'meta':
      return (
        <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 rounded-xl bg-gray-50 p-4 text-sm dark:bg-white/5">
          {block.items.map((m) => (
            <div key={m.label} className="contents">
              <dt className="text-gray-500 dark:text-gray-400">{m.label}</dt>
              <dd className="font-medium">{m.value}</dd>
            </div>
          ))}
        </dl>
      );
    case 'links':
      return (
        <div className="mt-6 flex flex-wrap gap-2">
          {block.items.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                l.primary
                  ? 'bg-[#0a84ff] text-white hover:bg-[#0071e3]'
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-white/15 dark:text-gray-200 dark:hover:bg-white/10',
              )}
            >
              {l.label}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ))}
        </div>
      );
    case 'note':
      return (
        <p className="my-4 flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm leading-relaxed text-amber-900 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-100">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{block.text}</span>
        </p>
      );
    case 'quote':
      return (
        <figure className="my-5 border-l-4 border-[#0a84ff] pl-4">
          <blockquote className="font-georama text-lg leading-snug italic">“{block.text}”</blockquote>
          {block.author && <figcaption className="mt-1.5 text-sm text-gray-500">— {block.author}</figcaption>}
        </figure>
      );
    case 'definitions':
      return (
        <dl className="mb-3 space-y-3.5">
          {block.items.map((d) => (
            <div key={d.term}>
              <dt className="font-semibold">{d.term}</dt>
              <dd className="text-[15px] leading-relaxed text-gray-600 dark:text-gray-400">{d.text}</dd>
            </div>
          ))}
        </dl>
      );
  }
}

/** A TextEdit-style rendering of a portfolio document. */
export function DocView({ doc, className }: { doc: TextDocument; className?: string }) {
  return (
    <article className={cn('px-7 pt-6 pb-8 max-sm:px-5', className)}>
      {doc.banner && (
        <img
          src={doc.banner.src}
          srcSet={doc.banner.srcSet}
          sizes="(max-width: 640px) 100vw, 36rem"
          alt={doc.banner.alt}
          className="mb-5 aspect-[16/10] w-full rounded-xl bg-gray-100 object-cover shadow-sm dark:bg-white/5"
        />
      )}
      {(doc.title || doc.avatar) && (
        <header className="mb-4 flex items-center gap-4">
          {doc.avatar && (
            <img
              src={doc.avatar.src}
              alt={doc.avatar.alt}
              className={cn(
                'size-16 shrink-0 bg-white object-cover',
                doc.avatar.shape === 'round' ? 'rounded-full object-[50%_20%]' : 'rounded-2xl border border-gray-200 object-contain p-1.5 dark:border-white/10',
              )}
            />
          )}
          <div className="min-w-0">
            {doc.title && <h1 className="text-2xl leading-tight font-bold tracking-tight">{doc.title}</h1>}
            {doc.subtitle && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{doc.subtitle}</p>}
          </div>
        </header>
      )}
      {doc.blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </article>
  );
}
