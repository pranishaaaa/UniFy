"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";

interface University {
  id: number;
  name: string;
  address: string;
  country?: string;
  city?: string;
  description?: string;
  imageUrl?: string;
  type?: string;
  tags?: string[];
  qsRank?: number;
  courses?: string[];
  reviews?: string[];
  photos?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export default function UniversityDetailsPage() {
  const params = useParams();
  const id = params.id;
  const [university, setUniversity] = useState<University | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (id) {
      fetchUniversity();
    }
  }, [id]);

  const fetchUniversity = async () => {
    try {
      const response = await fetch(`/api/universities/${id}`);
      if (response.ok) {
        const data = await response.json();
        setUniversity(data);
      } else {
        console.error("Failed to fetch university");
      }
    } catch (error) {
      console.error("Error fetching university:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
          <p className="text-slate-600 mt-4">Loading university details...</p>
        </div>
      </div>
    );
  }

  if (!university) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            University Not Found
          </h2>
          <Link
            href="/discover"
            className="text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Return to Discover
          </Link>
        </div>
      </div>
    );
  }

  // Calculate acceptance rate and student population (mock data based on QS Rank)
  const acceptanceRate = university.qsRank
    ? Math.max(5, Math.min(50, 50 - university.qsRank))
    : 12;
  const studentPopulation = university.qsRank
    ? Math.max(10000, 50000 - university.qsRank * 1000)
    : 25000;
  const graduationRate = university.qsRank
    ? Math.max(85, 100 - university.qsRank / 2)
    : 96;
  const nationalRanking = university.qsRank
    ? Math.ceil(university.qsRank / 2)
    : 3;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">U</span>
              </div>
              <span className="text-slate-900 font-semibold text-xl">
                Unify
              </span>
            </div>

            <nav className="flex items-center gap-8">
              <Link
                href="/"
                className="text-slate-600 hover:text-slate-900 transition"
              >
                Dashboard
              </Link>
              <Link
                href="/discover"
                className="text-slate-600 hover:text-slate-900 transition"
              >
                Universities
              </Link>
              <Link
                href="/profile"
                className="text-slate-600 hover:text-slate-900 transition"
              >
                My Profile
              </Link>
              <Link
                href="/settings"
                className="text-slate-600 hover:text-slate-900 transition"
              >
                Settings
              </Link>
              <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition">
                Sign Out
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section with University Image */}
      <div className="relative h-80 bg-slate-900">
        {university.imageUrl ? (
          <Image
            src={university.imageUrl}
            alt={university.name}
            fill
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-900 to-slate-900">
            <svg
              className="w-32 h-32 text-slate-700"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
            </svg>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/60 to-transparent"></div>

        {/* University Logo/Badge */}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end gap-6 pb-6">
              <div className="w-32 h-32 bg-white rounded-2xl shadow-2xl flex items-center justify-center border-4 border-white">
                {university.imageUrl ? (
                  <Image
                    src={university.imageUrl}
                    alt={`${university.name} logo`}
                    width={100}
                    height={100}
                    className="object-contain p-2"
                    unoptimized
                  />
                ) : (
                  <svg
                    className="w-16 h-16 text-indigo-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z" />
                  </svg>
                )}
              </div>
              <div className="flex-1 pb-4">
                <h1 className="text-4xl font-bold text-slate-900 mb-2">
                  {university.name}
                </h1>
                <p className="text-slate-700 text-lg">
                  {university.city && university.country
                    ? `${university.city}, ${university.country}`
                    : university.address}
                </p>
              </div>
              <div className="pb-4 flex gap-3">
                <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold transition flex items-center gap-2">
                  Apply Now
                </button>
                <button className="bg-slate-800 hover:bg-slate-700 text-white p-3 rounded-lg transition">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 bg-white sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            {[
              "overview",
              "courses",
              "admissions",
              "student life",
              "location",
              "reviews",
            ].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 font-medium capitalize transition border-b-2 ${
                  activeTab === tab
                    ? "text-indigo-600 border-indigo-600"
                    : "text-slate-600 border-transparent hover:text-slate-900"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-5 h-5 text-indigo-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z" />
                    </svg>
                  </div>
                </div>
                <p className="text-slate-600 text-sm mb-1">Acceptance Rate</p>
                <p className="text-3xl font-bold text-slate-900">
                  {acceptanceRate}%
                </p>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-5 h-5 text-blue-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                    </svg>
                  </div>
                </div>
                <p className="text-slate-600 text-sm mb-1">
                  Student Population
                </p>
                <p className="text-3xl font-bold text-slate-900">
                  {studentPopulation.toLocaleString()}+
                </p>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-5 h-5 text-emerald-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                  </div>
                </div>
                <p className="text-slate-600 text-sm mb-1">National Ranking</p>
                <p className="text-3xl font-bold text-slate-900">
                  #{nationalRanking}
                </p>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-5 h-5 text-purple-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                </div>
                <p className="text-slate-600 text-sm mb-1">Graduation Rate</p>
                <p className="text-3xl font-bold text-slate-900">
                  {graduationRate}%
                </p>
              </div>
            </div>

            {/* About the University */}
            <div className="bg-white rounded-xl p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                About the University
              </h2>
              <p className="text-slate-700 leading-relaxed text-base">
                {university.description ||
                  "This university is committed to excellence in education and research."}
              </p>
            </div>
          </div>
        )}

        {activeTab === "courses" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">
                Available Courses
              </h2>
              {university.courses && university.courses.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {university.courses.map((course, index) => (
                    <div
                      key={index}
                      className="bg-slate-50 rounded-lg p-5 border border-slate-200 hover:border-indigo-500 hover:shadow-md transition"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <svg
                            className="w-5 h-5 text-indigo-600"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-slate-900 font-semibold mb-1">
                            {course}
                          </h3>
                          <p className="text-slate-600 text-sm">
                            Undergraduate & Graduate Programs Available
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-600">
                  No courses information available
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === "admissions" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">
                Admissions Information
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">
                    Acceptance Rate
                  </h3>
                  <p className="text-slate-700">
                    The acceptance rate is approximately {acceptanceRate}%,
                    making it a{" "}
                    {acceptanceRate < 15
                      ? "highly selective"
                      : acceptanceRate < 30
                        ? "selective"
                        : "moderately selective"}{" "}
                    institution.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">
                    Application Requirements
                  </h3>
                  <ul className="text-slate-700 space-y-2">
                    <li>• Letters of recommendation</li>
                    <li>• Personal statement/essay</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "student life" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">
                Student Life
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">
                    Campus Life
                  </h3>
                  <p className="text-slate-700">
                    Experience a vibrant campus community with diverse student
                    organizations, cultural events, and activities.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">
                    Housing
                  </h3>
                  <p className="text-slate-700">
                    On-campus housing options including residence halls and
                    apartments for undergraduate and graduate students.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">
                    Student Services
                  </h3>
                  <p className="text-slate-700">
                    Comprehensive support services including career counseling,
                    health services, and academic advising.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "location" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">
                Location
              </h2>

              {/* Map */}
              <div className="mb-6 h-96 bg-slate-200 rounded-xl overflow-hidden relative">
                <iframe
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  allowFullScreen
                  src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(
                    university.address,
                  )}`}
                  title="University Location"
                />
              </div>

              {/* Location Details */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase mb-2">
                      Address
                    </h3>
                    <p className="text-slate-900 text-lg">
                      {university.address}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase mb-2">
                      City
                    </h3>
                    <p className="text-slate-900 text-lg">{university.city}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase mb-2">
                      Country
                    </h3>
                    <p className="text-slate-900 text-lg">
                      {university.country}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase mb-2">
                      Campus Type
                    </h3>
                    <p className="text-slate-900 text-lg">
                      {university.type || "Urban"} Campus
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">
                Reviews ({university.reviews?.length || 0})
              </h2>
              {university.reviews && university.reviews.length > 0 ? (
                <div className="space-y-6">
                  {university.reviews.map((review, index) => {
                    // Generate mock data for each review
                    const reviewers = [
                      {
                        name: "Jane Doe",
                        major: "Computer Science",
                        year: "2022",
                        avatar: "JD",
                        rating: 4.0,
                      },
                      {
                        name: "John Smith",
                        major: "Mechanical Engineering",
                        year: "2022",
                        avatar: "JS",
                        rating: 5.0,
                      },
                      {
                        name: "Emily Chen",
                        major: "Business Administration",
                        year: "2023",
                        avatar: "EC",
                        rating: 5.0,
                      },
                      {
                        name: "Michael Brown",
                        major: "Physics",
                        year: "2021",
                        avatar: "MB",
                        rating: 4.0,
                      },
                      {
                        name: "Sarah Wilson",
                        major: "Biology",
                        year: "2023",
                        avatar: "SW",
                        rating: 5.0,
                      },
                    ];
                    const reviewer = reviewers[index % reviewers.length];
                    const fullStars = Math.floor(reviewer.rating);
                    const hasHalfStar = reviewer.rating % 1 !== 0;

                    return (
                      <div
                        key={index}
                        className="border-b border-slate-200 pb-6 last:border-b-0"
                      >
                        <div className="flex items-start gap-4">
                          {/* Avatar */}
                          <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-semibold">
                              {reviewer.avatar}
                            </span>
                          </div>

                          <div className="flex-1">
                            {/* Name and Rating */}
                            <div className="flex items-center justify-between mb-1">
                              <div>
                                <h3 className="text-slate-900 font-semibold text-lg">
                                  {reviewer.name}
                                </h3>
                                <p className="text-slate-500 text-sm">
                                  {reviewer.major}, {reviewer.year}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="flex gap-0.5">
                                  {[...Array(fullStars)].map((_, i) => (
                                    <svg
                                      key={i}
                                      className="w-5 h-5 text-indigo-600"
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                  ))}
                                  {hasHalfStar && (
                                    <svg
                                      className="w-5 h-5 text-indigo-600"
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <defs>
                                        <linearGradient id={`half-${index}`}>
                                          <stop
                                            offset="50%"
                                            stopColor="currentColor"
                                          />
                                          <stop
                                            offset="50%"
                                            stopColor="#e2e8f0"
                                          />
                                        </linearGradient>
                                      </defs>
                                      <path
                                        fill={`url(#half-${index})`}
                                        d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                                      />
                                    </svg>
                                  )}
                                  {[
                                    ...Array(
                                      5 - fullStars - (hasHalfStar ? 1 : 0),
                                    ),
                                  ].map((_, i) => (
                                    <svg
                                      key={`empty-${i}`}
                                      className="w-5 h-5 text-slate-300"
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                  ))}
                                </div>
                                <span className="text-slate-900 font-semibold">
                                  {reviewer.rating.toFixed(1)}
                                </span>
                              </div>
                            </div>

                            {/* Review Text */}
                            <p className="text-slate-700 leading-relaxed mt-3">
                              &ldquo;{review}&rdquo;
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-500">No reviews available yet</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
