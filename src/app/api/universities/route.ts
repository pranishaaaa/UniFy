import { createUniversitySchema } from "@/lib/validators/university.validator";
import { UniversityRepository } from "@/repositories/university.repository";

// Temporary mock data while database is being set up
const mockUniversities = [
  {
    id: 1,
    name: "Stanford University",
    address: "450 Serra Mall, Stanford, CA 94305",
    city: "Stanford",
    country: "USA",
    description:
      "A leading research university known for its entrepreneurial spirit and academic excellence.",
    imageUrl: "https://images.unsplash.com/photo-1562774053-701939374585?w=800",
    type: "Private",
    tags: ["Engineering", "Research", "Innovation"],
    qsRank: 5,
    courses: ["Computer Science", "Engineering", "Business", "Medicine"],
    reviews: ["Great university!", "Excellent education"],
    photos: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Harvard University",
    address: "Cambridge, MA 02138",
    city: "Cambridge",
    country: "USA",
    description:
      "America's oldest institution of higher learning and a global leader in education.",
    imageUrl:
      "https://images.unsplash.com/photo-1567521464027-f127ff144326?w=800",
    type: "Private",
    tags: ["Ivy League", "Research", "Liberal Arts"],
    qsRank: 4,
    courses: ["Law", "Business", "Medicine", "Arts & Sciences"],
    reviews: ["World-class education", "Incredible opportunities"],
    photos: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    name: "MIT",
    address: "77 Massachusetts Ave, Cambridge, MA 02139",
    city: "Cambridge",
    country: "USA",
    description:
      "Pioneering advancements in science, technology, engineering, and mathematics.",
    imageUrl:
      "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=800",
    type: "Private",
    tags: ["Research", "Engineering", "Technology"],
    qsRank: 1,
    courses: ["Computer Science", "Engineering", "Physics", "Mathematics"],
    reviews: ["Top-tier research facilities", "Innovation hub"],
    photos: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 4,
    name: "University of Oxford",
    address: "Wellington Square, Oxford OX1 2JD",
    city: "Oxford",
    country: "UK",
    description:
      "The oldest university in the English-speaking world with a rich history.",
    imageUrl:
      "https://images.unsplash.com/photo-1531804055935-76f44d7c3621?w=800",
    type: "Public",
    tags: ["Ancient", "Research", "Liberal Arts"],
    qsRank: 3,
    courses: ["English", "History", "Philosophy", "Law"],
    reviews: ["Excellent university", "Historic and prestigious"],
    photos: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 5,
    name: "ETH Zurich",
    address: "Rämistrasse 101, 8092 Zürich",
    city: "Zurich",
    country: "Switzerland",
    description:
      "A world-leading university for science and technology in the heart of Europe.",
    imageUrl:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800",
    type: "Public",
    tags: ["Tech", "Europe", "Research"],
    qsRank: 7,
    courses: ["Engineering", "Computer Science", "Physics", "Architecture"],
    reviews: ["Very good", "Excellence in STEM"],
    photos: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 6,
    name: "University of Tokyo",
    address: "7 Chome-3-1 Hongo, Bunkyo City, Tokyo 113-8654",
    city: "Tokyo",
    country: "Japan",
    description:
      "A prestigious university pioneering the advance of Japanese education.",
    imageUrl: "https://images.unsplash.com/photo-1554797589-7241bb691973?w=800",
    type: "Public",
    tags: ["Asia", "Research", "Innovation"],
    qsRank: 28,
    courses: ["Engineering", "Medicine", "Arts", "Sciences"],
    reviews: ["Excellent institution", "Leading in Asia"],
    photos: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export async function GET() {
  try {
    // Try to get from database first
    const universities = await UniversityRepository.get();
    return Response.json(universities);
  } catch (error) {
    console.error("Database connection failed, using mock data:", error);
    // Fall back to mock data if database is unavailable
    return Response.json(mockUniversities);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedData = createUniversitySchema.parse(body);

    try {
      const university = await UniversityRepository.create(parsedData);
      return Response.json(university, { status: 201 });
    } catch (dbError) {
      console.error("Database unavailable, simulating creation:", dbError);
      // Mock creation if database is unavailable
      const newUniversity = {
        id: mockUniversities.length + 1,
        ...parsedData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return Response.json(newUniversity, { status: 201 });
    }
  } catch (error) {
    if (error instanceof Error) {
      return Response.json({ message: error.message }, { status: 400 });
    }
    return Response.json({ message: "Something went wrong" }, { status: 500 });
  }
}
