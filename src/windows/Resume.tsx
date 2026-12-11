import { Download } from 'lucide-react';
import { WindowFrame } from '@/components/window/WindowFrame';
import { ResumeDocument } from '@/components/ResumeDocument';
import { profile } from '@/data/profile';
import { downloadResume } from '@/lib/actions';

/** Preview of Resume.pdf with a download button. */
export function Resume() {
  const label = profile.cv.url ? 'Download PDF' : 'Save as PDF';
  const download = (
    <button type="button" className="tb-btn ml-auto" aria-label={label} title={label} onClick={downloadResume}>
      <Download className="size-[18px]" />
    </button>
  );

  return (
    <WindowFrame
      id="resume"
      label="Resume"
      title="Resume.pdf"
      toolbar={download}
      mobileToolbar={download}
      className="h-[min(46rem,calc(100dvh-8rem))] w-[46rem]"
      bodyClassName="scroll-thin overflow-y-auto bg-gray-200/70 dark:bg-black/30"
    >
      <div className="p-6 max-sm:p-3">
        <ResumeDocument className="rounded-sm shadow-xl" />
      </div>
    </WindowFrame>
  );
}
