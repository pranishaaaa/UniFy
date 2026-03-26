"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

interface University {
  id: number;
  name: string;
  address: string;
  courses: string[];
  photos: string[];
}

export default function Home() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUniversities();
  }, []);

  const fetchUniversities = async () => {
    try {
      const response = await fetch("/api/universities?limit=4");
      if (response.ok) {
        const data = await response.json();
        setUniversities(data);
      }
    } catch (err) {
      console.error("Failed to fetch universities:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Navigation */}
      <nav className="bg-white border-b border-zinc-200 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-lg">🎓</span>
            </div>
            <span className="text-xl font-bold text-zinc-900">
              University Finder
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#search" className="text-zinc-600 hover:text-zinc-900">
              Search
            </a>
            <a href="#compare" className="text-zinc-600 hover:text-zinc-900">
              Compare
            </a>
            <a href="#resources" className="text-zinc-600 hover:text-zinc-900">
              Resources
            </a>
            <a href="#about" className="text-zinc-600 hover:text-zinc-900">
              About
            </a>
          </div>
          <Link
            href="/register"
            className="px-6 py-2 bg-primary-600 text-white rounded font-medium hover:bg-primary-700 transition-colors text-sm"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        className="relative h-[600px] bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('/university-bg.jpg')",
        }}
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 max-w-4xl leading-tight">
            Find the Perfect University for Your Future
          </h1>
          <p className="text-xl text-white/90 mb-10 max-w-2xl font-light">
            Explore thousands of universities, compare your options, and find
            the perfect fit to achieve your academic goals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/login"
              className="px-8 py-3 bg-primary-600 text-white rounded font-semibold hover:bg-primary-700 transition-colors text-center"
            >
              Discover Universities
            </Link>
            <Link
              href="/register"
              className="px-8 py-3 bg-white/10 backdrop-blur-sm text-white border border-white/30 rounded font-semibold hover:bg-white/20 transition-colors text-center"
            >
              Get Personalized Recommendations
            </Link>
          </div>
        </div>
      </section>

      {/* Everything You Need Section */}
      <section id="about" className="py-24 bg-zinc-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-4">
              Everything You Need in One Place
            </h2>
            <p className="text-lg text-zinc-600 max-w-2xl mx-auto">
              University Finder is designed to simplify your search. We provide
              the tools and insights you need to make an informed decision about
              your education.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow text-center group">
              <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-100 transition-colors">
                <span className="text-2xl text-primary-600">🔍</span>
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-3">
                Search & Explore
              </h3>
              <p className="text-zinc-600 text-sm leading-relaxed">
                Effortlessly search our extensive database of universities
                worldwide.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow text-center group">
              <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-100 transition-colors">
                <span className="text-2xl text-primary-600">⚖️</span>
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-3">
                Compare Side-by-Side
              </h3>
              <p className="text-zinc-600 text-sm leading-relaxed">
                Analyze universities on key metrics to find the best match for
                you.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow text-center group">
              <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-100 transition-colors">
                <span className="text-2xl text-primary-600">✨</span>
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-3">
                Personalized AI Recommendations
              </h3>
              <p className="text-zinc-600 text-sm leading-relaxed">
                Receive tailored suggestions based on your unique profile and
                preferences.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow text-center group">
              <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-100 transition-colors">
                <span className="text-2xl text-primary-600">📝</span>
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-3">
                Quick & Easy Application
              </h3>
              <p className="text-zinc-600 text-sm leading-relaxed">
                Streamline your application process directly through our
                platform.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Top Universities Section */}
      <section id="search" className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 text-center mb-16">
            Explore Top Universities
          </h2>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <svg
                className="animate-spin h-8 w-8 text-primary-600"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            </div>
          ) : universities.length > 0 ? (
            <div className="grid md:grid-cols-4 gap-8">
              {universities.map((university) => (
                <div
                  key={university.id}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 group"
                >
                  <div className="h-48 overflow-hidden bg-linear-to-br from-primary-100 to-primary-200 relative">
                    {university.photos?.[0] ? (
                      <Image
                        src={university.photos[0]}
                        alt={university.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-6xl">🏛️</span>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-zinc-900 mb-1">
                      {university.name}
                    </h3>
                    <p className="text-zinc-500 text-xs mb-3 uppercase tracking-wide">
                      {university.address}
                    </p>
                    <div className="flex items-center gap-1 mb-5">
                      <span className="text-accent-500 text-sm">⭐</span>
                      <span className="text-zinc-700 text-sm font-medium">
                        New
                      </span>
                    </div>
                    <Link
                      href={`/university/dashboard?id=${university.id}`}
                      className="block w-full py-2.5 text-primary-600 bg-primary-50 hover:bg-primary-100 font-medium rounded-lg transition-colors text-sm text-center"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-4 gap-8">
              {/* Fallback static cards if no data from API */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 group">
                <div className="h-48 overflow-hidden relative">
                  <Image
                    src="/photo-1541339907198-e08756dedf3f.avif"
                    alt="Stanford University"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-zinc-900 mb-1">
                    Stanford University
                  </h3>
                  <p className="text-zinc-500 text-xs mb-3 uppercase tracking-wide">
                    Palo Alto, CA
                  </p>
                  <div className="flex items-center gap-1 mb-5">
                    <span className="text-accent-500 text-sm">⭐</span>
                    <span className="text-zinc-700 text-sm font-medium">
                      4.9 Stars
                    </span>
                  </div>
                  <Link
                    href="/login"
                    className="block w-full py-2.5 text-primary-600 bg-primary-50 hover:bg-primary-100 font-medium rounded-lg transition-colors text-sm text-center"
                  >
                    View Details
                  </Link>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 group">
                <div className="h-48 overflow-hidden relative">
                  <Image
                    src="/photo-1541339907198-e08756dedf3f.avif"
                    alt="MIT"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-zinc-900 mb-1">MIT</h3>
                  <p className="text-zinc-500 text-xs mb-3 uppercase tracking-wide">
                    Cambridge, MA
                  </p>
                  <div className="flex items-center gap-1 mb-5">
                    <span className="text-accent-500 text-sm">⭐</span>
                    <span className="text-zinc-700 text-sm font-medium">
                      4.9 Stars
                    </span>
                  </div>
                  <Link
                    href="/login"
                    className="block w-full py-2.5 text-primary-600 bg-primary-50 hover:bg-primary-100 font-medium rounded-lg transition-colors text-sm text-center"
                  >
                    View Details
                  </Link>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 group">
                <div className="h-48 overflow-hidden relative">
                  <Image
                    src="/photo-1541339907198-e08756dedf3f.avif"
                    alt="Harvard University"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-zinc-900 mb-1">
                    Harvard University
                  </h3>
                  <p className="text-zinc-500 text-xs mb-3 uppercase tracking-wide">
                    Cambridge, MA
                  </p>
                  <div className="flex items-center gap-1 mb-5">
                    <span className="text-accent-500 text-sm">⭐</span>
                    <span className="text-zinc-700 text-sm font-medium">
                      4.8 Stars
                    </span>
                  </div>
                  <Link
                    href="/login"
                    className="block w-full py-2.5 text-primary-600 bg-primary-50 hover:bg-primary-100 font-medium rounded-lg transition-colors text-sm text-center"
                  >
                    View Details
                  </Link>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 group">
                <div className="h-48 overflow-hidden relative">
                  <Image
                    src="/photo-1541339907198-e08756dedf3f.avif"
                    alt="University of Cambridge"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-zinc-900 mb-1">
                    University of Cambridge
                  </h3>
                  <p className="text-zinc-500 text-xs mb-3 uppercase tracking-wide">
                    Cambridge, UK
                  </p>
                  <div className="flex items-center gap-1 mb-5">
                    <span className="text-accent-500 text-sm">⭐</span>
                    <span className="text-zinc-700 text-sm font-medium">
                      4.8 Stars
                    </span>
                  </div>
                  <Link
                    href="/login"
                    className="block w-full py-2.5 text-primary-600 bg-primary-50 hover:bg-primary-100 font-medium rounded-lg transition-colors text-sm text-center"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="compare" className="py-24 bg-zinc-50">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 text-center mb-4">
            How It Works
          </h2>
          <p className="text-lg text-zinc-600 text-center mb-20 max-w-2xl mx-auto">
            Your journey to the perfect university in three simple steps.
          </p>

          <div className="relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-8 left-[16%] right-[16%] h-0.5 bg-zinc-200 border-t-2 border-dashed border-zinc-300 z-0"></div>

            <div className="grid md:grid-cols-3 gap-12 relative z-10">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6 shadow-lg shadow-primary-200">
                  1
                </div>
                <h3 className="text-xl font-bold text-zinc-900 mb-3">Search</h3>
                <p className="text-zinc-600 text-sm leading-relaxed px-4">
                  Tell us what you&apos;re looking for—from study fields to
                  location preferences.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6 shadow-lg shadow-primary-200">
                  2
                </div>
                <h3 className="text-xl font-bold text-zinc-900 mb-3">
                  Compare
                </h3>
                <p className="text-zinc-600 text-sm leading-relaxed px-4">
                  Compare your top choices side-by-side on fees, rankings, and
                  courses.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6 shadow-lg shadow-primary-200">
                  3
                </div>
                <h3 className="text-xl font-bold text-zinc-900 mb-3">Apply</h3>
                <p className="text-zinc-600 text-sm leading-relaxed px-4">
                  Once you&apos;ve found your match, apply directly through our
                  streamlined portal.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary-600">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Find Your Future?
          </h2>
          <p className="text-xl text-primary-100 mb-10 max-w-2xl mx-auto">
            Your dream university is just a few clicks away. Start your search
            today and take the next step in your academic journey.
          </p>
          <Link
            href="/register"
            className="inline-block px-10 py-4 bg-white text-primary-600 rounded-lg font-bold text-lg hover:bg-zinc-50 transition-colors shadow-lg"
          >
            Start Finding Universities
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer
        id="resources"
        className="bg-white text-zinc-900 py-16 border-t border-zinc-100"
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center">
                  <span className="text-white font-bold">🎓</span>
                </div>
                <span className="text-xl font-bold text-zinc-900">
                  University Finder
                </span>
              </div>
              <p className="text-zinc-500 text-sm leading-relaxed mb-6">
                Making university search simple and effective for students
                worldwide.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-zinc-900 mb-6">Company</h4>
              <ul className="space-y-3 text-zinc-500 text-sm">
                <li>
                  <Link
                    href="/#about"
                    className="hover:text-primary-600 transition-colors"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/register"
                    className="hover:text-primary-600 transition-colors"
                  >
                    Careers
                  </Link>
                </li>
                <li>
                  <Link
                    href="/register"
                    className="hover:text-primary-600 transition-colors"
                  >
                    Press
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-zinc-900 mb-6">Resources</h4>
              <ul className="space-y-3 text-zinc-500 text-sm">
                <li>
                  <Link
                    href="/dashboard"
                    className="hover:text-primary-600 transition-colors"
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/compare"
                    className="hover:text-primary-600 transition-colors"
                  >
                    Guides
                  </Link>
                </li>
                <li>
                  <Link
                    href="/theme"
                    className="hover:text-primary-600 transition-colors"
                  >
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-zinc-900 mb-6">Legal</h4>
              <ul className="space-y-3 text-zinc-500 text-sm">
                <li>
                  <Link
                    href="/terms"
                    className="hover:text-primary-600 transition-colors"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="hover:text-primary-600 transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center border-t border-zinc-100 pt-8">
            <div>
              <h4 className="font-bold text-zinc-900 mb-2">
                Subscribe to our newsletter
              </h4>
              <p className="text-zinc-500 text-sm mb-4">
                Get the latest university updates and tips.
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="px-4 py-2 bg-white text-zinc-900 rounded border border-zinc-200 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 w-full max-w-xs"
                />
                <Link
                  href="/register"
                  className="px-6 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 transition-colors text-sm font-medium inline-flex items-center"
                >
                  Subscribe
                </Link>
              </div>
            </div>
            <div className="text-right">
              <p className="text-zinc-400 text-xs">
                © 2024 University Finder. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
