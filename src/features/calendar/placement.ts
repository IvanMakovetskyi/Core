import { change } from "@/services/workspace";
import { rescheduleTask, type Placement } from "@/services/model";
export function savePlacement(id: string, placement: Placement) {
  return change((d) => rescheduleTask(d, id, placement), "Task scheduled", id);
}
