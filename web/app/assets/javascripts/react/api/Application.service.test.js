const { ApplicationService } = require('./Application.service.js');

describe('ApplicationService', () => {
  describe('setTitle', () => {
    it('sets document.title to the provided title', () => {
      ApplicationService.setTitle({ title: 'Assign Reviewers' });
      expect(document.title).toBe('Assign Reviewers');
    });
  });
});
