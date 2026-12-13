import { EXAM_QUESTIONS } from '../data/questions';

export type TicketAnchor = 'prerequisites' | 'traps' | `section-${number}`;

export type GuideLocation =
  | { section: 'questions'; id: number; anchor?: TicketAnchor; review?: boolean }
  | { section: 'lab' | 'quiz' };

export function guideHash(location: GuideLocation) {
  if (location.section !== 'questions') return `#${location.section}`;
  if (location.review) return `#review-${location.id}`;
  return `#ticket-${location.id}${location.anchor ? `-${location.anchor}` : ''}`;
}

export function readGuideLocation(hash: string): GuideLocation {
  if (hash === '#lab' || hash === '#quiz') return { section: hash === '#lab' ? 'lab' : 'quiz' };

  const match = /^#(ticket|review)-([1-9]\d*)(?:-(prerequisites|traps|section-[1-9]\d*))?$/.exec(hash);
  const ticket = match && EXAM_QUESTIONS.find((item) => item.id === Number(match[2]));
  if (!ticket) return { section: 'questions', id: 1 };
  if (match[1] === 'review') return { section: 'questions', id: ticket.id, review: true };

  const anchor = match[3] as TicketAnchor | undefined;
  if (
    (anchor === 'prerequisites' && ticket.prerequisites.length > 0) ||
    (anchor === 'traps' && ticket.traps.length > 0) ||
    (anchor?.startsWith('section-') && Number(anchor.slice(8)) <= ticket.sections.length)
  ) {
    return { section: 'questions', id: ticket.id, anchor };
  }
  return { section: 'questions', id: ticket.id };
}
