import { NextResponse } from "next/server";
import type { AppData, ClassRoom, DisciplineRecord, Exam, FeePayment, HostelRoom, Income, Question, TransportRoute, Staff, Subject, Vehicle } from "@/lib/types";
import { ensureDatabaseReady, flushData, getData, logActivity, mutate, nextId } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";

const editable: Record<string, string[]> = {
  classes: ["name", "numericName", "sections", "teacherId", "room", "monthlyFee"],
  subjects: ["name", "nameBn", "code", "fullMarks", "passMarks", "classIds", "teacherId"],
  staff: ["employeeId", "name", "nameBn", "role", "designation", "department", "phone", "email", "nid", "joinDate", "salary", "status", "qualification", "address", "dob", "bloodGroup"],
  feeHeads: ["name", "amount", "classId", "frequency"],
  income: ["date", "category", "title", "amount", "method", "note"],
  expenses: ["date", "category", "title", "amount", "method", "note"],
  exams: ["name", "classId", "startDate", "endDate", "status"],
  questions: ["subjectId", "classId", "type", "question", "options", "answer", "marks", "chapter"],
  rooms: ["name", "type", "capacity", "rent"],
  routes: ["name", "stops", "fare", "vehicleId"],
  vehicles: ["number", "type", "driver", "driverPhone", "capacity", "monthlyCost"],
  routine: ["classId", "section", "day", "period", "subjectId", "teacherId", "room"],
  lessonPlans: ["teacherId", "subjectId", "classId", "date", "topic", "status", "note"],
};

function clean(resource: string, input: Record<string, unknown>) {
  const fields = editable[resource] ?? [];
  const out: Record<string, unknown> = {};
  for (const key of fields) {
    if (input[key] === undefined) continue;
    let value = input[key];
    if (resource === "classes" && key === "sections" && typeof value === "string") value = value.split(",").map((x) => x.trim()).filter(Boolean);
    if (resource === "routes" && key === "stops" && typeof value === "string") value = value.split(",").map((x) => x.trim()).filter(Boolean);
    if (resource === "subjects" && key === "classIds" && typeof value === "string") value = value.split(",").map((x) => x.trim()).filter(Boolean);
    if (["amount", "monthlyFee", "fullMarks", "passMarks", "salary", "marks", "capacity", "rent", "fare", "monthlyCost", "day", "period"].includes(key)) {
      const numeric = Number(value);
      if (!Number.isFinite(numeric) || numeric < 0) throw new Error(`${key} একটি শূন্য বা ধনাত্মক সংখ্যা হতে হবে`);
      value = numeric;
    }
    if (Array.isArray(value)) {
      if (!((resource === "classes" && key === "sections") || (resource === "routes" && key === "stops") || (resource === "subjects" && key === "classIds"))) throw new Error("অবৈধ তালিকা মান");
      if (value.length > 100 || value.some((item) => typeof item !== "string" || item.length > 100)) throw new Error("তালিকার মান বৈধ নয়");
    } else if (typeof value !== "string" && typeof value !== "number") {
      throw new Error("ফর্মের একটি মান অবৈধ");
    } else if (typeof value === "string" && value.length > 2000) {
      throw new Error("ফর্মের একটি মান অনেক বড়");
    }
    const allowedValues: Record<string, string[]> = {
      "staff.role": ["teacher", "staff", "admin"], "staff.status": ["active", "inactive"],
      "feeHeads.frequency": ["monthly", "one-time", "quarterly", "yearly"],
      "income.method": ["cash", "bkash", "nagad", "rocket", "bank"], "expenses.method": ["cash", "bkash", "nagad", "rocket", "bank"],
      "exams.status": ["draft", "ongoing", "completed"], "questions.type": ["mcq", "short", "essay", "truefalse"],
      "rooms.type": ["single", "double", "shared"], "lessonPlans.status": ["draft", "pending", "approved"],
    };
    const allowed = allowedValues[`${resource}.${key}`];
    if (allowed && !allowed.includes(String(value))) throw new Error(`${key} এর মান অনুমোদিত নয়`);
    out[key] = value;
  }
  return out;
}

function resourceList(data: AppData, resource: string): unknown[] | null {
  const item = (data as unknown as Record<string, unknown>)[resource];
  return Array.isArray(item) ? item : null;
}

function createItem(data: AppData, resource: string, input: Record<string, unknown>) {
  const fields = clean(resource, input);
  const id = nextId(resource.slice(0, 3));
  let item: Record<string, unknown>;
  switch (resource) {
    case "classes":
      if (!fields.name) throw new Error("শ্রেণির নাম আবশ্যক");
      item = { id, name: fields.name, numericName: fields.numericName || String(fields.name), sections: fields.sections || ["ক", "খ"], monthlyFee: fields.monthlyFee || 0, teacherId: fields.teacherId || "", room: fields.room || "" } as unknown as Record<string, unknown>;
      break;
    case "subjects":
      if (!fields.name) throw new Error("বিষয়ের নাম আবশ্যক");
      item = { id, name: fields.name, nameBn: fields.nameBn || fields.name, code: fields.code || "", fullMarks: fields.fullMarks || 100, passMarks: fields.passMarks || 33, classIds: fields.classIds || data.classes.map((x) => x.id), teacherId: fields.teacherId || "" } as unknown as Record<string, unknown>;
      break;
    case "staff":
      if (!fields.name) throw new Error("কর্মীর নাম আবশ্যক");
      item = { id, employeeId: fields.employeeId || `EMP-${String(data.staff.length + 1).padStart(3, "0")}`, name: fields.name, role: fields.role || "teacher", designation: fields.designation || "সহকারী শিক্ষক", department: fields.department || "", phone: fields.phone || "", joinDate: fields.joinDate || new Date().toISOString().slice(0, 10), salary: fields.salary || 0, status: fields.status || "active", ...fields } as unknown as Record<string, unknown>;
      break;
    case "feeHeads":
      if (!fields.name) throw new Error("ফি-এর নাম আবশ্যক");
      item = { id, name: fields.name, amount: Number(fields.amount) || 0, classId: fields.classId || undefined, frequency: fields.frequency || "monthly" } as unknown as Record<string, unknown>;
      break;
    case "income":
    case "expenses":
      if (!fields.title || !(Number(fields.amount) > 0)) throw new Error("বিবরণ ও সঠিক পরিমাণ দিন");
      item = { id, date: fields.date || new Date().toISOString().slice(0, 10), category: fields.category || "অন্যান্য", title: fields.title, amount: Number(fields.amount), method: fields.method || "cash", note: fields.note || "" } as unknown as Record<string, unknown>;
      break;
    case "exams":
      if (!fields.name || !fields.classId) throw new Error("পরীক্ষার নাম ও শ্রেণি দিন");
      item = { id, name: fields.name, classId: fields.classId, startDate: fields.startDate || "", endDate: fields.endDate || fields.startDate || "", status: fields.status || "draft" } as unknown as Record<string, unknown>;
      break;
    case "questions":
      if (!fields.question || !fields.subjectId || !fields.classId) throw new Error("প্রশ্ন, বিষয় ও শ্রেণি আবশ্যক");
      item = { id, subjectId: fields.subjectId, classId: fields.classId, type: fields.type || "mcq", question: fields.question, options: fields.options ? String(fields.options).split("|").map((x) => x.trim()).filter(Boolean) : [], answer: fields.answer || "", marks: Number(fields.marks) || 1, chapter: fields.chapter || "" } as unknown as Record<string, unknown>;
      break;
    case "rooms":
      if (!fields.name) throw new Error("কক্ষের নাম দিন");
      item = { id, name: fields.name, type: fields.type || "double", capacity: Number(fields.capacity) || 1, rent: Number(fields.rent) || 0, occupied: 0 } as unknown as Record<string, unknown>;
      break;
    case "routes":
      if (!fields.name) throw new Error("রুটের নাম দিন");
      item = { id, name: fields.name, stops: fields.stops || [], fare: Number(fields.fare) || 0, vehicleId: fields.vehicleId || "" } as unknown as Record<string, unknown>;
      break;
    case "vehicles":
      if (!fields.number) throw new Error("গাড়ির নম্বর দিন");
      item = { id, number: fields.number, type: fields.type || "বাস", driver: fields.driver || "", driverPhone: fields.driverPhone || "", capacity: Number(fields.capacity) || 0, monthlyCost: Number(fields.monthlyCost) || 0 } as unknown as Record<string, unknown>;
      break;
    case "routine": {
      const day = Number(fields.day); const period = Number(fields.period);
      if (!fields.classId || !fields.subjectId || !fields.teacherId || !fields.section || day < 0 || day > 5 || period < 1 || period > 7) throw new Error("রুটিনের শ্রেণি, শাখা, দিন, পিরিয়ড, বিষয় ও শিক্ষক নির্বাচন করুন");
      if (!data.classes.some((x) => x.id === fields.classId) || !data.subjects.some((x) => x.id === fields.subjectId) || !data.staff.some((x) => x.id === fields.teacherId)) throw new Error("নির্বাচিত শ্রেণি/বিষয়/শিক্ষক পাওয়া যায়নি");
      if (data.routine.some((x) => x.classId === fields.classId && x.section === fields.section && x.day === day && x.period === period)) throw new Error("এই সময়ে শ্রেণির রুটিনে ইতোমধ্যে পিরিয়ড আছে");
      item = { id, ...fields, day, period } as unknown as Record<string, unknown>;
      break;
    }
    case "lessonPlans":
      if (!fields.teacherId || !fields.subjectId || !fields.classId || !fields.date || !fields.topic) throw new Error("শিক্ষক, বিষয়, শ্রেণি, তারিখ ও পাঠের বিষয় দিন");
      if (!data.staff.some((x) => x.id === fields.teacherId) || !data.subjects.some((x) => x.id === fields.subjectId) || !data.classes.some((x) => x.id === fields.classId)) throw new Error("নির্বাচিত শিক্ষক/বিষয়/শ্রেণি পাওয়া যায়নি");
      item = { id, ...fields, status: fields.status || "draft" } as unknown as Record<string, unknown>;
      break;
    default:
      throw new Error("এই resource-এ create অনুমোদিত নয়");
  }
  const list = resourceList(data, resource);
  if (!list) throw new Error("Unknown resource");
  list.unshift(item);
  return item;
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
    await ensureDatabaseReady();
    const body = await req.json() as { action: string; resource?: string; id?: string; data?: Record<string, unknown> };
    const action = body.action;
    const data = body.data ?? {};
    if (user.role === "accounts") {
      const financeResources = ["income", "expenses", "feeHeads"];
      const allowed = ((action === "create" || action === "update" || action === "delete") && financeResources.includes(String(body.resource))) || action === "salary-payment" || action === "hostel-payment";
      if (!allowed) return NextResponse.json({ error: "এই কাজটি শুধু প্রশাসক করতে পারবেন।" }, { status: 403 });
    } else if (user.role !== "admin") {
      return NextResponse.json({ error: "এই কাজটি শুধু প্রশাসক বা হিসাব বিভাগ করতে পারবেন।" }, { status: 403 });
    }

    if (action === "settings") {
      mutate((d) => { d.settings = { ...d.settings, ...Object.fromEntries(Object.entries(data).filter(([k]) => Object.hasOwn(d.settings, k))) }; });
      logActivity(user.name, "প্রতিষ্ঠানের সেটিংস হালনাগাদ করেছেন");
      await flushData();
      return NextResponse.json({ ok: true });
    }

    if (action === "promote") {
      const ids = Array.isArray(data.studentIds) ? [...new Set(data.studentIds.map(String))] : [];
      const classId = String(data.classId || "");
      const sourceClassId = String(data.sourceClassId || "");
      if (!ids.length) throw new Error("অন্তত একজন শিক্ষার্থী নির্বাচন করুন");
      if (!sourceClassId || sourceClassId === classId) throw new Error("ভিন্ন বর্তমান ও পরবর্তী শ্রেণি নির্বাচন করুন");
      let promoted = 0;
      mutate((d) => {
        const target = d.classes.find((c) => c.id === classId);
        if (!target) throw new Error("পরবর্তী শ্রেণি নির্বাচন করুন");
        const selected = ids.map((studentId) => d.students.find((s) => s.id === studentId));
        if (selected.some((student) => !student || student.status !== "active" || student.classId !== sourceClassId)) throw new Error("নির্বাচিত শিক্ষার্থীর শ্রেণি বা অবস্থা বদলে গেছে। তালিকা হালনাগাদ করে আবার চেষ্টা করুন।");
        const rollBase = d.students.filter((s) => s.classId === classId && s.status === "active").length;
        selected.forEach((student, index) => {
          if (!student) return;
          student.classId = classId;
          student.roll = String(rollBase + index + 1);
          student.section = target.sections[index % Math.max(target.sections.length, 1)] || "ক";
          student.monthlyFee = target.monthlyFee;
          promoted += 1;
        });
      });
      logActivity(user.name, `${promoted} জন শিক্ষার্থীকে পদোন্নতি দিয়েছেন`);
      await flushData();
      return NextResponse.json({ ok: true, promoted });
    }

    if (action === "discipline") {
      const entry = { id: nextId("disc"), studentId: String(data.studentId || ""), date: String(data.date || new Date().toISOString().slice(0, 10)), type: String(data.type || "অন্যান্য"), description: String(data.description || ""), action: String(data.action || "") } satisfies DisciplineRecord;
      if (!entry.studentId || !entry.description) throw new Error("শিক্ষার্থী ও ঘটনার বিবরণ আবশ্যক");
      if (entry.description.length > 2000 || entry.action.length > 1000) throw new Error("বিবরণ সর্বোচ্চ দৈর্ঘ্য অতিক্রম করেছে");
      if (!getData().students.some((student) => student.id === entry.studentId)) throw new Error("নির্বাচিত শিক্ষার্থী পাওয়া যায়নি");
      mutate((d) => { d.discipline.unshift(entry); });
      logActivity(user.name, "শিক্ষার্থীর অনুশাসন রেকর্ড যোগ করেছেন");
      await flushData();
      return NextResponse.json({ ok: true, item: entry });
    }

    if (action === "salary-payment") {
      const id = String(body.id || data.id || "");
      const allowedMethods: FeePayment["method"][] = ["cash", "bkash", "nagad", "rocket", "bank"];
      const method = allowedMethods.includes(data.method as FeePayment["method"]) ? data.method as FeePayment["method"] : "bank";
      let found = false;
      mutate((d) => {
        const row = d.salaries.find((x) => x.id === id);
        if (row && !row.paid) { row.paid = true; row.paidDate = new Date().toISOString().slice(0, 10); row.method = method; found = true; }
      });
      if (!found) throw new Error("বেতনের রেকর্ড পাওয়া যায়নি");
      logActivity(user.name, "কর্মীর বেতন পরিশোধ করেছেন");
      await flushData();
      return NextResponse.json({ ok: true });
    }

    if (action === "transport-allocation") {
      const studentId = String(data.studentId || "");
      const routeId = String(data.routeId || "");
      let fare = 0;
      mutate((d) => {
        const student = d.students.find((s) => s.id === studentId && s.status === "active");
        if (!student) throw new Error("সক্রিয় শিক্ষার্থী নির্বাচন করুন");
        if (routeId) {
          const route = d.routes.find((r) => r.id === routeId);
          if (!route) throw new Error("নির্বাচিত রুট পাওয়া যায়নি");
          student.transportRouteId = route.id; student.transportFee = route.fare; fare = route.fare;
        } else { delete student.transportRouteId; student.transportFee = 0; }
      });
      logActivity(user.name, "শিক্ষার্থীর যাতায়াত রুট বরাদ্দ হালনাগাদ করেছেন");
      await flushData();
      return NextResponse.json({ ok: true, fare });
    }

    if (action === "hostel-payment") {
      const allocationId = String(data.allocationId || "");
      const month = String(data.month || "");
      const amount = Number(data.amount);
      const allowedMethods: FeePayment["method"][] = ["cash", "bkash", "nagad", "rocket", "bank"];
      const method = allowedMethods.includes(data.method as FeePayment["method"]) ? data.method as FeePayment["method"] : "cash";
      if (!/^\d{4}-\d{2}$/.test(month) || !Number.isFinite(amount) || amount <= 0) throw new Error("সঠিক মাস ও আদায়ের পরিমাণ দিন");
      let receiptId = "";
      mutate((d) => {
        const allocation = d.allocations.find((a) => a.id === allocationId);
        if (!allocation) throw new Error("আবাসিক বরাদ্দ পাওয়া যায়নি");
        const received = d.hostelPayments.filter((p) => p.allocationId === allocationId && p.month === month).reduce((sum, p) => sum + p.amount, 0);
        const due = Math.max(0, allocation.rent - received);
        if (amount > due) throw new Error(`বকেয়ার চেয়ে বেশি আদায় করা যাবে না। বকেয়া ৳${due}`);
        receiptId = nextId("hr");
        d.hostelPayments.unshift({ id: receiptId, allocationId, studentId: allocation.studentId, date: new Date().toISOString().slice(0, 10), month, amount, method });
      });
      logActivity(user.name, "হোস্টেল ভাড়া আদায় করেছেন");
      await flushData();
      return NextResponse.json({ ok: true, receiptId });
    }

    if (action === "hostel-allocation") {
      const studentId = String(data.studentId || "");
      const roomId = String(data.roomId || "");
      let allocationId = "";
      mutate((d) => {
        const student = d.students.find((s) => s.id === studentId);
        const room = d.rooms.find((r) => r.id === roomId);
        if (!student || student.status !== "active" || !room) throw new Error("সক্রিয় শিক্ষার্থী ও কক্ষ নির্বাচন করুন");
        if (room.occupied >= room.capacity) throw new Error("কক্ষে আর আসন খালি নেই");
        if (d.allocations.some((a) => a.studentId === studentId)) throw new Error("শিক্ষার্থী ইতোমধ্যে কক্ষে বরাদ্দ আছে");
        allocationId = nextId("ha");
        d.allocations.unshift({ id: allocationId, studentId, roomId, fromDate: String(data.fromDate || new Date().toISOString().slice(0, 10)), rent: Number(data.rent) || room.rent });
        room.occupied += 1;
        student.hostelFee = room.rent;
      });
      logActivity(user.name, "শিক্ষার্থীকে হোস্টেল কক্ষে বরাদ্দ করেছেন");
      await flushData();
      return NextResponse.json({ ok: true, id: allocationId });
    }

    const resource = String(body.resource || "");
    if (!editable[resource]) throw new Error("Invalid resource");
    if (action === "create") {
      let created: unknown;
      mutate((d) => { created = createItem(d, resource, data); });
      logActivity(user.name, `${resource} তালিকায় নতুন তথ্য যোগ করেছেন`);
      await flushData();
      return NextResponse.json({ ok: true, item: created });
    }
    if (action === "update") {
      const list = resourceList(getData(), resource) as Array<Record<string, unknown>> | null;
      const item = list?.find((x) => x.id === body.id);
      if (!item) throw new Error("রেকর্ডটি পাওয়া যায়নি");
      const patch = clean(resource, data);
      if (resource === "rooms" && typeof patch.capacity === "number" && patch.capacity < Number(item.occupied || 0)) throw new Error("বর্তমানে থাকা শিক্ষার্থীর চেয়ে কম ধারণক্ষমতা দেওয়া যাবে না");
      if (resource === "routine") {
        const next = { ...item, ...patch };
        if (Number(next.day) < 0 || Number(next.day) > 5 || Number(next.period) < 1 || Number(next.period) > 7) throw new Error("দিন বা পিরিয়ডের মান বৈধ নয়");
        if (resourceList(getData(), resource)?.some((x) => x !== item && (x as Record<string, unknown>).classId === next.classId && (x as Record<string, unknown>).section === next.section && (x as Record<string, unknown>).day === next.day && (x as Record<string, unknown>).period === next.period)) throw new Error("এই সময়ে শ্রেণির রুটিনে ইতোমধ্যে পিরিয়ড আছে");
      }
      Object.assign(item, patch);
      logActivity(user.name, `${resource} তথ্য সম্পাদনা করেছেন`);
      await flushData();
      return NextResponse.json({ ok: true, item });
    }
    if (action === "delete") {
      const id = String(body.id || "");
      const d = getData();
      const dependencies: Record<string, boolean> = {
        classes: d.students.some((x) => x.classId === id) || d.exams.some((x) => x.classId === id) || d.routine.some((x) => x.classId === id) || d.lessonPlans.some((x) => x.classId === id),
        subjects: d.marks.some((x) => x.subjectId === id) || d.questions.some((x) => x.subjectId === id) || d.routine.some((x) => x.subjectId === id) || d.lessonPlans.some((x) => x.subjectId === id),
        staff: d.salaries.some((x) => x.staffId === id) || d.routine.some((x) => x.teacherId === id) || d.lessonPlans.some((x) => x.teacherId === id) || d.classes.some((x) => x.teacherId === id) || d.subjects.some((x) => x.teacherId === id),
        rooms: d.allocations.some((x) => x.roomId === id),
        vehicles: d.routes.some((x) => x.vehicleId === id),
        exams: d.marks.some((x) => x.examId === id),
        feeHeads: d.feePayments.some((x) => x.feeHeadId === id),
      };
      if (dependencies[resource]) throw new Error("এই তথ্যটি অন্য রেকর্ডে ব্যবহৃত হচ্ছে, তাই আগে সংশ্লিষ্ট রেকর্ড হালনাগাদ করুন");
      mutate((d) => {
        const list = resourceList(d, resource) as Array<Record<string, unknown>> | null;
        if (!list?.some((x) => x.id === id)) throw new Error("রেকর্ডটি পাওয়া যায়নি");
        const kept = list.filter((x) => x.id !== id);
        (d as unknown as Record<string, unknown>)[resource] = kept;
      });
      logActivity(user.name, `${resource} রেকর্ড মুছে ফেলেছেন`);
      await flushData();
      return NextResponse.json({ ok: true });
    }
    throw new Error("Invalid action");
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "অনুরোধ সম্পন্ন হয়নি" }, { status: 400 });
  }
}
