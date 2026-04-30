export class DocumentsService {

  // TODO: Refactor to API call, DB entries

  static REVIEWER_TITLES = {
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
  }

  static getInitialReviewerTitle = ({ subject: { name } } = { subject: {} }) =>
    name ? this.REVIEWER_TITLES.INITIAL[name.toUpperCase()] : this.REVIEWER_TITLES.INITIAL.DEFAULT;

  static getFinalReviewerTitle = ({ subject: { name } } = { subject: {} }) =>
    name ? this.REVIEWER_TITLES.FINAL[name.toUpperCase()] : this.REVIEWER_TITLES.FINAL.DEFAULT;



}
