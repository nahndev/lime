export type ParsedTaskTitle = {
  title: string;
  deadline: Date | null;
};

const DAY_OFFSET = { today: 0, tomorrow: 1, yesterday: -1 } as const;

type TimeWord = keyof typeof DAY_OFFSET | 'now';

const START = '(?<![\\p{L}\\p{N}/:])';
const END = '(?![\\p{L}\\p{N}/:])';
const CONNECTOR = '(?:(?:at|on|by)\\s+)?';

const DATE_PATTERN = new RegExp(`${START}${CONNECTOR}(\\d{1,2})[/-](\\d{1,2})(?:[/-](\\d{4}|\\d{2}))?${END}`, 'iu');
const TIME_PATTERN = new RegExp(`${START}${CONNECTOR}(\\d{1,2})(?=:|\\s*(?:am|pm))(?::(\\d{2}))?\\s*(am|pm)?${END}`, 'iu');
const WORD_PATTERN = new RegExp(`${START}(today|tomorrow|yesterday|now)${END}`, 'iu');

function parseDate(match: RegExpExecArray, now: Date) {
  const day = Number(match[1]);
  const month = Number(match[2]) - 1;
  const year = match[3] ? Number(match[3].padStart(4, '20')) : now.getFullYear();
  const date = new Date(year, month, day);
  const isValid = date.getFullYear() === year && date.getMonth() === month && date.getDate() === day;
  return isValid ? date : null;
}

function parseTime(match: RegExpExecArray) {
  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  const meridiem = match[3]?.toLowerCase();

  if (meridiem && (hours < 1 || hours > 12)) return null;
  if (meridiem === 'pm' && hours < 12) hours += 12;
  if (meridiem === 'am' && hours === 12) hours = 0;

  return hours < 24 && minutes < 60 ? { hours, minutes } : null;
}

export function parseTaskTitle(input: string, now = new Date()): ParsedTaskTitle {
  let rest = input;
  const take = (pattern: RegExp) => {
    const match = pattern.exec(rest);
    if (match) rest = `${rest.slice(0, match.index)} ${rest.slice(match.index + match[0].length)}`;
    return match;
  };

  const dateMatch = take(DATE_PATTERN);
  const date = dateMatch && parseDate(dateMatch, now);
  const timeMatch = take(TIME_PATTERN);
  const time = timeMatch && parseTime(timeMatch);
  const wordMatch = take(WORD_PATTERN);
  const word = wordMatch && (wordMatch[1].toLowerCase() as TimeWord);

  const title = rest.replace(/\s+/g, ' ').trim();
  const hasMatch = Boolean(date || time || word);
  if (!hasMatch || !title) {
    return { title: input.trim(), deadline: null };
  }

  const deadline = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (date) {
    deadline.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
  } else if (word && word !== 'now') {
    deadline.setDate(deadline.getDate() + DAY_OFFSET[word]);
  }

  const { hours, minutes } = time ?? { hours: now.getHours(), minutes: now.getMinutes() };
  deadline.setHours(hours, minutes);

  return { title, deadline };
}
