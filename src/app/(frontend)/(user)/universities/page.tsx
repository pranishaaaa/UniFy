"use client";

import { useMemo, useState } from "react";
import { UniversityCard } from "@/components/cards/university-card";
import { PageHeader } from "@/components/shared/page-header";
import { Input } from "@/components/ui/input";
import { mockUniversities } from "@/lib/mock-frontend";

export default function UniversitiesBrowsePage() {
	const [query, setQuery] = useState("");
	const [country, setCountry] = useState("all");

	const filtered = useMemo(
		() =>
			mockUniversities.filter((uni) => {
				const matchesQuery =
					uni.name.toLowerCase().includes(query.toLowerCase()) ||
					uni.location.toLowerCase().includes(query.toLowerCase()) ||
					uni.description.toLowerCase().includes(query.toLowerCase());
				const matchesCountry =
					country === "all" || uni.location.toLowerCase().includes(country);
				return matchesQuery && matchesCountry;
			}),
		[country, query],
	);

	return (
		<div className="mx-auto max-w-7xl px-6 py-8">
			<PageHeader
				title="Discover Universities"
				subtitle="Search by country, compare options, and build your shortlist."
				badge={
					<span className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700">
						{filtered.length} matches
					</span>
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
						<option value="united kingdom">United Kingdom</option>
						<option value="canada">Canada</option>
						<option value="australia">Australia</option>
					</select>
				</aside>

				<section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
					{filtered.map((university) => (
						<UniversityCard key={university.id} university={university} />
					))}
				</section>
			</div>
		</div>
	);
}

