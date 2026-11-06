import type { LearnGuide } from './types';
import { licenceGuides } from './licences';
import { basicsGuides } from './basics';
import { safetyGuides } from './safety';
import { glossaryGuide } from './glossary';

// Registry of Learn guides, in hub order. Add a guide by creating its file and listing it here.
export const allGuides = (): LearnGuide[] => [...licenceGuides, ...basicsGuides, ...safetyGuides, glossaryGuide];
export const getGuide = (slug: string) => allGuides().find((g) => g.slug === slug);
