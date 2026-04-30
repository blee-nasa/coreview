import { TextArea } from '@/components/TextArea/TextArea';
import { AuthorSelector, Button, DocumentInformation, Dropdown, FormSection, Modal, TextInput, FileUpload } from '@components';
import { IconsService } from '@services';
import React, { useLayoutEffect, useRef, useState } from 'react';

export const NewDocumentView = () => {

  const PageHeader = () => {
    const [showModal, setShowModal] = useState(false);

    const handleOpenModal = () => setShowModal(true);
    const handleCloseModal = () => setShowModal(false);

    return (
      <div className="d-flex justify-content-between align-items-center">
        <h1>Submit a New Document</h1>
        <Button onClick={handleOpenModal}>Help</Button>
        <Modal
          show={showModal}
          setShow={setShowModal}
          buttons={
            <Button onClick={handleCloseModal}>OK</Button>
          }
          size='lg'
        >
          This is the help modal content.
        </Modal>
      </div>
    )
  }

  const TitleInput = () => <TextInput maxLength={255} placeholder="Document Title" />

  type Author = { name: string; affiliation: string; phone: string; email: string };

  const searchItems: Author[] = [
    { name: 'Alice Smith', affiliation: 'University A', phone: '123-456-7890', email: 'alice.smith@universitya.edu' },
    { name: 'Bob Johnson', affiliation: 'University B', phone: '234-567-8901', email: 'bob.johnson@universityb.edu' },
    { name: 'Carol Williams', affiliation: 'University C', phone: '345-678-9012', email: 'carol.williams@universityc.edu' },
  ];

  const AuthorSelection = ({ authors, onAuthorChange, onAddAuthor, onRemoveAuthor }: {
    authors: { key: number; value: Author | undefined }[];
    onAuthorChange: (index: number, author: Author | undefined) => void;
    onAddAuthor: () => void;
    onRemoveAuthor: (index: number) => void;
  }) => (
    <FormSection className="d-flex flex-column gap-2">
      {authors.map(({ key, value: author }, index) => (
        <AuthorSelector
          key={key}
          searchItems={searchItems}
          onSelect={(a) => onAuthorChange(index, a)}
          onCommitField={(field, val) => onAuthorChange(index, { ...(author ?? { name: '', affiliation: '', phone: '', email: '' }), [field]: val })}
          onRemove={() => onRemoveAuthor(index)}
          value={author}
        />
      ))}
      <div className="d-flex">
        <Button className="flex-grow-1 btn-primary" icon={IconsService.ICONS.ADD} onClick={onAddAuthor}>Add Author</Button>
      </div>
    </FormSection>
  );

  const DocumentTypeSelector = () => <Dropdown placeholder="Document Type" />
  const SubjectSelector = () => <Dropdown placeholder="Subject" />

  const Metadata = () => (
    <div className="d-flex flex-column gap-2">
      <FormSection className="d-flex flex-row gap-1">
        <TextInput placeholder="Due Date" />
        <TextInput placeholder="WBS" />
        <Dropdown placeholder="Availability" />
      </FormSection>
      <FormSection className="d-flex flex-row gap-1">
        <TextInput placeholder="Conference Name" />
        <TextInput placeholder="Conference Location" />
        <TextInput placeholder="Conference Date" />
        <TextInput placeholder="Presenter" />
      </FormSection>
      <TextArea placeholder="Notes" />
    </div>
  )

  const SubmitButton = (props: { disabled?: boolean }) => (
    <div className="d-flex justify-content-center mt-3 mb-1">
      <Button
        icon={IconsService.ICONS.DOCUMENT}
        className={props.disabled ? "btn-secondary" : undefined}
        {...props}
      >
        Submit This Document For Review
      </Button>
    </div>
  )

  const Layout = () => {

    const documentIsValid = false; // Placeholder for actual validation logic
    const nextKey = useRef(1);
    const [authors, setAuthors] = useState<{ key: number; value: Author | undefined }[]>([{ key: 0, value: undefined }]);

    const handleAuthorChange = (index: number, author: Author | undefined) => {
      setAuthors((prev) => prev.map((a, i) => i === index ? { ...a, value: author } : a));
    };

    const handleAddAuthor = () => {
      setAuthors((prev) => [...prev, { key: nextKey.current++, value: undefined }]);
    };

    const handleRemoveAuthor = (index: number) => {
      setAuthors((prev) => prev.filter((_, i) => i !== index));
    };

    useLayoutEffect(() => {
      if (!authors.length) setAuthors([{ key: nextKey.current++, value: undefined }]);
    }, [authors])

    const authorList = authors
      .filter((a): a is { key: number; value: Author } => !!a.value?.name)
      .map(({ value: { name, affiliation, email } }) => ({ name, affiliation, email }));

    return (
      <div className="container mt-2 mb-3">
        <PageHeader />
        <DocumentInformation authorList={authorList.length > 0 ? authorList : undefined} />
        <SubmitButton disabled={!documentIsValid} />
        <FormSection className="my-3 d-flex flex-column gap-2">
          <FileUpload />
          <TitleInput />
          <AuthorSelection authors={authors} onAuthorChange={handleAuthorChange} onAddAuthor={handleAddAuthor} onRemoveAuthor={handleRemoveAuthor} />
          <FormSection className="d-flex flex-row gap-1">
            <DocumentTypeSelector />
            <SubjectSelector />
          </FormSection>
          <Metadata />
        </FormSection>
      </div>
    );
  }

  return <Layout />;
};