import { getData } from "@/lib/store";
import RoutineClient from "@/components/academic/RoutineClient";
export const dynamic = "force-dynamic";
export default function RoutinePage() {
  const d = getData();
  return <RoutineClient classes={d.classes} subjects={d.subjects} staff={d.staff} routine={d.routine}/>;
}
