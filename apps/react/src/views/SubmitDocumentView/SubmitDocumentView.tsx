import React from "react";

import { Button, SectionInfoHeader } from "@components";

export const SubmitDocumentView = () => (
  <div>
    <SectionInfoHeader
      title="Submit new document"
      subtitle="Asterisk (*) next to label indicates required input"
      helpLink="create_document.html"
    />
    <Button variant="primary" onClick={() => {}}>
      Submit
    </Button>
  </div>
);
