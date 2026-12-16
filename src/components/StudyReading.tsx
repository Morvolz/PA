import katex from 'katex';

const mathDelimiters = /(\\\([^\n]*?\\\)|\\\[[^\n]*?\\\])/u;
const sentenceBreak = /(?<!см\.)(?<=[.!?]) (?=[А-ЯЁ])/u;
const listMarker = /^(\d+[.)]|[•–-])\s+/u;
const emphasis = /(Открытый ключ:|Секретный ключ:|расширенным алгоритмом Евклида|факторизации Ферма|метод Полларда|показатель Кармайкла|атака Винера)/u;

function splitLead(text: string, separator = ': ') {
  let offset = 0;
  for (const [partIndex, part] of text.split(mathDelimiters).entries()) {
    const index = partIndex % 2 === 0 ? part.indexOf(separator) : -1;
    if (index !== -1) {
      const boundary = offset + index + separator.length;
      return [text.slice(0, boundary).trimEnd(), text.slice(boundary)];
    }
    offset += part.length;
  }
  return [text, ''];
}

function Emphasis({ text }: { text: string }) {
  return text.split(emphasis).map((part, index) => index % 2 === 0
    ? part
    : <strong key={index} className="font-semibold">{part}</strong>);
}

export function StudyText({ text }: { text: string }) {
  return text.split(mathDelimiters).map((part, index) => {
    if (index % 2 === 0) return <Emphasis key={index} text={part} />;

    const displayMode = part.startsWith('\\[');
    return (
      <span
        key={index}
        className={displayMode ? 'study-display-math' : undefined}
        tabIndex={displayMode ? 0 : undefined}
        dangerouslySetInnerHTML={{ __html: katex.renderToString(part.slice(2, -2), { displayMode }) }}
      />
    );
  });
}

function paragraphs(line: string) {
  if (line.length < 210) return [line];

  const sentences = line.split(mathDelimiters).reduce<string[]>((result, part, index) => {
    const pieces = index % 2 === 0 ? part.split(sentenceBreak) : [part];
    result[result.length - 1] += pieces[0];
    result.push(...pieces.slice(1));
    return result;
  }, ['']);
  return sentences.reduce<string[]>((result, sentence) => {
    const previous = result.at(-1);
    if (previous && previous.length + sentence.length < 210) result[result.length - 1] += ` ${sentence}`;
    else result.push(sentence);
    return result;
  }, []);
}

export function StudyParagraphs({ text }: { text: string }) {
  const blocks: { kind: 'p' | 'ul' | 'ol'; lines: string[]; start?: number }[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const marker = listMarker.exec(line);
    if (!marker) {
      for (const paragraph of paragraphs(line)) blocks.push({ kind: 'p', lines: [paragraph] });
      continue;
    }
    const number = Number.parseInt(marker[1], 10);
    const kind = Number.isNaN(number) ? 'ul' : 'ol';
    const entry = line.slice(marker[0].length);
    const previous = blocks.at(-1);
    if (previous?.kind === kind && (kind === 'ul' || previous.start! + previous.lines.length === number)) {
      previous.lines.push(entry);
    } else {
      blocks.push({ kind, lines: [entry], start: kind === 'ol' ? number : undefined });
    }
  }
  return (
    <div className="min-w-0 space-y-2.5">
      {blocks.map(({ kind: Tag, lines, start }, index) => (
        Tag === 'p'
          ? <p key={index}><StudyText text={lines[0]} /></p>
          : <Tag key={index} start={start} className={`space-y-1.5 pl-5 ${Tag === 'ul' ? 'list-disc' : 'list-decimal'}`}>
              {lines.map((line, itemIndex) => <li key={itemIndex}><StudyText text={line} /></li>)}
            </Tag>
      ))}
    </div>
  );
}

export function StudySummaryPoint({ text }: { text: string }) {
  const [lead, rest] = splitLead(text);
  if (!rest || lead.length > 78) return <StudyParagraphs text={text} />;
  return (
    <>
      <strong className="block font-semibold text-slate-950"><StudyText text={lead} /></strong>
      <StudyParagraphs text={rest} />
    </>
  );
}

export function StudyAnswerBody({ body }: { body: string }) {
  if (body.startsWith('1) ')) {
    return (
      <ol role="list" className="divide-y divide-slate-200 rounded-lg border border-slate-200">
        {body.split(/\n(?=\d+\) )/u).map((line) => {
          const numberEnd = line.indexOf(' ');
          const entry = line.slice(numberEnd + 1);
          const [title, reason] = splitLead(entry);
          const hasHeading = reason && title.length <= 110 && !title.includes('\n');
          return (
            <li key={line} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-2 p-3 sm:p-4">
              <span aria-hidden="true" className="min-w-7 rounded bg-slate-100 px-1 text-center text-sm font-semibold tabular-nums text-slate-700">
                {line.slice(0, numberEnd)}
              </span>
              {hasHeading && <h3 className="text-base font-semibold leading-snug text-slate-950"><StudyText text={title} /></h3>}
              <div className={`min-w-0 ${hasHeading ? 'col-span-2 sm:col-start-2 sm:col-span-1' : ''}`}>
                <StudyParagraphs text={hasHeading ? reason : entry} />
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  const bulletSections = body.split(/\n(?=• )/u).map((line) => splitLead(line.replace(/^• /u, '')));
  if (!body.startsWith('• ') || bulletSections.some(([lead, rest]) => !rest || lead.length > 64 || lead.includes('\n'))) {
    return <StudyParagraphs text={body} />;
  }

  return (
    <div className="space-y-4">
      {bulletSections.map(([title, description]) => {
        const [first, ...rest] = description.split(/\n|(?<!см\.)(?<=[.!?]) (?=[А-ЯЁ])/u);
        return (
          <div key={title} className="border-l-2 border-slate-200 pl-3 sm:pl-4">
            <h3 className="mb-1.5 font-semibold text-slate-950"><StudyText text={title} /></h3>
            {first.startsWith('1) ') ? (
              <>
                <ol role="list" className="space-y-2">
                  {first.split(/(?<=;) (?=\d\) )/u).map((step) => (
                    <li key={step}><StudyText text={step} /></li>
                  ))}
                </ol>
                <div className="mt-3 space-y-1.5 border-t border-slate-200 pt-2">
                  {rest.map((key) => <p key={key}><StudyText text={key} /></p>)}
                </div>
              </>
            ) : (
              <StudyParagraphs text={description} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function StudyIntuition({ text }: { text: string }) {
  if (!text.includes(' → ') || !text.includes('\n• ') || text.startsWith('• ')) return <StudyParagraphs text={text} />;

  const [intro, ...points] = text.split('\n• ');
  return (
    <>
      <p><StudyText text={intro} /></p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-emerald-700">
        {points.map((point) => {
          const [cause, effect] = splitLead(point, ' → ');
          return (
            <li key={point}>
              <strong className="font-semibold"><StudyText text={cause} /></strong> <StudyText text={effect} />
            </li>
          );
        })}
      </ul>
    </>
  );
}
