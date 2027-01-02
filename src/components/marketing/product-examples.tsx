import { Check, FileText, Search } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";

/** Small stand-ins for real screens. They use made-up entries and say so to screen readers. */
const frame = "rounded-xl border bg-card p-5 text-sm";

export function SearchExample() {
  return (
    <div role="img" aria-label="Example search with filters" className={frame}>
      <div className="flex items-center gap-2.5 rounded-lg border border-input px-3 py-2.5">
        <Search className="size-4 text-muted-foreground" />
        Data Science
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {["Master", "Netherlands"].map((filter) => (
          <span
            key={filter}
            className="rounded-md bg-primary-100 px-2.5 py-1 font-medium text-primary-800 dark:bg-primary-900 dark:text-primary-200"
          >
            {filter}
          </span>
        ))}
      </div>
    </div>
  );
}

export function CompareExample() {
  const rows = [
    { label: "Programs", a: "42", b: "31", best: true },
    { label: "Degrees", a: "Master", b: "Master, PhD", best: false },
    { label: "Lowest tuition", a: "$9,400", b: "$12,800", best: true },
  ];
  return (
    <div role="img" aria-label="Example comparison" className={frame}>
      <div className="grid grid-cols-[1.2fr_1fr_1fr] gap-x-3 pb-2.5 font-semibold">
        <span />
        <span>First choice</span>
        <span>Second</span>
      </div>
      {rows.map((row) => (
        <div
          key={row.label}
          className="grid grid-cols-[1.2fr_1fr_1fr] gap-x-3 border-t py-2.5"
        >
          <span className="text-muted-foreground">{row.label}</span>
          <span className="flex items-center gap-1 font-medium">
            {row.a}
            {row.best ? <Check className="size-3.5 text-primary" /> : null}
          </span>
          <span>{row.b}</span>
        </div>
      ))}
    </div>
  );
}

export function ApplyExample() {
  return (
    <div role="img" aria-label="Example application form" className={frame}>
      <dl className="grid gap-2.5">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Name, email and phone</dt>
          <dd className="font-medium text-primary">From your profile</dd>
        </div>
        <div className="flex justify-between border-t pt-2.5">
          <dt className="text-muted-foreground">Statement</dt>
          <dd className="font-medium">1,240 of 4,000</dd>
        </div>
        <div className="flex justify-between border-t pt-2.5">
          <dt className="text-muted-foreground">Documents</dt>
          <dd className="flex items-center gap-1.5 font-medium">
            <FileText className="size-4 text-muted-foreground" /> 2 links
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function StatusExample() {
  return (
    <div
      role="img"
      aria-label="Example list of applications and their status"
      className={frame}
    >
      {[
        ["Master in Data Science", "Accepted"],
        ["Master in Law", "Pending"],
        ["Master in Psychology", "Rejected"],
      ].map(([program, status]) => (
        <div
          key={program}
          className="flex items-center justify-between gap-3 border-t py-2.5 first:border-0 first:pt-0 last:pb-0"
        >
          <span className="font-medium">{program}</span>
          <StatusBadge status={status} />
        </div>
      ))}
    </div>
  );
}
