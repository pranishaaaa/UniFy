import { readFile, writeFile } from "node:fs/promises";
import * as path from "node:path";
import * as crypto from "node:crypto";

type Role = "Student" | "University" | "Admin";
type DegreeType = "Bachelor" | "Master" | "PhD";
type ApplicationStatus = "Pending" | "Accepted" | "Rejected" | "Expired";
type ApplicationApplyType = "Normal" | "Quick";

type PayloadUser = {
  id: string;
  username: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  avatar: string | null;
  role: Role;
  isActive: boolean;
};

type PayloadUniversity = {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  location: string;
  photos: string[];
  isApproved: boolean;
};

type PayloadCourse = {
  id: string;
  universityId: string;
  title: string;
  totalCredits: number;
  code: string;
  degreeType: DegreeType;
  durationMonths: number;
  tuitionMin: number | null;
  tuitionMax: number | null;
  currency: string | null;
};

type PayloadModule = {
  id: string;
  courseId: string;
  title: string;
  code: string;
  description: string | null;
  credits: number;
  semester: number;
};

type StudentInput = {
  id: string;
  username: string;
  email: string;
  preference?: {
    preferredCountry?: string | null;
    preferredField?: string | null;
    preferredDegreeType?: DegreeType | null;
    preferredDuration?: number | null;
    budgetMin?: number | null;
    budgetMax?: number | null;
  };
};

type SeedUser = {
  id: string;
  username: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  avatar: string | null;
  role: Role;
  isActive: boolean;
};

type SeedStudentProfile = {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  bio: string;
  dateOfBirth: string;
};

type SeedStudentPreference = {
  id: string;
  studentId: string;
  preferredCountry: string | null;
  preferredField: string | null;
  preferredDegreeType: DegreeType | null;
  preferredDuration: number | null;
  budgetMin: number | null;
  budgetMax: number | null;
};

type SeedScholarship = {
  id: string;
  courseId: string;
  title: string;
  description: string;
  eligibility: string;
  amount: number;
};

type SeedApplication = {
  id: string;
  studentId: string;
  courseId: string;
  applyType: ApplicationApplyType;
  applicantFullName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantDateOfBirth: string;
  applicantNationality: string;
  applicantCurrentEducation: string;
  applicantGpa: string;
  applicantStatement: string;
  applicantDocuments: string[];
  status: ApplicationStatus;
  cooldownUntil: string | null;
};

type SeedReview = {
  id: string;
  studentId: string;
  universityId: string;
  rating: number;
  comment: string;
};

const PASSWORD_HASH =
  "$2b$16$9s/92LqsT2AWtL.gMrzBEeaJtczwpL6A8P40WGRQ9e47rb7Y/zvRm";

const dataDir = path.resolve(process.cwd(), "prisma", "data");

function mulberry32(seed: number) {
  let t = seed;
  return function rand() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function hashInt(value: string): number {
  const hash = crypto.createHash("sha256").update(value).digest();
  return hash.readUInt32LE(0);
}

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)];
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function sampleWithoutReplacement<T>(
  arr: T[],
  count: number,
  rand: () => number,
) {
  if (count >= arr.length) return [...arr];
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function parseCountry(location: string): string {
  const bits = location
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  return bits.length > 0 ? bits[bits.length - 1] : "Unknown";
}

function normalizeFieldFromCourseTitle(title: string): string {
  const lowered = title.toLowerCase();
  if (lowered.includes("computer")) return "Computer Science";
  if (lowered.includes("data")) return "Data Science";
  if (lowered.includes("electrical")) return "Electrical Engineering";
  if (lowered.includes("mechanical")) return "Mechanical Engineering";
  if (lowered.includes("civil")) return "Civil Engineering";
  if (lowered.includes("business")) return "Business Administration";
  if (lowered.includes("finance")) return "Finance";
  if (lowered.includes("medicine")) return "Medicine";
  if (lowered.includes("design")) return "Design";
  if (lowered.includes("law")) return "Law";
  if (lowered.includes("psychology")) return "Psychology";
  if (lowered.includes("biology")) return "Biology";
  return "Computer Science";
}

function randomDateISO(start: Date, end: Date, rand: () => number): string {
  const diff = end.getTime() - start.getTime();
  const ts = start.getTime() + Math.floor(rand() * diff);
  return new Date(ts).toISOString();
}

async function readJson<T>(file: string): Promise<T> {
  const full = path.join(dataDir, file);
  const raw = await readFile(full, "utf8");
  return JSON.parse(raw) as T;
}

async function writeJson(file: string, data: unknown) {
  const full = path.join(dataDir, file);
  await writeFile(full, JSON.stringify(data, null, 2), "utf8");
}

async function main() {
  const payload = await readJson<{
    users: PayloadUser[];
    universities: PayloadUniversity[];
    courses: PayloadCourse[];
    modules: PayloadModule[];
  }>("prisma_seed_payload.json");

  const students = await readJson<StudentInput[]>("students.json");

  const allCountries = Array.from(
    new Set(payload.universities.map((u) => parseCountry(u.location))),
  ).filter(Boolean);

  const allFields = Array.from(
    new Set(payload.courses.map((c) => normalizeFieldFromCourseTitle(c.title))),
  ).filter(Boolean);

  const universityUsers: SeedUser[] = payload.users.map((u) => ({
    id: u.id,
    username: u.username,
    email: u.email,
    phone: u.phone,
    passwordHash: PASSWORD_HASH,
    avatar: u.avatar,
    role: "University",
    isActive: u.isActive,
  }));

  const studentUsers: SeedUser[] = students.map((s) => ({
    id: s.id,
    username: s.username,
    email: s.email,
    phone: null,
    passwordHash: PASSWORD_HASH,
    avatar: null,
    role: "Student",
    isActive: true,
  }));

  const adminUser: SeedUser = {
    id: "00000000-0000-4000-8000-000000000001",
    username: "admin_seed",
    email: "admin@unify.example",
    phone: null,
    passwordHash: PASSWORD_HASH,
    avatar: null,
    role: "Admin",
    isActive: true,
  };

  const users: SeedUser[] = [...universityUsers, ...studentUsers, adminUser];

  const studentProfiles: SeedStudentProfile[] = students.map((s) => {
    const rand = mulberry32(hashInt(s.id));
    const suffix = s.username.split("_").pop() ?? "";
    const firstName = "Student";
    const lastName = suffix || "User";

    return {
      id: crypto.randomUUID(),
      userId: s.id,
      firstName,
      lastName,
      bio: `Hi, I am ${firstName} ${lastName}. I am exploring international programs through UniFy.`,
      dateOfBirth: randomDateISO(
        new Date("1996-01-01"),
        new Date("2006-12-31"),
        rand,
      ),
    };
  });

  const studentPreferences: SeedStudentPreference[] = students.map((s) => {
    const rand = mulberry32(hashInt(`${s.id}:pref`));

    const preferredCountry =
      s.preference?.preferredCountry ?? pick(allCountries, rand);
    const preferredField =
      s.preference?.preferredField ?? pick(allFields, rand);

    const preferredDegreeType =
      s.preference?.preferredDegreeType ??
      pick<DegreeType>(["Bachelor", "Master", "PhD"], rand);

    const preferredDuration =
      s.preference?.preferredDuration ?? pick([12, 24, 36, 48], rand);

    const baseMin =
      s.preference?.budgetMin ?? Math.floor(3000 + rand() * 22000);
    const baseMax =
      s.preference?.budgetMax ?? Math.floor(baseMin + 5000 + rand() * 28000);

    return {
      id: crypto.randomUUID(),
      studentId: s.id,
      preferredCountry,
      preferredField,
      preferredDegreeType,
      preferredDuration,
      budgetMin: clamp(baseMin, 1000, 90000),
      budgetMax: clamp(baseMax, 3000, 120000),
    };
  });

  const universities = payload.universities.map((u) => ({
    id: u.id,
    userId: u.userId,
    name: u.name,
    description: u.description,
    location: u.location,
    photos: u.photos,
    isApproved: true,
  }));

  const courses = payload.courses.map((c) => ({
    id: c.id,
    universityId: c.universityId,
    title: c.title,
    totalCredits: c.totalCredits,
    code: c.code,
    degreeType: c.degreeType,
    durationMonths: c.durationMonths,
    tuitionMin: c.tuitionMin,
    tuitionMax: c.tuitionMax,
    currency: c.currency ?? "USD",
  }));

  const modules = payload.modules.map((m) => ({
    id: m.id,
    courseId: m.courseId,
    title: m.title,
    code: m.code,
    description: m.description,
    credits: m.credits,
    semester: m.semester,
  }));

  const scholarships: SeedScholarship[] = [];
  for (const course of courses) {
    const rand = mulberry32(hashInt(`${course.id}:scholarship`));
    const p = rand();
    if (p > 0.28) continue;

    const count = p < 0.08 ? 2 : 1;
    for (let i = 0; i < count; i += 1) {
      const tuitionAnchor = course.tuitionMin ?? course.tuitionMax ?? 30000;
      const amount =
        Math.round((tuitionAnchor * (0.1 + rand() * 0.35)) / 100) * 100;

      scholarships.push({
        id: crypto.randomUUID(),
        courseId: course.id,
        title:
          i === 0
            ? `Merit Scholarship - ${course.code}`
            : `Excellence Award - ${course.code}`,
        description: `Financial support for high-performing candidates in ${course.title}.`,
        eligibility:
          "Strong academic profile and complete application submission.",
        amount: clamp(amount, 1000, 60000),
      });
    }
  }

  const applications: SeedApplication[] = [];
  const courseIds = courses.map((c) => c.id);
  const appUnique = new Set<string>();

  for (const student of students) {
    const rand = mulberry32(hashInt(`${student.id}:applications`));
    const appCount = 25 + Math.floor(rand() * 21);
    const selectedCourseIds = sampleWithoutReplacement(
      courseIds,
      appCount,
      rand,
    );

    for (const courseId of selectedCourseIds) {
      const key = `${student.id}:${courseId}`;
      if (appUnique.has(key)) continue;
      appUnique.add(key);

      const applyType: ApplicationApplyType =
        rand() > 0.45 ? "Quick" : "Normal";
      const statusRoll = rand();
      const status: ApplicationStatus =
        statusRoll < 0.65
          ? "Pending"
          : statusRoll < 0.82
            ? "Accepted"
            : statusRoll < 0.95
              ? "Rejected"
              : "Expired";

      const cooldownUntil =
        status === "Rejected" || status === "Expired"
          ? randomDateISO(new Date("2026-04-01"), new Date("2026-12-31"), rand)
          : null;

      const seq = student.username.split("_").pop() ?? "0";

      applications.push({
        id: crypto.randomUUID(),
        studentId: student.id,
        courseId,
        applyType,
        applicantFullName: `Student ${seq}`,
        applicantEmail: student.email,
        applicantPhone: `+1-555-${String(1000 + Number(seq)).padStart(4, "0")}`,
        applicantDateOfBirth: randomDateISO(
          new Date("1996-01-01"),
          new Date("2006-12-31"),
          rand,
        ),
        applicantNationality: pick(allCountries, rand),
        applicantCurrentEducation: pick(
          [
            "High School Graduate",
            "Bachelor in Computer Science",
            "Bachelor in Business Administration",
            "Diploma in Engineering",
          ],
          rand,
        ),
        applicantGpa: (2.6 + rand() * 1.4).toFixed(2),
        applicantStatement:
          "I am motivated to join this program to build practical skills and contribute to impactful projects.",
        applicantDocuments: [
          `https://docs.unify.example/${student.id}/cv.pdf`,
          `https://docs.unify.example/${student.id}/transcript.pdf`,
        ],
        status,
        cooldownUntil,
      });
    }
  }

  const reviews: SeedReview[] = [];
  const universityIds = universities.map((u) => u.id);
  const reviewUnique = new Set<string>();

  for (const student of students) {
    const rand = mulberry32(hashInt(`${student.id}:reviews`));
    const reviewCount = 12 + Math.floor(rand() * 14);
    const selectedUniversityIds = sampleWithoutReplacement(
      universityIds,
      reviewCount,
      rand,
    );

    for (const universityId of selectedUniversityIds) {
      const key = `${student.id}:${universityId}`;
      if (reviewUnique.has(key)) continue;
      reviewUnique.add(key);

      const rating = clamp(Math.round(2 + rand() * 3), 1, 5);
      const comment = pick(
        [
          "Great learning environment with supportive faculty and strong career services.",
          "Good balance between academic rigor and practical exposure.",
          "Campus resources are excellent and the course structure is well organized.",
          "International student support was helpful throughout the admission process.",
          "Strong industry links and valuable project-based coursework.",
        ],
        rand,
      );

      reviews.push({
        id: crypto.randomUUID(),
        studentId: student.id,
        universityId,
        rating,
        comment,
      });
    }
  }

  await Promise.all([
    writeJson("users.json", users),
    writeJson("student_profiles.json", studentProfiles),
    writeJson("student_preferences.json", studentPreferences),
    writeJson("universities.json", universities),
    writeJson("courses.json", courses),
    writeJson("modules.json", modules),
    writeJson("scholarships.json", scholarships),
    writeJson("applications.json", applications),
    writeJson("reviews.json", reviews),
  ]);

  console.log("Seed JSON generated:");
  console.log(`users: ${users.length}`);
  console.log(`student_profiles: ${studentProfiles.length}`);
  console.log(`student_preferences: ${studentPreferences.length}`);
  console.log(`universities: ${universities.length}`);
  console.log(`courses: ${courses.length}`);
  console.log(`modules: ${modules.length}`);
  console.log(`scholarships: ${scholarships.length}`);
  console.log(`applications: ${applications.length}`);
  console.log(`reviews: ${reviews.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
