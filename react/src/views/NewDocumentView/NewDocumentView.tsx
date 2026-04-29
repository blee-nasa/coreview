import { TextArea } from '@/components/TextArea/TextArea';
import { AuthorSelector, Button, DocumentInformation, Dropdown, FormSection, Modal, TextInput, FileUpload } from '@components';
import { IconsService } from '@services';
import React, { useState } from 'react';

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

  const AuthorSelection = () => {

    const searchItems = [
      { name: 'Alice Smith', affiliation: 'University A', phone: '123-456-7890', email: 'alice.smith@universitya.edu' },
      { name: 'Bob Johnson', affiliation: 'University B', phone: '234-567-8901', email: 'bob.johnson@universityb.edu' },
      { name: 'Carol Williams', affiliation: 'University C', phone: '345-678-9012', email: 'carol.williams@universityc.edu' },
    ];

    const [value, setValue] = useState<typeof searchItems[0] | undefined>(undefined);

    return (
      <FormSection>
        <AuthorSelector searchItems={searchItems} onSelect={setValue} value={value} />
      </FormSection>
    )
  }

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

    return (
      <div className="container mt-2 mb-3">
        <PageHeader />
        <DocumentInformation />
        <SubmitButton disabled={!documentIsValid} />
        <FormSection className="my-3 d-flex flex-column gap-2">
          <FileUpload />
          <TitleInput />
          <AuthorSelection />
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