import { Fragment, type CSSProperties } from 'react';

/** Words rise and sharpen one after another. Pure CSS, so the text is there without JavaScript. */
export function SplitWords({ text }: { text: string }) {
  return text.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="word" style={{ '--i': i } as CSSProperties}>{word}</span>
    </Fragment>
  ));
}
