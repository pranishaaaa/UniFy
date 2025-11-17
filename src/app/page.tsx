import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function HomePage() {
  return (
    <>
      <ThemeToggle />
      <h1 className="text-red-500 dark:text-blue-500">Hello World!</h1>
      <h2 className="text-blue-500 dark:text-red-500">Welcome to UniFy</h2>
    </>
  );
}
