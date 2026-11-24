import { getData } from "@/lib/store";
import LessonPlanClient from "@/components/academic/LessonPlanClient";
export const dynamic = "force-dynamic";
export default function LessonPlan() {
  const d = getData();
  return <LessonPlanClient plans={d.lessonPlans} classes={d.classes} subjects={d.subjects} staff={d.staff}/>;
}
