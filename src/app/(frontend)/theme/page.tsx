"use client";

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from "@/components/ui/table";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

export default function ThemePage() {
  return (
    <main className="m-8">
      <ThemeToggle />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Accent/Color</TableHead>
            <TableHead>Primary</TableHead>
            <TableHead>Secondary</TableHead>
            <TableHead>Accent</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          <TableRow key="50">
            <TableCell className="font-mono">50</TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-primary-50")}></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div
                className={cn("h-8 w-8 rounded-sm", "bg-secondary-50")}
              ></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-accent-50")}></div>
            </TableCell>
          </TableRow>

          <TableRow key="100">
            <TableCell className="font-mono">100</TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-primary-100")}></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div
                className={cn("h-8 w-8 rounded-sm", "bg-secondary-100")}
              ></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-accent-100")}></div>
            </TableCell>
          </TableRow>

          <TableRow key="200">
            <TableCell className="font-mono">200</TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-primary-200")}></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div
                className={cn("h-8 w-8 rounded-sm", "bg-secondary-200")}
              ></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-accent-200")}></div>
            </TableCell>
          </TableRow>

          <TableRow key="300">
            <TableCell className="font-mono">300</TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-primary-300")}></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div
                className={cn("h-8 w-8 rounded-sm", "bg-secondary-300")}
              ></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-accent-300")}></div>
            </TableCell>
          </TableRow>

          <TableRow key="400">
            <TableCell className="font-mono">400</TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-primary-400")}></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div
                className={cn("h-8 w-8 rounded-sm", "bg-secondary-400")}
              ></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-accent-400")}></div>
            </TableCell>
          </TableRow>

          <TableRow key="500">
            <TableCell className="font-mono">500</TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-primary-500")}></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div
                className={cn("h-8 w-8 rounded-sm", "bg-secondary-500")}
              ></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-accent-500")}></div>
            </TableCell>
          </TableRow>

          <TableRow key="600">
            <TableCell className="font-mono">600</TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-primary-600")}></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div
                className={cn("h-8 w-8 rounded-sm", "bg-secondary-600")}
              ></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-accent-600")}></div>
            </TableCell>
          </TableRow>

          <TableRow key="700">
            <TableCell className="font-mono">700</TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-primary-700")}></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div
                className={cn("h-8 w-8 rounded-sm", "bg-secondary-700")}
              ></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-accent-700")}></div>
            </TableCell>
          </TableRow>

          <TableRow key="800">
            <TableCell className="font-mono">800</TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-primary-800")}></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div
                className={cn("h-8 w-8 rounded-sm", "bg-secondary-800")}
              ></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-accent-800")}></div>
            </TableCell>
          </TableRow>

          <TableRow key="900">
            <TableCell className="font-mono">900</TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-primary-900")}></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div
                className={cn("h-8 w-8 rounded-sm", "bg-secondary-900")}
              ></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-accent-900")}></div>
            </TableCell>
          </TableRow>

          <TableRow key="950">
            <TableCell className="font-mono">950</TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-primary-950")}></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div
                className={cn("h-8 w-8 rounded-sm", "bg-secondary-950")}
              ></div>
            </TableCell>

            <TableCell className="p-2 text-sm text-foreground">
              <div className={cn("h-8 w-8 rounded-sm", "bg-accent-950")}></div>
            </TableCell>
          </TableRow>
        </TableBody>

        <TableCaption>Theme palette — shades per group</TableCaption>
      </Table>

      <section className="mt-6 ml-16">
        <h3 className="mb-2 font-medium">Helpers</h3>
        <div className="flex flex-wrap gap-4">
          <div key="success" className="flex items-center gap-3">
            <div
              className={cn("w-8 h-8 rounded-sm", "bg-success")}
              aria-hidden
            />
            <div className="font-medium">success</div>
          </div>

          <div key="error" className="flex items-center gap-3">
            <div className={cn("w-8 h-8 rounded-sm", "bg-error")} aria-hidden />
            <div className="font-medium">error</div>
          </div>

          <div key="warning" className="flex items-center gap-3">
            <div
              className={cn("w-8 h-8 rounded-sm", "bg-warning")}
              aria-hidden
            />
            <div className="font-medium">warning</div>
          </div>

          <div key="info" className="flex items-center gap-3">
            <div className={cn("w-8 h-8 rounded-sm", "bg-info")} aria-hidden />
            <div className="font-medium">info</div>
          </div>
        </div>
      </section>
    </main>
  );
}
