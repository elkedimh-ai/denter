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

import { Session } from '../types/schedule';

describe('Group Session Filter Unit Test', () => {
  it('includes sessions oriented to All Groups when a specific group is selected', () => {
    const activeGroup = { id: 'group-1', name: 'Group 1' };
    const totalGroupsCount = 3;

    const sessions: Session[] = [
      { id: '1', code: 'S1', title: 'Group 1 Specific', type: 'tp', groups: ['group-1'], startTime: '08:00', endTime: '10:00', status: 'upcoming', locationId: '', professorId: '', description: '' },
      { id: '2', code: 'S2', title: 'Group 2 Specific', type: 'tp', groups: ['group-2'], startTime: '10:00', endTime: '12:00', status: 'upcoming', locationId: '', professorId: '', description: '' },
      { id: '3', code: 'S3', title: 'All Groups Lecture', type: 'lecture', groups: ['group-promo'], startTime: '13:00', endTime: '15:00', status: 'upcoming', locationId: '', professorId: '', description: '' },
      { id: '4', code: 'S4', title: 'Empty Group List Session', type: 'lecture', groups: [], startTime: '15:00', endTime: '17:00', status: 'upcoming', locationId: '', professorId: '', description: '' },
      { id: '5', code: 'S5', title: 'Full Promotion Session', type: 'lecture', groups: ['group-1', 'group-2', 'group-3'], startTime: '17:00', endTime: '19:00', status: 'upcoming', locationId: '', professorId: '', description: '' },
    ];

    const relevant = sessions.filter((sess) => {
      const isAllGroups = activeGroup.id === 'all-groups' || activeGroup.id === 'group-promo';
      if (isAllGroups) return true;
      return (
        !sess.groups ||
        sess.groups.length === 0 ||
        sess.groups.includes(activeGroup.id) ||
        sess.groups.includes('group-promo') ||
        sess.groups.includes('all-groups') ||
        sess.groups.length >= totalGroupsCount
      );
    });

    const relevantIds = relevant.map((s) => s.id);
    expect(relevantIds).toContain('1'); // Group 1 specific
    expect(relevantIds).not.toContain('2'); // Group 2 specific (excluded)
    expect(relevantIds).toContain('3'); // group-promo (included)
    expect(relevantIds).toContain('4'); // 0 groups (included)
    expect(relevantIds).toContain('5'); // Full promo session (included)
  });
});
