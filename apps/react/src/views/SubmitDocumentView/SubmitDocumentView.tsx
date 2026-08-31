import React from "react";

import { ReactComponent, SectionInfoHeader, ToastProvider } from "@components";

const SubmitDocumentForm = () => {
  return (
    <ReactComponent>
      <SectionInfoHeader
        title="Submit new document"
        subtitle="Asterisk (*) next to label indicates required input"
        helpLink="create_document.html"
      />
    </ReactComponent>
  );
};

export const SubmitDocumentView = () => (
  <ToastProvider>
    <SubmitDocumentForm />
  </ToastProvider>
);
