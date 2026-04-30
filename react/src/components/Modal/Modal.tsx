import React, { JSX, useState } from 'react';
import BSModal, { ModalProps as BSModalProps } from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

interface ModalProps extends BSModalProps {
  title?: string;
  show?: boolean;
  setShow?: React.Dispatch<React.SetStateAction<boolean>>;
  children?: React.ReactNode;
  buttons?: JSX.Element;
}

export const Modal = ({
  title = 'Modal Title',
  show = true,
  setShow = () => { },
  children = <>...</>,
  buttons,
  ...props
}: ModalProps) => (
  <BSModal show={show} onHide={() => setShow(false)} centered {...props}>
    <BSModal.Header closeButton>
      <BSModal.Title>{title}</BSModal.Title>
    </BSModal.Header>
    <BSModal.Body>{children}</BSModal.Body>
    <BSModal.Footer>
      {buttons ? buttons : (
        <>
          <Button variant="secondary" onClick={() => setShow(false)}>Close</Button>
          <Button variant="primary">Save changes</Button>
        </>
      )}
    </BSModal.Footer>
  </BSModal>
);
