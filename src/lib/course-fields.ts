/**
 * The study fields a course can belong to. The AI service and the catalog data
 * use these exact labels, so change them in all three places or not at all.
 */
export const COURSE_FIELDS = [
  "Computer Science & IT",
  "Data Science & AI",
  "Engineering",
  "Architecture & Construction",
  "Business & Management",
  "Economics & Finance",
  "Law",
  "Medicine & Dentistry",
  "Nursing & Allied Health",
  "Psychology",
  "Biological Sciences",
  "Physical Sciences",
  "Mathematics & Statistics",
  "Environmental Science",
  "Agriculture & Veterinary",
  "Education",
  "Social Sciences",
  "Politics & International Relations",
  "Arts & Design",
  "Music & Performing Arts",
  "Media & Communication",
  "Languages & Literature",
  "History & Philosophy",
  "Hospitality, Tourism & Sport",
  "Interdisciplinary & Other",
] as const;
