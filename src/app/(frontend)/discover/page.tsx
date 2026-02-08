"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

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
}

export default function DiscoverPage() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedMajor, setSelectedMajor] = useState("");
  const [tuitionRange, setTuitionRange] = useState("");

  useEffect(() => {
    fetchUniversities();
  }, []);

  const fetchUniversities = async () => {
    try {
      const response = await fetch("/api/universities");
      const data = await response.json();

      // Check if the response is an array
      if (Array.isArray(data)) {
        setUniversities(data);
      } else {
        console.error("API returned non-array data:", data);
        setUniversities([]);
      }
    } catch (error) {
      console.error("Error fetching universities:", error);
      setUniversities([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredUniversities = universities.filter((uni) => {
    const matchesSearch =
      uni.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      uni.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      uni.country?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCountry = !selectedCountry || uni.country === selectedCountry;
    const matchesMajor = !selectedMajor || uni.tags?.includes(selectedMajor);

    return matchesSearch && matchesCountry && matchesMajor;
  });

  const countries = [
    ...new Set(universities.map((uni) => uni.country).filter(Boolean)),
  ];
  const majors = [...new Set(universities.flatMap((uni) => uni.tags || []))];

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">U</span>
              </div>
              <span className="text-white font-semibold text-xl">Unify</span>
            </div>

            <nav className="flex items-center gap-8">
              <Link
                href="/"
                className="text-slate-300 hover:text-white transition"
              >
                Home
              </Link>
              <Link
                href="/favorites"
                className="text-slate-300 hover:text-white transition"
              >
                My Favorites
              </Link>
              <Link
                href="/profile"
                className="text-slate-300 hover:text-white transition"
              >
                Profile
              </Link>
              <div className="w-8 h-8 bg-slate-700 rounded-full overflow-hidden flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-slate-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl font-bold text-white mb-4">
                Find Your Future
                <br />
                University
              </h1>
              <p className="text-slate-400 text-lg mb-8">
                Explore thousands of universities from around the world.
              </p>

              {/* Search Bar */}
              <div className="bg-slate-900 rounded-lg p-2 flex items-center gap-2 mb-6">
                <svg
                  className="w-5 h-5 text-slate-400 ml-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Search by university name or location"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 bg-transparent text-white placeholder-slate-500 outline-none px-2"
                />
                <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md font-medium transition">
                  Search
                </button>
              </div>

              {/* Filters */}
              <div className="flex gap-3">
                <select
                  value={selectedCountry}
                  onChange={(e) => setSelectedCountry(e.target.value)}
                  className="bg-slate-800 text-white px-4 py-2 rounded-md border border-slate-700 focus:border-indigo-500 outline-none"
                >
                  <option value="">Country</option>
                  {countries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedMajor}
                  onChange={(e) => setSelectedMajor(e.target.value)}
                  className="bg-slate-800 text-white px-4 py-2 rounded-md border border-slate-700 focus:border-indigo-500 outline-none"
                >
                  <option value="">Major</option>
                  {majors.map((major) => (
                    <option key={major} value={major}>
                      {major}
                    </option>
                  ))}
                </select>

                <select
                  value={tuitionRange}
                  onChange={(e) => setTuitionRange(e.target.value)}
                  className="bg-slate-800 text-white px-4 py-2 rounded-md border border-slate-700 focus:border-indigo-500 outline-none"
                >
                  <option value="">Tuition Range</option>
                  <option value="0-10000">$0 - $10,000</option>
                  <option value="10000-30000">$10,000 - $30,000</option>
                  <option value="30000-50000">$30,000 - $50,000</option>
                  <option value="50000+">$50,000+</option>
                </select>
              </div>
            </div>

            <div className="relative">
              <div className="relative h-80 rounded-2xl overflow-hidden bg-slate-800">
                <Image
                  src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop"
                  alt="Graduates"
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* View Toggle */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div className="flex justify-end gap-2">
          <button className="p-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button className="p-2 bg-slate-800 text-slate-400 rounded hover:bg-slate-700 transition">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Universities Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            <p className="text-slate-400 mt-4">Loading universities...</p>
          </div>
        ) : filteredUniversities.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400 text-lg">
              No universities found matching your criteria.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUniversities.map((university) => (
              <div
                key={university.id}
                className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800 hover:border-indigo-500 transition-all hover:shadow-lg hover:shadow-indigo-500/20"
              >
                {/* University Image */}
                <div className="relative h-48 bg-slate-800">
                  {university.imageUrl ? (
                    <Image
                      src={university.imageUrl}
                      alt={university.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg
                        className="w-16 h-16 text-slate-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-5">
                  <h3 className="text-white font-bold text-xl mb-2">
                    {university.name}
                  </h3>
                  <p className="text-slate-400 text-sm mb-4">
                    {university.city && university.country
                      ? `${university.city}, ${university.country}`
                      : university.address}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {university.type && (
                      <span className="px-3 py-1 bg-slate-800 text-indigo-400 rounded-full text-xs font-medium">
                        {university.type}
                      </span>
                    )}
                    {university.tags?.slice(0, 2).map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* QS Rank */}
                  {university.qsRank && (
                    <div className="mb-3">
                      <span className="text-slate-500 text-sm">QS Rank: </span>
                      <span className="text-white font-semibold">
                        #{university.qsRank}
                      </span>
                    </div>
                  )}

                  {/* Description */}
                  <p className="text-slate-400 text-sm mb-4 line-clamp-3">
                    {university.description ||
                      "Discover what this university has to offer."}
                  </p>

                  {/* View Details Button */}
                  <Link href={`/universities/${university.id}`}>
                    <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-medium transition-all transform hover:scale-[1.02]">
                      View Details
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && filteredUniversities.length > 0 && (
          <div className="flex justify-center items-center gap-2 mt-12">
            <button className="w-10 h-10 bg-slate-800 text-slate-400 rounded-lg hover:bg-slate-700 transition">
              <svg
                className="w-5 h-5 mx-auto"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
            <button className="w-10 h-10 bg-indigo-600 text-white rounded-lg font-medium">
              1
            </button>
            <button className="w-10 h-10 bg-slate-800 text-slate-400 rounded-lg hover:bg-slate-700 transition">
              2
            </button>
            <button className="w-10 h-10 bg-slate-800 text-slate-400 rounded-lg hover:bg-slate-700 transition">
              3
            </button>
            <button className="w-10 h-10 bg-slate-800 text-slate-400 rounded-lg hover:bg-slate-700 transition">
              ...
            </button>
            <button className="w-10 h-10 bg-slate-800 text-slate-400 rounded-lg hover:bg-slate-700 transition">
              <svg
                className="w-5 h-5 mx-auto"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
