export interface Link {
  readonly label: string;
  readonly href: string;
}

export interface Project {
  readonly name: string;
  /** One line on what it is. */
  readonly tagline: string;
  readonly body: string;
  readonly tags: readonly string[];
  readonly links: readonly Link[];
  /** When it was made, as shown to visitors. */
  readonly when?: string;
  readonly image?: { readonly file: string; readonly alt: string };
}

export interface Role {
  readonly title: string;
  readonly place: string;
  readonly when: string;
  readonly body?: string;
}

/** A piece of music to list in the music room. */
export interface Track {
  readonly title: string;
  readonly note?: string;
  /** A file in `public/music`, or a link to a page that plays it. */
  readonly file?: string;
  readonly href?: string;
}
