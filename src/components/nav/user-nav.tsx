"use client";

import Link from "next/link";
import { useAuth } from "@/providers/auth-provider";
import { NavProfileMenu } from "@/components/nav/nav-profile-menu";
import { TopNav } from "@/components/nav/top-nav";
import { UserNotificationsMenu } from "@/components/nav/user-notifications-menu";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/dashboard", label: "Home" },
  { href: "/universities", label: "Discover" },
  { href: "/universities/compare", label: "Compare" },
  { href: "/favorites", label: "Saved" },
  { href: "/profile/applications", label: "Applications" },
  { href: "/chat", label: "Messages" },
];

export function UserNav() {
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    window.location.href = "/login";
  }

  return (
    <TopNav
      homeHref="/dashboard"
      links={links}
      actions={
        <>
          <UserNotificationsMenu />
          <NavProfileMenu
            name={user?.username || "User"}
            email={user?.email || ""}
            items={[
              { label: "Edit profile", href: "/profile" },
              { label: "Log out", destructive: true, onClick: handleLogout },
            ]}
          />
        </>
      }
      mobileFooter={
        <div className="grid gap-2">
          <Button variant="outline" asChild>
            <Link href="/profile">Edit profile</Link>
          </Button>
          <Button
            variant="ghost"
            className="text-destructive"
            onClick={handleLogout}
          >
            Log out
          </Button>
        </div>
      }
    />
  );
}
