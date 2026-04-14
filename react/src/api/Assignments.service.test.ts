import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('@utils', () => ({
  fetchRails: vi.fn().mockResolvedValue({}),
}));

import { AssignmentsService } from './Assignments.service';
import { fetchRails } from '@utils';

describe('AssignmentsService', () => {
  describe('updateAssignments', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('makes a single request to /assignments/ when no initial reviewer is assigned', async () => {
      await AssignmentsService.updateAssignments({
        documentId: 1,
        assignments: { chair_id: '3', branch_final_id: '5' },
      });

      expect(fetchRails).toHaveBeenCalledTimes(1);
      expect(fetchRails).toHaveBeenCalledWith(
        '/assignments/',
        expect.objectContaining({ doc_id: 1 }),
      );
    });

    it('makes a single request to /assignments/ when an initial reviewer is assigned', async () => {
      await AssignmentsService.updateAssignments({
        documentId: 1,
        assignments: { branch_first_id: '2', branch_final_id: '5' },
      });

      expect(fetchRails).toHaveBeenCalledTimes(1);
      expect(fetchRails).toHaveBeenCalledWith(
        '/assignments/',
        expect.objectContaining({ doc_id: 1 }),
      );
    });
  });
});
