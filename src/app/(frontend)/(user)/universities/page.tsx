"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { UniversityCard } from "@/components/cards/university-card";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

type University = {
	id: string;
	name: string;
	description: string | null;
	location: string;
	photos: string[];
};

type Course = {
	id: string;
	universityId: string;
};

type Favorite = {
	id: string;
	universityId: string;
};

export default function UniversitiesBrowsePage() {
	const [query, setQuery] = useState("");
	const [country, setCountry] = useState("all");
	const [universities, setUniversities] = useState<University[]>([]);
	const [courses, setCourses] = useState<Course[]>([]);
	const [favorites, setFavorites] = useState<Favorite[]>([]);
	const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const load = async () => {
			setIsLoading(true);
			setError(null);

			try {
				const [universitiesData, coursesData, favoritesData] = await Promise.all([
					apiFetch<University[]>("/api/universities"),
					apiFetch<Course[]>("/api/courses"),
					apiFetch<Favorite[]>("/api/favorites"),
				]);

				setUniversities(universitiesData);
				setCourses(coursesData);
				setFavorites(favoritesData);
			} catch (err) {
				setError(err instanceof Error ? err.message : "Failed to load universities");
			} finally {
				setIsLoading(false);
			}
		};

		void load();
	}, []);

	const coursesCountByUniversity = useMemo(() => {
		return courses.reduce<Record<string, number>>((acc, course) => {
			acc[course.universityId] = (acc[course.universityId] ?? 0) + 1;
			return acc;
		}, {});
	}, [courses]);

	const favoriteIdByUniversity = useMemo(() => {
		return favorites.reduce<Record<string, string>>((acc, favorite) => {
			acc[favorite.universityId] = favorite.id;
			return acc;
		}, {});
	}, [favorites]);

	const countries = useMemo(() => {
		return Array.from(
			new Set(
				universities
					.map((uni) => uni.location.split(",").at(-1)?.trim())
					.filter((value): value is string => Boolean(value)),
			),
		).sort();
	}, [universities]);

	const filtered = useMemo(
		() =>
			universities.filter((uni) => {
				const loweredQuery = query.toLowerCase();
				const matchesQuery =
					uni.name.toLowerCase().includes(loweredQuery) ||
					uni.location.toLowerCase().includes(loweredQuery) ||
					(uni.description ?? "").toLowerCase().includes(loweredQuery);

				const selectedCountry = country.toLowerCase();
				const matchesCountry =
					country === "all" || uni.location.toLowerCase().includes(selectedCountry);

				return matchesQuery && matchesCountry;
			}),
		[country, query, universities],
	);

	const handleToggleFavorite = async (universityId: string) => {
		const existingFavoriteId = favoriteIdByUniversity[universityId];

		try {
			if (existingFavoriteId) {
				await apiFetch(`/api/favorites/${existingFavoriteId}`, { method: "DELETE" });
				setFavorites((prev) => prev.filter((favorite) => favorite.id !== existingFavoriteId));
				return;
			}

			const created = await apiFetch<Favorite>("/api/favorites", {
				method: "POST",
				body: JSON.stringify({ universityId }),
			});

			setFavorites((prev) => [created, ...prev]);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to update favorites");
		}
	};

	const handleToggleCompare = (universityId: string) => {
		setSelectedForCompare((prev) => {
			if (prev.includes(universityId)) {
				return prev.filter((id) => id !== universityId);
			}

			if (prev.length >= 3) {
				return prev;
			}

			return [...prev, universityId];
		});
	};

	const compareHref = `/universities/compare?ids=${selectedForCompare.join(",")}`;

	return (
		<div className="mx-auto max-w-7xl px-6 py-8">
			<PageHeader
				title="Discover Universities"
				subtitle="Search, save favorites, and compare up to 3 universities side-by-side."
				badge={
					<span className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700">
						{filtered.length} matches
					</span>
				}
				actions={
					selectedForCompare.length >= 2 ? (
						<Button asChild>
							<Link href={compareHref}>Compare Selected ({selectedForCompare.length})</Link>
						</Button>
					) : (
						<Button disabled>Compare Selected ({selectedForCompare.length})</Button>
					)
				}
			/>

			<div className="grid gap-6 lg:grid-cols-[280px_1fr]">
				<aside className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
					<h2 className="font-semibold">Filters</h2>
					<Input
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder="University, city, keyword..."
					/>
					<select
						className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
						value={country}
						onChange={(e) => setCountry(e.target.value)}
					>
						<option value="all">All countries</option>
						{countries.map((item) => (
							<option key={item} value={item.toLowerCase()}>
								{item}
							</option>
						))}
					</select>
					<p className="text-xs text-muted-foreground">Select up to 3 universities for comparison.</p>
				</aside>

				<section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
					{error ? <p className="text-sm text-destructive">{error}</p> : null}
					{isLoading ? <p className="text-sm text-muted-foreground">Loading universities...</p> : null}
					{!isLoading && filtered.length === 0 ? (
						<p className="text-sm text-muted-foreground">No universities match your filters.</p>
					) : null}

					{filtered.map((university) => (
						<UniversityCard
							key={university.id}
							university={{
								id: university.id,
								name: university.name,
								location: university.location,
								photos: university.photos,
								description: university.description,
								coursesCount: coursesCountByUniversity[university.id] ?? 0,
								isFavorite: Boolean(favoriteIdByUniversity[university.id]),
								onToggleFavorite: handleToggleFavorite,
								isSelectedForCompare: selectedForCompare.includes(university.id),
								onToggleCompare: handleToggleCompare,
							}}
						/>
					))}
				</section>
			</div>
		</div>
	);
}

