import { TextArea } from '@/components/TextArea/TextArea';
import { Button, DocumentInformation, Dropdown, Modal, TextInput } from '@components';
import { IconsService } from '@services';
import React, { useState } from 'react';

export const NewDocumentView = () => {

  const PageHeader = () => {
    const [showModal, setShowModal] = useState(false);

    const handleOpenModal = () => setShowModal(true);
    const handleCloseModal = () => setShowModal(false);


    const ModalButtons = () => <Button onClick={handleCloseModal}>OK</Button>

    return (
      <div className="d-flex justify-content-between align-items-center">
        <h1>Submit a New Document</h1>
        <Button onClick={handleOpenModal}>Help</Button>
        <Modal
          show={showModal}
          setShow={setShowModal}
          Buttons={ModalButtons}
        >
          This is the help modal content.
        </Modal>
      </div>
    )
  }

  const TitleInput = () => <TextInput maxLength={255} placeholder="Document Title" />
  const AuthorSelection = () => <div>Author Selection</div>
  const DocumentTypeSelector = () => <Dropdown placeholder="Document Type" />
  const SubjectSelector = () => <Dropdown placeholder="Subject" />
  const FileUpload = () => <div>File Upload</div>

  const Metadata = () => (
    <div>
      <TextInput placeholder="Due Date" />
      <TextInput placeholder="WBS" />
      <Dropdown placeholder="Availability" />
      <TextInput placeholder="Conference Name" />
      <TextInput placeholder="Conference Location" />
      <TextInput placeholder="Conference Date" />
      <TextInput placeholder="Presenter" />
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
        <FileUpload />
        <TitleInput />
        <AuthorSelection />
        <DocumentTypeSelector />
        <SubjectSelector />
        <Metadata />
      </div>
    );
  }

  return <Layout />;
};