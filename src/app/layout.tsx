import "@fontsource-variable/outfit";
import "./globals.css";
import "./knowledge.css";
import "./operations.css";
import { Shell } from "@/components/shell";
export const metadata = {
  title: "ORBIT · Personal workspace",
  description: "Your local workspace for planning, focus and knowledge.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
