import { TodoItem, ParseResult, AddTaskInput, KnownTokens } from '../types/todo';

function uuidv4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}
import { resolveNaturalLanguageInput } from './chrono';
import { format } from 'date-fns';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PRIORITY_RE = /^\(([A-Z])\)$/;
const EXT_RE = /^([A-Za-z][A-Za-z0-9_-]*):([\S]+)$/;

export function parseLine(line: string, lineIndex: number): TodoItem {
  let rest = line;
  let completed = false;
  let completedDate: string | undefined;
  let priority: TodoItem['priority'];
  let creationDate: string | undefined;
  const projects: string[] = [];
  const contexts: string[] = [];
  const extensions: Record<string, string> = {};
  const bodyParts: string[] = [];

  // 1. Completion marker
  if (rest.startsWith('x ')) {
    completed = true;
    rest = rest.slice(2);
  }

  const tokens = rest.split(' ');
  let i = 0;

  // 2. Priority (only for incomplete items, but spec allows it before first date)
  if (!completed && tokens[i] && PRIORITY_RE.test(tokens[i])) {
    priority = tokens[i].slice(1, 2) as TodoItem['priority'];
    i++;
  }

  // 3. Completion date (only valid when completed)
  if (completed && tokens[i] && DATE_RE.test(tokens[i])) {
    completedDate = tokens[i];
    i++;
  }

  // 4. Creation date
  if (tokens[i] && DATE_RE.test(tokens[i])) {
    creationDate = tokens[i];
    i++;
  }

  // 5. Body tokens
  for (; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.startsWith('+') && t.length > 1) {
      projects.push(t.slice(1));
    } else if (t.startsWith('@') && t.length > 1) {
      contexts.push(t.slice(1));
    } else {
      const extMatch = EXT_RE.exec(t);
      if (extMatch) {
        extensions[extMatch[1]] = extMatch[2];
      } else {
        bodyParts.push(t);
      }
    }
  }

  const id = extensions['id'] || uuidv4();
  extensions['id'] = id;

  return {
    id,
    raw: line,
    completed,
    completedDate,
    priority,
    creationDate,
    text: bodyParts.join(' '),
    projects,
    contexts,
    due: extensions['due'],
    threshold: extensions['t'],
    recurrence: extensions['rec'],
    extensions,
    lineIndex,
  };
}

export function serializeLine(item: TodoItem): string {
  const parts: string[] = [];

  if (item.completed) {
    parts.push('x');
    if (item.completedDate) parts.push(item.completedDate);
  } else if (item.priority) {
    parts.push(`(${item.priority})`);
  }

  if (item.creationDate) parts.push(item.creationDate);

  parts.push(item.text);

  for (const p of item.projects) parts.push(`+${p}`);
  for (const c of item.contexts) parts.push(`@${c}`);

  const skipKeys = new Set(['due', 't', 'rec', 'id']);
  if (item.due) parts.push(`due:${item.due}`);
  if (item.threshold) parts.push(`t:${item.threshold}`);
  if (item.recurrence) parts.push(`rec:${item.recurrence}`);

  for (const [k, v] of Object.entries(item.extensions)) {
    if (!skipKeys.has(k)) parts.push(`${k}:${v}`);
  }

  parts.push(`id:${item.id}`);

  return parts.join(' ');
}

export function parseTodoFile(fileContent: string): ParseResult {
  const rawLines = fileContent.split('\n');
  // Remove trailing empty line from split
  if (rawLines[rawLines.length - 1] === '') rawLines.pop();

  const items: TodoItem[] = [];
  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    if (line.trim() === '') continue;
    items.push(parseLine(line, i));
  }

  return { items, rawLines };
}

export function serializeTodoFile(items: TodoItem[], rawLines: string[]): string {
  const lineMap = new Map<number, TodoItem>();
  for (const item of items) lineMap.set(item.lineIndex, item);

  const output: string[] = [];
  const usedIndices = new Set(items.map((i) => i.lineIndex));

  // Rebuild respecting original line positions, preserving blanks
  const maxLine = Math.max(
    rawLines.length - 1,
    items.length > 0 ? Math.max(...items.map((i) => i.lineIndex)) : -1
  );

  for (let i = 0; i <= maxLine; i++) {
    const item = lineMap.get(i);
    if (item) {
      output.push(serializeLine(item));
    } else if (!usedIndices.has(i) && rawLines[i] !== undefined) {
      output.push(rawLines[i]);
    }
  }

  // Append new items (lineIndex >= rawLines.length)
  for (const item of items) {
    if (item.lineIndex >= rawLines.length) {
      output.push(serializeLine(item));
    }
  }

  return output.join('\n') + '\n';
}

export function extractKnownTokens(items: TodoItem[]): KnownTokens {
  const projects = new Set<string>();
  const contexts = new Set<string>();
  for (const item of items) {
    if (!item.completed) {
      item.projects.forEach((p) => projects.add(p));
      item.contexts.forEach((c) => contexts.add(c));
    }
  }
  return {
    projects: Array.from(projects).sort(),
    contexts: Array.from(contexts).sort(),
  };
}

export function buildTodoItem(input: AddTaskInput, lineIndex: number): TodoItem {
  const { resolvedText, detectedDate } = resolveNaturalLanguageInput(input.text);
  const today = format(new Date(), 'yyyy-MM-dd');
  const id = uuidv4();

  let text = resolvedText;
  const due = detectedDate ? format(detectedDate, 'yyyy-MM-dd') : undefined;
  const extensions: Record<string, string> = { id };
  if (due) extensions['due'] = due;

  return {
    id,
    raw: '',
    completed: false,
    priority: input.priority,
    creationDate: input.creationDate ?? today,
    text,
    projects: extractInlineTokens(text, '+'),
    contexts: extractInlineTokens(text, '@'),
    due,
    threshold: undefined,
    recurrence: undefined,
    extensions,
    lineIndex,
  };
}

function extractInlineTokens(text: string, prefix: string): string[] {
  const results: string[] = [];
  for (const token of text.split(' ')) {
    if (token.startsWith(prefix) && token.length > 1) {
      results.push(token.slice(1));
    }
  }
  return results;
}

export function completeTodoItem(item: TodoItem): TodoItem {
  const today = format(new Date(), 'yyyy-MM-dd');
  return {
    ...item,
    completed: true,
    completedDate: today,
    priority: undefined,
  };
}
