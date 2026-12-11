import { Finder } from './Finder';
import { Safari } from './Safari';
import { Photos } from './Photos';
import { Contact } from './Contact';
import { Terminal } from './Terminal';
import { Resume } from './Resume';
import { TextFile } from './TextFile';
import { ImageFile } from './ImageFile';
import { AboutWindow } from './About';

/** Every window of the desktop. Each one mounts the first time it opens. */
export function Windows() {
  return (
    <>
      <Finder />
      <Safari />
      <Photos />
      <Contact />
      <Terminal />
      <Resume />
      <TextFile />
      <ImageFile />
      <AboutWindow />
    </>
  );
}
