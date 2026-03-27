"use client";

import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

type MenuItem = {
  label: string;
  href?: string;
  onClick?: () => Promise<void> | void;
  destructive?: boolean;
};

export function NavProfileMenu({
  name,
  email,
  items,
}: {
  name: string;
  email: string;
  items: MenuItem[];
}) {
  const router = useRouter();
  const initials = name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative size-9 rounded-full bg-linear-to-br from-primary/80 to-accent/80 text-primary-foreground shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30"
        >
          <span className="text-xs font-bold">{initials || "U"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-64 border-border/60 bg-card/95 backdrop-blur-xl"
      >
        <DropdownMenuLabel>
          <div className="flex items-center gap-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-linear-to-br from-primary/80 to-accent/80 text-xs font-bold text-primary-foreground">
              {initials || "U"}
            </div>
            <div className="min-w-0 space-y-0.5">
              <p className="truncate text-sm font-semibold text-foreground">
                {name}
              </p>
              <p className="truncate text-xs text-muted-foreground">{email}</p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {items.map((item) => (
          <DropdownMenuItem
            key={item.label}
            variant={item.destructive ? "destructive" : "default"}
            onSelect={async () => {
              if (item.onClick) {
                await item.onClick();
              } else if (item.href) {
                router.push(item.href);
              }
            }}
          >
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
