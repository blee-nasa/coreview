import { ApplicationService } from './Application.service';

describe('ApplicationService', () => {
  describe('setTitle', () => {
    it('sets document.title to the provided title', () => {
      ApplicationService.setTitle({ title: 'Assign Reviewers' });
      expect(document.title).toBe('Assign Reviewers');
    });
  });

  describe('navigateTo', () => {
    let assignMock: Function;

    beforeEach(() => {
      assignMock = vi.fn();
      Object.defineProperty(window, 'location', {
        value: { ...window.location, assign: assignMock },
        writable: true,
        configurable: true,
      });
    });

    afterEach(() => {
      delete document.body.dataset.env;
    });

    it('navigates to the path without a prefix when data-env is not set', () => {
      ApplicationService.navigateTo('/assignments');
      expect(assignMock).toHaveBeenCalledWith('/assignments');
    });

    it('prepends the data-env prefix when navigating', () => {
      document.body.dataset.env = '/ddtr_review';
      ApplicationService.navigateTo('/assignments');
      expect(assignMock).toHaveBeenCalledWith('/ddtr_review/assignments');
    });
  });
});
