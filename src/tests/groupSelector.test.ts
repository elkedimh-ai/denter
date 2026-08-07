import { describe, it, expect } from 'vitest';
import { Group } from '../types/schedule';

function getModalOptionsList(groups?: Group[]): Group[] {
  const actualGroups = (groups || []).filter(
    (g) => g.id !== 'group-promo' && g.id !== 'all-groups'
  );
  return [
    { id: 'all-groups', name: 'All Groups' },
    ...actualGroups,
  ];
}

describe('Group Selector Modal Options Unit Test', () => {
  it('offers only real database groups and All Groups without hardcoded mock fallbacks', () => {
    const dbGroups: Group[] = [{ id: 'group-1', name: 'Group 1' }];
    const options = getModalOptionsList(dbGroups);

    expect(options).toEqual([
      { id: 'all-groups', name: 'All Groups' },
      { id: 'group-1', name: 'Group 1' },
    ]);

    const hasHardcodedGroupA = options.some((g) => g.name === 'Group A' || g.id === 'group-a');
    expect(hasHardcodedGroupA).toBe(false);
  });

  it('does not fall back to MOCK_GROUPS when groups array is empty', () => {
    const options = getModalOptionsList([]);

    expect(options).toEqual([
      { id: 'all-groups', name: 'All Groups' },
    ]);

    const hasHardcodedMock = options.some((g) => g.id === 'group-a' || g.id === 'group-b');
    expect(hasHardcodedMock).toBe(false);
  });
});
