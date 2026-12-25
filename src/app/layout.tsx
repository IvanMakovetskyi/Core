import "./globals.css";
import "./graphite/system.css";
import "./graphite/agent.css";
import "./graphite/calendar.css";
import "./graphite/drawing.css";
import "./graphite/graph.css";
import "./graphite/money.css";
import "./graphite/notes.css";
import "./graphite/overview.css";
import "./graphite/projects.css";
import "./graphite/quicknote.css";
import "./graphite/review.css";
import "./graphite/rings.css";
import "./graphite/settings.css";

import "./graphite/tasking.css";
import "./graphite/tuning.css";
export const metadata = {
  title: "core · Personal workspace",
  description: "Your local workspace for planning, focus and knowledge.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
