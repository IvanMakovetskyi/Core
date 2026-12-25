import { get, set } from "idb-keyval";
import { create } from "zustand";
import { z } from "zod";
import { notify } from "./workspace";
const spec = z.object({
  amount: z.number().min(0).max(100),
  shade: z.number().min(0).max(100),
  calm: z.boolean(),
  color: z.enum(["Ember", "Steel", "Moss"]),
  size: z.enum(["Normal", "Large", "Small"]),
  sunday: z.boolean(),
  clock12: z.boolean(),
  best: z.number().min(0).max(22),
  quiet: z.string(),
  keys: z.array(z.string().max(30)).length(4),
});
export type Display = z.infer<typeof spec>;
const defaults: Display = {
  amount: 70,
  shade: 30,
  calm: false,
  color: "Ember",
  size: "Normal",
  sunday: false,
  clock12: false,
  best: 9,
  quiet: "22:30 to 07:00",
  keys: ["N", "Ctrl K", "Space", "Ctrl Z"],
};
const key = "orbit.graphite.display";
export const useDisplay = create<{ prefs: Display }>(() => ({
  prefs: defaults,
}));
export async function loadDisplay() {
  try {
    const v = spec.safeParse(await get(key));
    if (v.success) useDisplay.setState({ prefs: v.data });
  } catch {
    notify("Display settings unavailable");
  }
}
export function display(patch: Partial<Display>) {
  const prev = useDisplay.getState().prefs,
    prefs = spec.parse({ ...prev, ...patch });
  useDisplay.setState({ prefs });
  void set(key, prefs).catch(() => {
    if (useDisplay.getState().prefs === prefs)
      useDisplay.setState({ prefs: prev });
    notify("The settings could not be saved");
  });
  return () => display(prev);
}
