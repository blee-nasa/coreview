import React from 'react';
import { act, fireEvent, render } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { NewDocumentView } from './NewDocumentView';

describe('<NewDocumentView />', () => {
  it('renders without props', () => {
    const { container } = render(<NewDocumentView />);
    expect(container).toBeTruthy();
  });

  describe('<PageHeader />', () => {
    it('opens a help modal when the help button is clicked', () => {
      const { getByText, queryByText } = render(<NewDocumentView />);
      const helpButton = getByText('Help');
      expect(queryByText('Modal Title')).toBeNull();
      act(() => {
        fireEvent.click(helpButton);
      });
      expect(queryByText('Modal Title')).toBeTruthy();
    });
  });

  describe('<FileUpload />', () => {
    it.todo('allows importing of title, type, subject, authors, and metadata if present in the file');
  });

  describe('<DocumentInformation />', () => {
    it.todo('shows a preview of the document information based on the current form state');
  });

  describe('<TitleInput />', () => {
    it('limits the title input to 255 characters', async () => {
      const user = userEvent.setup();
      const { getByPlaceholderText } = render(<NewDocumentView />);
      const input = getByPlaceholderText('Document Title') as HTMLInputElement;
      const testString = "It's not death, it's a reunion ... ".repeat(8); // 288 characters
      await user.click(input);
      await user.paste(testString);
      expect(input.value).toBe(testString.slice(0, 255));
    });

    it.todo('shows a character count of the title input', () => {
      const { getByPlaceholderText, getByText } = render(<NewDocumentView />);
      const input = getByPlaceholderText('Document Title') as HTMLInputElement;
      const testString = "Carbuncle: A Gem of a Name for a Powerful Eidolon";
      act(() => {
        fireEvent.change(input, { target: { value: testString } });
      });
      expect(getByText(`${testString.length}/255`)).toBeTruthy();
    });
  });

  describe('<AuthorSelection />', () => {
    it.todo('allows adding authors to the document');
    it.todo('allows removing authors from the document');
    it.todo('allows searching for authors by name or email');
    it.todo('allows authors who are not users');
  });

  describe('<DocumentTypeSelector />', () => {
    it.todo(`requires a specific type definition if "Other" is selected`);
  });

  describe('<SubjectSelector />', () => {
    it.todo('requires a specific subject definition if "Other" is selected');
  });

  describe('<Metadata />', () => {
    it.todo('warns the user if the due date is in the past');
  });

  describe('<SubmitButton />', () => {
    it.todo('stays disabled until all required fields are filled out');
    it.todo('shows an error message if submission fails');
    it.todo('redirects to the document view page after successful submission');
  });
});
