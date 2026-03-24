import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";

export default function UniversityDetailsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="University Details" subtitle="Manage profile information shown to students." />

      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Basic Information</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Input defaultValue="Northbridge University" />
          <Input defaultValue="United Kingdom" />
          <Input defaultValue="London" />
          <Input defaultValue="1908" />
          <Input defaultValue="https://northbridge.example" />
          <Input defaultValue="+44 20 1234 5678" />
        </div>
        <Button className="mt-4">Save Basic Info</Button>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Media & Stats</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Input defaultValue="Banner URL" />
          <Input defaultValue="Logo URL" />
          <Input defaultValue="Acceptance Rate 24%" />
          <Input defaultValue="Student Population 32,000" />
        </div>
        <Button className="mt-4">Save Media & Stats</Button>
      </section>
    </div>
  );
}
