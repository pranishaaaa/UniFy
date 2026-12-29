/** Map positions for the countries in the catalog. Unknown countries simply get no pin. */
export const COUNTRY_COORDS: Record<string, [lat: number, lon: number]> = {
  Japan: [36.5, 138],
  France: [46.6, 2.4],
  Germany: [51.1, 10.4],
  "United Kingdom": [53, -1.5],
  India: [22.5, 79],
  Switzerland: [46.8, 8.2],
  Canada: [52, -100],
  Netherlands: [52.2, 5.3],
  Sweden: [60, 15],
  Ireland: [53.2, -8],
  Singapore: [1.35, 103.8],
  Australia: [-25, 134],
  "United States": [39, -98],
  "New Zealand": [-41.5, 173],
  Nepal: [28.2, 84],
  China: [35, 104],
  "South Korea": [36.5, 128],
  Italy: [42.8, 12.6],
  Spain: [40.2, -3.6],
  Norway: [61, 9],
  Denmark: [56, 9.5],
  Finland: [62.5, 26],
  Austria: [47.6, 14],
  Belgium: [50.6, 4.7],
  "South Africa": [-29, 25],
  Brazil: [-10, -52],
  Malaysia: [4, 102],
  "United Arab Emirates": [24, 54],
};

export type CountryCount = { name: string; count: number };

/** Locations look like "Ontario, Canada"; the country is always the last part. */
export function countByCountry(
  universities: { location: string }[],
): CountryCount[] {
  const counts = new Map<string, number>();
  for (const { location } of universities) {
    const country = location.split(",").at(-1)?.trim();
    if (country) counts.set(country, (counts.get(country) ?? 0) + 1);
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}
