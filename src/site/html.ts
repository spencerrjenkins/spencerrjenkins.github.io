/** Minimal tagged-template HTML: interpolated strings are escaped, `Html` is not. */
export class Html {
  readonly value: string;
  constructor(value: string) {
    this.value = value;
  }
  toString(): string {
    return this.value;
  }
}

const ESCAPES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ESCAPES[c] as string);

type Part = string | number | Html | false | undefined | readonly Part[];

function show(part: Part): string {
  if (part === false || part === undefined) return '';
  if (part instanceof Html) return part.value;
  if (typeof part === 'object') return part.map(show).join('');
  return escapeHtml(String(part));
}

export function html(strings: TemplateStringsArray, ...parts: readonly Part[]): Html {
  return new Html(strings.reduce((out, text, i) => out + show(parts[i - 1]) + text));
}
