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
    it('allows adding authors to the document', async () => {
      const user = userEvent.setup();
      const { getByPlaceholderText, getByText } = render(<NewDocumentView />);

      // Author Name field is one of the FuzzySearch inputs in AuthorSelector
      const nameInput = getByPlaceholderText('Author Name');
      await user.click(nameInput);
      await user.type(nameInput, 'Alice');
      fireEvent.click(getByText('Alice Smith'));

      // The DocumentInformation preview at the top should reflect the added author
      expect(getByText('Alice Smith')).toBeTruthy();
    });

    it('allows removing authors from the document', async () => {
      const user = userEvent.setup();
      const { getByPlaceholderText, getByText, queryByText } = render(<NewDocumentView />);

      const nameInput = getByPlaceholderText('Author Name');
      await user.click(nameInput);
      await user.type(nameInput, 'Bob');
      fireEvent.click(getByText('Bob Johnson'));

      // Confirm they appear first
      expect(getByText('Bob Johnson')).toBeTruthy();

      // The remove button (btn-danger) on the AuthorSelector row should remove the author
      const removeButtons = document.querySelectorAll('.btn-danger');
      fireEvent.click(removeButtons[0]);

      expect(queryByText('Bob Johnson')).toBeNull();
    });

    it('allows searching for authors by name or email', async () => {
      const user = userEvent.setup();
      const { getByPlaceholderText, getByText } = render(<NewDocumentView />);

      // Search by name
      const nameInput = getByPlaceholderText('Author Name');
      await user.click(nameInput);
      await user.type(nameInput, 'Carol');
      expect(getByText('Carol Williams')).toBeTruthy();
      fireEvent.click(getByText('Carol Williams'));

      // Search by email
      const emailInput = getByPlaceholderText('Email');
      await user.click(emailInput);
      await user.clear(emailInput);
      await user.type(emailInput, 'bob.johnson');
      expect(getByText('Bob Johnson')).toBeTruthy();
    });

    it('allows authors who are not users', async () => {
      const user = userEvent.setup();
      const { getByPlaceholderText, getByText } = render(<NewDocumentView />);

      // Type a name that is not in the search items list
      const nameInput = getByPlaceholderText('Author Name');
      await user.click(nameInput);
      await user.type(nameInput, 'Diana Prince');

      // Pressing Enter should add the typed value as a freeform author
      fireEvent.keyDown(nameInput, { key: 'Enter' });

      // The author should appear in the DocumentInformation preview
      expect(getByText('Diana Prince')).toBeTruthy();
    });

    it('allows freeform entry in all fields, not just name', async () => {
      const user = userEvent.setup();
      const { getByPlaceholderText, getByText } = render(<NewDocumentView />);

      // Commit a freeform name
      const nameInput = getByPlaceholderText('Author Name');
      await user.click(nameInput);
      await user.type(nameInput, 'Diana Prince');
      fireEvent.keyDown(nameInput, { key: 'Enter' });

      // Commit a freeform affiliation - not in searchItems
      const affiliationInput = getByPlaceholderText('Affiliation');
      await user.click(affiliationInput);
      await user.clear(affiliationInput);
      await user.type(affiliationInput, 'Themyscira Institute');
      fireEvent.keyDown(affiliationInput, { key: 'Enter' });

      // The affiliation should appear in the DocumentInformation preview
      expect(getByText('Themyscira Institute', { exact: false })).toBeTruthy();
    });

    it('allows multiple authors to be added', async () => {
      const user = userEvent.setup();
      const { getByPlaceholderText, getAllByPlaceholderText, getByText } = render(<NewDocumentView />);

      // Add the first author
      const nameInput = getByPlaceholderText('Author Name');
      await user.click(nameInput);
      await user.type(nameInput, 'Alice');
      fireEvent.click(getByText('Alice Smith'));

      // An "Add Author" button should appear after the first author is added
      fireEvent.click(getByText('Add Author'));

      // A second Author Name input should now be present
      const nameInputs = getAllByPlaceholderText('Author Name');
      expect(nameInputs.length).toBe(2);

      // Add the second author in the new row
      await user.click(nameInputs[1]);
      await user.type(nameInputs[1], 'Bob');
      fireEvent.click(getByText('Bob Johnson'));

      // Both authors should appear in the DocumentInformation preview
      expect(getByText('Alice Smith')).toBeTruthy();
      expect(getByText('Bob Johnson')).toBeTruthy();
    });

    it('removes the row when the remove button is clicked, unless it is the last row', async () => {
      const user = userEvent.setup();
      const { getByPlaceholderText, getAllByPlaceholderText, getByText, queryByText } = render(<NewDocumentView />);

      // Add Alice, then add a second row and add Bob
      const nameInput = getByPlaceholderText('Author Name');
      await user.click(nameInput);
      await user.type(nameInput, 'Alice');
      fireEvent.click(getByText('Alice Smith'));

      fireEvent.click(getByText('Add Author'));
      const nameInputs = getAllByPlaceholderText('Author Name');
      await user.click(nameInputs[1]);
      await user.type(nameInputs[1], 'Bob');
      fireEvent.click(getByText('Bob Johnson'));

      // Two rows should exist
      expect(getAllByPlaceholderText('Author Name').length).toBe(2);

      // Remove the first row
      const removeButtons = document.querySelectorAll('.btn-danger');
      fireEvent.click(removeButtons[0]);

      // Only one row should remain - Bob's
      expect(getAllByPlaceholderText('Author Name').length).toBe(1);
      expect(queryByText('Alice Smith')).toBeNull();
      expect(getByText('Bob Johnson')).toBeTruthy();

      // Remove the last remaining row - the row should stay (can't go below one)
      fireEvent.click(document.querySelector('.btn-danger')!);
      expect(getAllByPlaceholderText('Author Name').length).toBe(1);
    });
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
