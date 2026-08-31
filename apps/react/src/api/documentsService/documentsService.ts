export const AVAILABILITY_TYPES = [
  "Publicly Available",
  "ITAR",
  "EAR",
  "SBIR / STTR",
  "Limited Rights Data",
  "Trade Secret",
  "Space Act Agreement",
  "Copyrighted",
  "Subject to NASA Internet publishing guidelines",
  "Document disclosing an invention",
  "SBU",
].map((label) => ({ label, value: label }));

export const REVIEWER_TITLES = {
  INITIAL: {
    DEFAULT: "Branch first reviewer",
    SPACE_RADIATION: "SRG mgmt reviewer",
    METALLIC_MATERIALS: "Metallic metals mgmt reviewer",
    COMPOSITE_MATERIALS: "Composites materials mgmt reviewer",
  },
  FINAL: {
    DEFAULT: "Branch final reviewer",
  },
  COMMITTEE: {
    MEMBER: "Committee member",
    CHAIR: "Committee chair",
  },
};

export const getInitialReviewerTitle = (
  { subject: { name } } = { subject: {} },
) =>
  name
    ? REVIEWER_TITLES.INITIAL[name.toUpperCase()]
    : REVIEWER_TITLES.INITIAL.DEFAULT;

export const getFinalReviewerTitle = (
  { subject: { name } } = { subject: {} },
) =>
  name
    ? REVIEWER_TITLES.FINAL[name.toUpperCase()]
    : REVIEWER_TITLES.FINAL.DEFAULT;
