export const dynamic = "force-dynamic";

import prisma from "@/lib/prisma";

export default async function Home() {
  const universities = await prisma.university.findMany();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center -mt-16">
      <h1 className="text-4xl font-bold mb-8">Universities</h1>
      <table className="table-auto border-collapse border border-gray-300">
        <thead>
          <tr>
            <th className="border border-gray-300 px-4 py-2">Id</th>
            <th className="border border-gray-300 px-4 py-2">Name</th>
            <th className="border border-gray-300 px-4 py-2">Address</th>
          </tr>
        </thead>
        <tbody>
          {universities.map((university) => (
            <tr key={university.id}>
              <td className="border border-gray-300 px-4 py-2">
                {university.id}
              </td>
              <td className="border border-gray-300 px-4 py-2">
                {university.name}
              </td>
              <td className="border border-gray-300 px-4 py-2">
                {university.address}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
