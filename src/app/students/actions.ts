"use server";

import { ensureDatabaseReady, flushData, logActivity, mutate, nextId } from "@/lib/store";
import type { Student } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { requireUserRole } from "@/lib/auth";

export async function createStudent(input: Partial<Student>) {
  const user = await requireUserRole(["admin", "office"]);
  await ensureDatabaseReady();
  if (!input.name || !input.classId) throw new Error("নাম ও শ্রেণি আবশ্যক");

  const created = mutate((d) => {
    const seq = d.students.length + 1;
    const cls = d.classes.find((c) => c.id === input.classId);
    const student: Student = {
      id: nextId("st"),
      admissionNo: `ADM-${String(seq).padStart(4, "0")}`,
      admissionDate: input.admissionDate || new Date().toISOString().slice(0, 10),
      roll: input.roll || String(seq),
      classId: input.classId!,
      section: input.section || cls?.sections[0] || "ক",
      name: input.name!,
      gender: input.gender || "male",
      dob: input.dob || "",
      bloodGroup: input.bloodGroup,
      religion: input.religion || "ইসলাম",
      nationality: input.nationality || "বাংলাদেশি",
      phone: input.phone,
      email: input.email,
      address: input.address,
      fatherName: input.fatherName || "",
      fatherPhone: input.fatherPhone,
      motherName: input.motherName,
      motherPhone: input.motherPhone,
      guardianName: input.guardianName,
      guardianRelation: input.guardianRelation,
      guardianPhone: input.guardianPhone,
      previousSchool: input.previousSchool,
      birthRegNo: input.birthRegNo,
      monthlyFee: input.monthlyFee ?? cls?.monthlyFee ?? 0,
      transportFee: input.transportFee || 0,
      hostelFee: input.hostelFee || 0,
      status: "active",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    d.students.unshift(student);
  });
  logActivity(user.name, `নতুন শিক্ষার্থী ${input.name} ভর্তি করেছেন`);
  await flushData();
  revalidatePath("/");
  revalidatePath("/students");
  return created;
}

export async function updateStudent(id: string, patch: Partial<Student>) {
  const user = await requireUserRole(["admin", "office"]);
  await ensureDatabaseReady();
  mutate((d) => {
    const i = d.students.findIndex((s) => s.id === id);
    if (i >= 0) d.students[i] = { ...d.students[i], ...patch };
  });
  logActivity(user.name, `শিক্ষার্থীর তথ্য হালনাগাদ করেছেন (#${id})`);
  await flushData();
  revalidatePath("/students");
}

export async function setStudentStatus(id: string, status: "active" | "inactive") {
  const user = await requireUserRole(["admin", "office"]);
  await ensureDatabaseReady();
  mutate((d) => {
    const s = d.students.find((x) => x.id === id);
    if (s) s.status = status;
  });
  logActivity(
    user.name,
    `শিক্ষার্থী #${id} কে ${status === "active" ? "সক্রিয়" : "নিষ্ক্রিয়"} করেছেন`
  );
  await flushData();
  revalidatePath("/students");
}

export async function deleteStudent(id: string) {
  const user = await requireUserRole(["admin"]);
  await ensureDatabaseReady();
  mutate((d) => {
    d.students = d.students.filter((s) => s.id !== id);
  });
  logActivity(user.name, `শিক্ষার্থী #${id} মুছে ফেলেছেন`);
  await flushData();
  revalidatePath("/students");
}
