import type { Link, Role } from './types.ts';

export const PERSON = {
  name: 'Spencer Jenkins',
  headline: 'Data scientist in the San Francisco Bay Area',
  url: 'https://spencerrjenkins.github.io/',
  email: 'srjnk01@gmail.com',
  bio: [
    'I like taking messy, ambiguous inputs and turning them into a number that still holds up when someone pushes back on it. That has meant redesigning metro systems, re-weighting passport rankings, compressing proteins, and measuring how language models change their minds.',
    'I studied computer science and chemistry at UC Berkeley, then finished a master’s in computer science at the University of Maryland in 2026. Now I’m back in the Bay Area.',
  ],
} as const;

export const CONTACT: readonly (Link & { readonly detail: string })[] = [
  { label: 'Email', href: `mailto:${PERSON.email}`, detail: PERSON.email },
  {
    label: 'GitHub',
    href: 'https://github.com/spencerrjenkins',
    detail: 'github.com/spencerrjenkins',
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/spencer-r-jenkins',
    detail: 'linkedin.com/in/spencer-r-jenkins',
  },
];

export const EDUCATION: readonly Role[] = [
  { title: 'M.S. Computer Science', place: 'University of Maryland', when: '2024 – 2026' },
  {
    title: 'B.A. Computer Science, B.S. Chemistry',
    place: 'University of California, Berkeley',
    when: '2018 – 2022',
  },
];

export const EXPERIENCE: readonly Role[] = [
  {
    title: 'LLM Evaluator & Prompt Engineer',
    place: 'DataAnnotation',
    when: '2024 – now',
    body: 'Judging model answers in programming, physics, maths and writing, and writing the awkward prompts that show where models break.',
  },
  {
    title: 'Graduate Teaching Assistant, Parallel Computing',
    place: 'University of Maryland',
    when: '2026',
  },
  {
    title: 'Data Science Intern',
    place: 'BioMarin',
    when: 'Summer 2025',
    body: 'Built a self-serve tool for monitoring drug-manufacturing runs, from cleaning the raw data to presenting it to the people who run the process.',
  },
  {
    title: 'Software Engineer',
    place: 'EQ Tutors',
    when: '2023, 2024 – 2025',
    body: 'Designed the data layer for a maths learning platform, and a web app that draws its expressions with Desmos.',
  },
  {
    title: 'Data Entry',
    place: 'Rasputin Music, Berkeley',
    when: '2023',
    body: 'Catalogued the shelves of a very large record shop.',
  },
  {
    title: 'Data Science Volunteer',
    place: 'Medic',
    when: '2021',
    body: 'Led a team mapping healthcare need across Malawi from community health workers’ reports.',
  },
];

export const LANGUAGES = [
  ['English', 'native'],
  ['French', 'full professional'],
  ['German', 'limited working'],
] as const;

export const TOOLBOX = [
  'Python',
  'SQL',
  'PyTorch',
  'pandas',
  'C and C++',
  'Swift',
  'TypeScript',
  'R',
  'Docker',
  'LaTeX',
] as const;
