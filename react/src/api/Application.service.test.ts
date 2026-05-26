import { ApplicationService } from './Application.service';

describe('ApplicationService', () => {
  describe('IMAGES', () => {
    it('identifies nasa-logo.svg as the NASA logo asset', () => {
      expect(ApplicationService.IMAGES.NASA_LOGO).toBe('nasa-logo.svg');
    });
  });

  describe('setTitle', () => {
    it('sets document.title to the provided title', () => {
      ApplicationService.setTitle({ title: 'Assign Reviewers' });
      expect(document.title).toBe('Assign Reviewers');
    });
  });

  describe('getImage', () => {
    afterEach(() => {
      delete document.body.dataset.app;
    });

    it('returns the fingerprinted URL from the images map when present', () => {
      document.body.dataset.app = JSON.stringify({
        relativeUrl: '/ddtr_review',
        images: { 'fallback.svg': '/ddtr_review/assets/fallback-abc123.svg' },
      });
      expect(ApplicationService.getImage('fallback.svg')).toBe('/ddtr_review/assets/fallback-abc123.svg');
    });

    it('falls back to relativeUrl + path when the key is not in the images map', () => {
      document.body.dataset.app = JSON.stringify({ relativeUrl: '/ddtr_review', images: {} });
      expect(ApplicationService.getImage('unknown.png')).toBe('/ddtr_review/assets/unknown.png');
    });

    it('falls back gracefully when images is not present in env', () => {
      document.body.dataset.app = JSON.stringify({ relativeUrl: '' });
      expect(ApplicationService.getImage('fallback.svg')).toBe('/assets/fallback.svg');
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
      delete document.body.dataset.app;
    });

    it('navigates to the path without a prefix when data-app is not set', () => {
      ApplicationService.navigateTo('/assignments');
      expect(assignMock).toHaveBeenCalledWith('/assignments');
    });

    it('prepends the data-app prefix when navigating', () => {
      document.body.dataset.app = JSON.stringify({ relativeUrl: '/ddtr_review' });
      ApplicationService.navigateTo('/assignments');
      expect(assignMock).toHaveBeenCalledWith('/ddtr_review/assignments');
    });
  });
});
