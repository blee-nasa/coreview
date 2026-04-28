import { AuthorProps, Button, DocumentInformation, Dropdown, Modal } from '@components';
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

  const TitleInput = () => {
    const maxLength = 255;

    const [value, setValue] = useState("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setValue(e.target.value);
    };

    return (
      <div>
        <input type="text" placeholder="Document Title" maxLength={maxLength} value={value} onChange={handleChange} />
        <div>{`${value?.length || 0}/${maxLength}`}</div>
      </div>
    );
  }

  const AuthorSelection = () => <div>Author Selection</div>

  const DocumentTypeSelector = () => (
    <Dropdown placeholder="Document Type" />
  )

  const SubjectSelector = () => (
    <Dropdown placeholder="Subject" />
  )

  const FileUpload = () => <div>File Upload</div>

  const Metadata = () => (
    <div>
      <input type="text" placeholder="Due Date" />
      <input type="text" placeholder="WBS" />
      <Dropdown placeholder="Availability" />
      <input type="text" placeholder="Conference Name" />
      <input type="text" placeholder="Conference Location" />
      <input type="text" placeholder="Conference Date" />
      <input type="text" placeholder="Presenter" />
      <textarea placeholder="Notes" />
    </div>
  )

  const SubmitButton = () => <button>Submit</button>

  const Layout = () => {

    return (
      <div className="container mt-2 mb-3">
        <PageHeader />
        <DocumentInformation />
        <FileUpload />
        <TitleInput />
        <AuthorSelection />
        <DocumentTypeSelector />
        <SubjectSelector />
        <Metadata />
        <SubmitButton />
      </div>
    );
  }

  return <Layout />;
};