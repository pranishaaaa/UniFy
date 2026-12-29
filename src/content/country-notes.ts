export type CountryNotes = {
  facts: { label: string; value: string }[];
  source: { label: string; href: string };
  post: string;
};

export const NOTES_CHECKED_ON = "27 December 2026";

/**
 * Entry rules, copied from the official page in `source`. Only add a country
 * here after reading its official page, and update the date above.
 */
export const countryNotes: Record<string, CountryNotes> = {
  "United Kingdom": {
    facts: [
      {
        label: "Living costs to show, in London",
        value: "£1,570 a month, for up to 9 months",
      },
      {
        label: "Living costs to show, outside London",
        value: "£1,203 a month, for up to 9 months",
      },
      { label: "How long you must hold the money", value: "28 days in a row" },
      {
        label: "Earliest visa application, from abroad",
        value: "6 months before the course starts",
      },
    ],
    source: {
      label: "GOV.UK, Student visa",
      href: "https://www.gov.uk/student-visa/money",
    },
    post: "uk-student-visa-money",
  },
  Canada: {
    facts: [
      { label: "Living costs to show, one person", value: "CAN$23,448 a year" },
      { label: "Two people", value: "CAN$29,192 a year" },
      {
        label: "What comes on top",
        value: "First-year tuition and travel to and from Canada",
      },
      {
        label: "Quebec",
        value: "Sets its own amount, and most students need a CAQ",
      },
    ],
    source: {
      label: "Government of Canada, Proof of financial support",
      href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/financial-support.html",
    },
    post: "canada-study-permit-funds",
  },
  Japan: {
    facts: [
      { label: "EJU exam sessions", value: "June and November" },
      { label: "Apply for the June session", value: "February to March" },
      { label: "Apply for the November session", value: "July" },
      { label: "EJU scores stay valid for", value: "2 years" },
    ],
    source: {
      label: "Study in Japan, Examinations",
      href: "https://www.studyinjapan.go.jp/en/planning/examination/",
    },
    post: "japan-eju-and-mext",
  },
};
