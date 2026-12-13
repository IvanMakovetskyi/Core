import { Card } from "@/components/ui";
import {
  IconFamily,
  Network,
  CalendarDays,
  Settings2,
  BellRing,
  Check,
} from "@/components/icons";
import { useData } from "@/services/workspace";
import { setting } from "./jarvis/preferences";

export function Appearance() {
  const { settings: s } = useData();
  return (
    <>
      <Card title="Typeface" className="stack">
        {(["Outfit", "Space Grotesk", "Manrope"] as const).map((font) => (
          <button
            key={font}
            data-font={font}
            aria-pressed={(s.font || "Outfit") === font}
            className="preference"
            onClick={() => setting("font", font)}
          >
            <span className="sample">Aa</span>
            <span>{font}</span>
            {(s.font || "Outfit") === font && <Check />}
          </button>
        ))}
      </Card>
      <Card title="Icon library" className="stack">
        {(["Phosphor", "Lucide"] as const).map((icons) => (
          <IconFamily key={icons} value={icons}>
            <button
              className="preference"
              aria-pressed={(s.icons || "Phosphor") === icons}
              onClick={() => setting("icons", icons)}
            >
              <span className="row">
                <Network />
                <CalendarDays />
                <BellRing />
                <Settings2 />
              </span>
              <span>
                {icons}
                <small>{icons === "Phosphor" ? "Duotone" : "Outline"}</small>
              </span>
              {(s.icons || "Phosphor") === icons && <Check />}
            </button>
          </IconFamily>
        ))}
      </Card>
    </>
  );
}
