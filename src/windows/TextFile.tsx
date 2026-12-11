import { WindowFrame } from '@/components/window/WindowFrame';
import { DocView } from '@/components/DocView';
import { useWindowStore } from '@/store/windows';

/** TextEdit: shows the `.txt` documents (projects, jobs, about…). */
export function TextFile() {
  const doc = useWindowStore((s) => s.windows.txtfile.data);
  return (
    <WindowFrame
      id="txtfile"
      label={doc?.name ?? 'Document'}
      title={doc?.name}
      className="h-[min(40rem,calc(100dvh-8rem))] w-xl"
      bodyClassName="relative"
    >
      {doc && (
        // Keyed by document so the scroll position resets when another file opens.
        <div key={`${doc.name}:${doc.title ?? ''}`} className="scroll-thin absolute inset-0 overflow-y-auto max-sm:static max-sm:h-full">
          <DocView doc={doc} />
        </div>
      )}
    </WindowFrame>
  );
}
