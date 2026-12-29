import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type FigureId =
  | "shortlist"
  | "tuition"
  | "ucas"
  | "uk-money"
  | "canada-funds"
  | "japan-calendar";

/** Each post's picture is the one idea in it, drawn to scale. */
function Shortlist() {
  const rows = [
    { label: "Look interesting", count: 20 },
    { label: "Meet the entry rules", count: 8 },
    { label: "Worth comparing", count: 3 },
  ];
  return (
    <div className="grid w-full gap-4">
      {rows.map((row, index) => (
        <div key={row.label}>
          <div className="flex gap-[2.2%]">
            {Array.from({ length: 20 }, (_, dot) => (
              <span
                key={dot}
                className={cn(
                  "aspect-square flex-1 rounded-full",
                  dot >= row.count
                    ? "bg-white/10"
                    : index === 2
                      ? "bg-accent-400"
                      : "bg-primary-300",
                )}
              />
            ))}
          </div>
          <p className="mt-1.5 text-sm text-primary-100">
            <span className="font-semibold text-white">{row.count}</span>{" "}
            {row.label.toLowerCase()}
          </p>
        </div>
      ))}
    </div>
  );
}

function Tuition() {
  const programs = [
    { name: "Program A", yearly: 15, years: 4 },
    { name: "Program B", yearly: 18, years: 3 },
  ];
  return (
    <div className="grid w-full gap-5">
      {programs.map(({ name, yearly, years }, index) => (
        <div key={name}>
          <p className="flex justify-between text-sm text-primary-100">
            <span>
              {name}, {yearly},000 a year
            </span>
            <span className="font-semibold text-white">
              {yearly * years},000
            </span>
          </p>
          <div className="mt-1.5 flex gap-1">
            {Array.from({ length: years }, (_, year) => (
              <span
                key={year}
                style={{ width: `${(yearly / 60) * 100}%` }}
                className={cn(
                  "h-9 rounded-sm",
                  index === 0 ? "bg-primary-500" : "bg-primary-300",
                )}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Ucas() {
  const questions = ["Why this course", "How you studied for it", "What else"];
  return (
    <div className="w-full">
      <div className="grid gap-2">
        {questions.map((question, index) => (
          <div
            key={question}
            className="flex items-center gap-3 rounded-md bg-white/10 px-4 py-3 text-sm text-white"
          >
            <span className="font-bold text-primary-300">{index + 1}</span>
            {question}
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-primary-100">
        <span className="text-xl font-semibold text-white">4,000</span>{" "}
        characters shared by all three
      </p>
    </div>
  );
}

function UkMoney() {
  return (
    <div className="w-full">
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: 28 }, (_, day) => (
          <span
            key={day}
            className="grid h-7 place-items-center rounded-sm bg-primary-300 text-xs font-semibold text-primary-950"
          >
            {day + 1}
          </span>
        ))}
      </div>
      <p className="mt-4 text-sm text-primary-100">
        The full amount, held{" "}
        <span className="font-semibold text-white">28 days in a row</span>
      </p>
    </div>
  );
}

function CanadaFunds() {
  const rows = [
    { people: "1 person", amount: 23448 },
    { people: "2 people", amount: 29192 },
    { people: "3 people", amount: 35888 },
    { people: "4 people", amount: 43572 },
  ];
  return (
    <div className="grid w-full gap-3">
      {rows.map(({ people, amount }) => (
        <div key={people}>
          <p className="flex justify-between text-sm text-primary-100">
            <span>{people}</span>
            <span className="font-semibold text-white">
              CAN${amount.toLocaleString("en-US")}
            </span>
          </p>
          <div className="mt-1 h-3 rounded-sm bg-white/10">
            <div
              className="h-full rounded-sm bg-primary-300"
              style={{ width: `${(amount / 43572) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function JapanCalendar() {
  const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  const apply = new Set(["Feb", "Mar", "Jul"]);
  const exam = new Set(["Jun", "Nov"]);
  return (
    <div className="w-full">
      <div className="grid grid-cols-4 gap-1.5">
        {months.map((month) => (
          <span
            key={month}
            className={cn(
              "grid h-11 place-items-center rounded-md text-sm font-semibold",
              exam.has(month)
                ? "bg-accent-400 text-accent-950"
                : apply.has(month)
                  ? "bg-primary-300 text-primary-950"
                  : "bg-white/10 text-primary-100",
            )}
          >
            {month}
          </span>
        ))}
      </div>
      <div className="mt-4 flex gap-5 text-sm text-primary-100">
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-sm bg-primary-300" /> Apply
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-sm bg-accent-400" /> Exam
        </span>
      </div>
    </div>
  );
}

const figures: Record<FigureId, { alt: string; render: () => ReactNode }> = {
  shortlist: {
    alt: "Twenty universities narrowed to eight, then to three",
    render: Shortlist,
  },
  tuition: {
    alt: "Four years at 15,000 costs 60,000. Three years at 18,000 costs 54,000.",
    render: Tuition,
  },
  ucas: {
    alt: "Three questions sharing one limit of 4,000 characters",
    render: Ucas,
  },
  "uk-money": {
    alt: "Twenty-eight consecutive days, all filled in",
    render: UkMoney,
  },
  "canada-funds": {
    alt: "Yearly living costs to show: 23,448 Canadian dollars for one person, 29,192 for two, 35,888 for three and 43,572 for four",
    render: CanadaFunds,
  },
  "japan-calendar": {
    alt: "Calendar: apply in February and March for the June exam, or in July for the November exam",
    render: JapanCalendar,
  },
};

export function PostFigure({
  id,
  className,
}: {
  id: FigureId;
  className?: string;
}) {
  const { alt, render: Render } = figures[id];
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "flex items-center rounded-xl bg-primary-800 p-6 dark:bg-primary-900",
        className,
      )}
    >
      <Render />
    </div>
  );
}
