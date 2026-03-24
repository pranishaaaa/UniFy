"use client";

import Link from "next/link";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";

const users = [
	{ id: "u1", name: "Ava Stone", email: "ava@example.com", role: "Student", status: "active", memberSince: "2025-11-10" },
	{ id: "u2", name: "Leo Grant", email: "leo@example.com", role: "University", status: "active", memberSince: "2025-10-02" },
	{ id: "u3", name: "Nora Diaz", email: "nora@example.com", role: "Student", status: "inactive", memberSince: "2025-09-18" },
];

export default function AdminUsersPage() {
	return (
		<div className="space-y-6">
			<PageHeader title="User Management" subtitle="Search users and apply account actions." />
			<DataTable
				data={users}
				columns={[
					{ key: "name", header: "Name" },
					{ key: "email", header: "Email" },
					{ key: "role", header: "Role" },
					{ key: "memberSince", header: "Member Since" },
					{ key: "status", header: "Status", render: (row) => <StatusBadge status={String(row.status)} /> },
					{ key: "view", header: "View", render: (row) => <Link href={`/dashboard/admin/users/${row.id}`} className="text-primary hover:underline">Profile</Link> },
				]}
			/>
		</div>
	);
}

