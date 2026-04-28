import React, { JSX, useState } from 'react';
import BSModal, { ModalProps as BSModalProps } from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

interface ModalProps extends BSModalProps {
  title?: string;
  show?: boolean;
  setShow?: React.Dispatch<React.SetStateAction<boolean>>;
  children?: React.ReactNode;
  Buttons?: () => JSX.Element;
}

const DefaultButtons = ({ setShow }: { setShow: React.Dispatch<React.SetStateAction<boolean>> }) => (
  <>
    <Button variant="secondary" onClick={() => setShow(false)}>Close</Button>
    <Button variant="primary">Save changes</Button>
  </>
)

export const Modal = ({
  title = 'Modal Title',
  show = true,
  setShow = () => { },
  children = <>...</>,
  Buttons = () => <DefaultButtons setShow={setShow} />
}: ModalProps) => (
  <BSModal show={show} onHide={() => setShow(false)} centered>
    <BSModal.Header closeButton>
      <BSModal.Title>{title}</BSModal.Title>
    </BSModal.Header>
    <BSModal.Body>{children}</BSModal.Body>
    <BSModal.Footer>
      <Buttons />
    </BSModal.Footer>
  </BSModal>
);
