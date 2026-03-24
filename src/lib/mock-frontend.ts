export type UniversityLite = {
  id: string;
  name: string;
  location: string;
  description: string;
  photos: string[];
  qsRank: number;
  coursesCount: number;
  acceptanceRate: string;
  studentPopulation: string;
  internationalRatio: string;
};

export type CourseLite = {
  id: string;
  universityId: string;
  title: string;
  degreeType: "Bachelor" | "Master" | "PhD";
  durationMonths: number;
  tuitionMin: number;
  tuitionMax: number;
  field: string;
};

export const mockUniversities: UniversityLite[] = [
  {
    id: "uni-1",
    name: "Northbridge University",
    location: "London, United Kingdom",
    description:
      "A research-driven institution known for engineering, policy, and interdisciplinary innovation.",
    photos: ["/image.png"],
    qsRank: 42,
    coursesCount: 128,
    acceptanceRate: "24%",
    studentPopulation: "32,000",
    internationalRatio: "38%",
  },
  {
    id: "uni-2",
    name: "Pacific Tech Institute",
    location: "Vancouver, Canada",
    description:
      "Industry-integrated programs with strong co-op pathways in computing and design.",
    photos: ["/image.png"],
    qsRank: 57,
    coursesCount: 96,
    acceptanceRate: "31%",
    studentPopulation: "21,500",
    internationalRatio: "42%",
  },
  {
    id: "uni-3",
    name: "Stellen School of Business",
    location: "Melbourne, Australia",
    description:
      "Global business education with an emphasis on entrepreneurship and analytics.",
    photos: ["/image.png"],
    qsRank: 75,
    coursesCount: 84,
    acceptanceRate: "29%",
    studentPopulation: "18,900",
    internationalRatio: "46%",
  },
];

export const mockCourses: CourseLite[] = [
  {
    id: "course-1",
    universityId: "uni-1",
    title: "BSc Computer Science",
    degreeType: "Bachelor",
    durationMonths: 36,
    tuitionMin: 18000,
    tuitionMax: 22000,
    field: "computer-science",
  },
  {
    id: "course-2",
    universityId: "uni-1",
    title: "MSc Data Science",
    degreeType: "Master",
    durationMonths: 18,
    tuitionMin: 21000,
    tuitionMax: 26000,
    field: "computer-science",
  },
  {
    id: "course-3",
    universityId: "uni-2",
    title: "MBA Global Strategy",
    degreeType: "Master",
    durationMonths: 24,
    tuitionMin: 25000,
    tuitionMax: 32000,
    field: "business",
  },
  {
    id: "course-4",
    universityId: "uni-3",
    title: "BEng Mechanical Engineering",
    degreeType: "Bachelor",
    durationMonths: 48,
    tuitionMin: 17000,
    tuitionMax: 23000,
    field: "engineering",
  },
];

export const mockReviews = [
  {
    id: "r1",
    student: "Liam Carter",
    rating: 5,
    date: "2026-02-02",
    text: "Excellent faculty support and great internship opportunities.",
  },
  {
    id: "r2",
    student: "Noah Wong",
    rating: 4,
    date: "2026-01-18",
    text: "Strong coursework, though workload is intense.",
  },
  {
    id: "r3",
    student: "Emma Rivera",
    rating: 5,
    date: "2025-12-10",
    text: "Campus life is diverse and the career services team is responsive.",
  },
];

export const mockApplications = [
  {
    id: "app-1",
    university: "Northbridge University",
    course: "MSc Data Science",
    dateApplied: "2026-02-12",
    status: "pending",
  },
  {
    id: "app-2",
    university: "Pacific Tech Institute",
    course: "MBA Global Strategy",
    dateApplied: "2026-01-30",
    status: "accepted",
  },
  {
    id: "app-3",
    university: "Stellen School of Business",
    course: "BEng Mechanical Engineering",
    dateApplied: "2026-01-21",
    status: "rejected",
  },
];

export const mockScholarships = [
  {
    id: "sch-1",
    name: "Global Merit Scholarship",
    amount: "$8,000",
    type: "Merit",
    eligibility: "GPA 3.5+",
    deadline: "2026-06-15",
    description:
      "Awarded to high-achieving students demonstrating leadership and academic distinction.",
  },
  {
    id: "sch-2",
    name: "Future Innovators Grant",
    amount: "$5,000",
    type: "Need-based",
    eligibility: "Financial need + statement",
    deadline: "2026-07-01",
    description:
      "Supports students from underrepresented communities entering STEM-related programs.",
  },
];
