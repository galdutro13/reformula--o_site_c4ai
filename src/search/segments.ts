import type { Block } from '../content/model';
import { teams } from '../content/teams.ts';

export interface SearchSegment {
  format: 'html' | 'text';
  value: string;
}
export interface SearchItem {
  title: string;
  path: string;
  externalLabel?: string;
  segments: SearchSegment[];
}

// The resolver keeps collection access on the build side, outside client code.
export async function searchSegments(
  blocks: Block[],
  resolveChallenge: (ref: string) => Promise<Block[]>,
): Promise<SearchSegment[]> {
  const segments = await Promise.all(
    blocks.map(async (block): Promise<SearchSegment[]> => {
      switch (block.type) {
        case 'previousProject':
          return [
            { format: 'text', value: block.acronym },
            { format: 'text', value: block.title },
            { format: 'text', value: block.description },
            { format: 'text', value: block.leadership },
            ...(await searchSegments(block.panels, resolveChallenge)),
          ];
        case 'team':
          return teams[block.project].map(({ names }) => ({
            format: 'text',
            value: names.join(' '),
          }));
        case 'html':
          return [{ format: 'html', value: block.html }];
        case 'heading':
          return [{ format: 'text', value: block.text }];
        case 'image':
          return block.alt ? [{ format: 'text', value: block.alt }] : [];
        case 'details':
          return [
            { format: 'text', value: block.label },
            ...(await searchSegments(block.children, resolveChallenge)),
          ];
        case 'group':
          return searchSegments(block.children, resolveChallenge);
        case 'challenge':
          return searchSegments(
            await resolveChallenge(block.ref),
            resolveChallenge,
          );
        default:
          // Embedded content contributes its visible label to the search index.
          return [{ format: 'text', value: block.label }];
      }
    }),
  );
  return segments.flat();
}
