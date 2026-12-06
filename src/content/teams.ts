import members from './team-members.json' with { type: 'json' };
import type { Locale } from '../i18n/ui';

export type TeamProject = keyof typeof members;
interface TeamGroup {
  role?: Record<Locale, string>;
  names: string[];
}

export const teams: Record<TeamProject, TeamGroup[]> = members;

export function teamSize(groups: TeamGroup[]) {
  const count = groups.reduce((total, group) => total + group.names.length, 0);
  return { count, scrollable: count > 10 };
}
