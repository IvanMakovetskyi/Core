import "@fontsource-variable/outfit";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import "./appearance.css";
import "./knowledge.css";
import "./operations.css";
import "./statistics.css";
import { connection } from "next/server";
import { Shell } from "@/components/shell";
export const metadata = {
  title: "ORBIT · Personal workspace",
  description: "Your local workspace for planning, focus and knowledge.",
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const connected =
    !!process.env.DATABASE_URL && process.env.ORBIT_DEMO !== "1";
  return (
    <html lang="en">
      <body>
        <Shell connected={connected}>{children}</Shell>
      </body>
    </html>
  );
}
