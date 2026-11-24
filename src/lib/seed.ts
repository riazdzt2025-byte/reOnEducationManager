import type { AppData } from "./types";

// ---------------------------------------------------------------------------
// Seed data mirroring the reference screenshots (Demo Model School)
// ---------------------------------------------------------------------------

const classes = [
  { id: "c-play", name: "প্লে", numericName: "Play", monthlyFee: 1500 },
  { id: "c-nursery", name: "নার্সারি", numericName: "Nursery", monthlyFee: 1500 },
  { id: "c-1", name: "১ম শ্রেণি", numericName: "Class 1", monthlyFee: 2000 },
  { id: "c-2", name: "২য় শ্রেণি", numericName: "Class 2", monthlyFee: 2000 },
  { id: "c-3", name: "৩য় শ্রেণি", numericName: "Class 3", monthlyFee: 2200 },
  { id: "c-4", name: "৪র্থ শ্রেণি", numericName: "Class 4", monthlyFee: 2200 },
  { id: "c-5", name: "৫ম শ্রেণি", numericName: "Class 5", monthlyFee: 2500 },
  { id: "c-6", name: "ষষ্ঠ শ্রেণি", numericName: "Class 6", monthlyFee: 2800 },
  { id: "c-7", name: "সপ্তম শ্রেণি", numericName: "Class 7", monthlyFee: 3000 },
  { id: "c-8", name: "অষ্টম শ্রেণি", numericName: "Class 8", monthlyFee: 3000 },
  { id: "c-9", name: "৯ম শ্রেণি", numericName: "Class 9", monthlyFee: 3500 },
  { id: "c-10", name: "১০ম শ্রেণি", numericName: "Class 10", monthlyFee: 4000 },
].map((c) => ({ ...c, sections: ["ক", "খ"] }));

const staff = [
  { id: "s-1", employeeId: "EMP-001", name: "Abdul Karim", nameBn: "আবদুল করিম", role: "teacher" as const, designation: "প্রধান শিক্ষক", department: "প্রশাসন", phone: "01711000001", joinDate: "2018-01-15", salary: 35000, status: "active" as const, qualification: "M.A, B.Ed" },
  { id: "s-2", employeeId: "EMP-002", name: "Anisur Rahman", nameBn: "আনিসুর রহমান", role: "teacher" as const, designation: "সহকারী শিক্ষক", department: "বিজ্ঞান", phone: "01711000002", joinDate: "2019-06-01", salary: 28000, status: "active" as const, qualification: "B.Sc, B.Ed" },
  { id: "s-3", employeeId: "EMP-003", name: "Ayesha Siddika", nameBn: "আয়েশা সিদ্দিকা", role: "teacher" as const, designation: "সহকারী শিক্ষক", department: "বাংলা", phone: "01711000003", joinDate: "2020-02-10", salary: 27000, status: "active" as const, qualification: "M.A (বাংলা)" },
  { id: "s-4", employeeId: "EMP-004", name: "Farhana Yeasmin", nameBn: "ফারহানা ইয়াসমীন", role: "teacher" as const, designation: "সহকারী শিক্ষক", department: "ইংরেজি", phone: "01711000004", joinDate: "2021-03-05", salary: 26000, status: "active" as const, qualification: "B.A (English)" },
  { id: "s-5", employeeId: "EMP-005", name: "Jahid Hasan", nameBn: "জাহিদ হাসান", role: "teacher" as const, designation: "সহকারী শিক্ষক", department: "গণিত", phone: "01711000005", joinDate: "2020-09-12", salary: 27500, status: "active" as const, qualification: "B.Sc (Math)" },
  { id: "s-6", employeeId: "EMP-006", name: "Kamrul Hasan", nameBn: "কামরুল হাসান", role: "teacher" as const, designation: "সহকারী শিক্ষক", department: "ইসলাম ও নৈতিক শিক্ষা", phone: "01711000006", joinDate: "2017-04-20", salary: 29000, status: "active" as const, qualification: "M.A (ইসলাম)" },
  { id: "s-7", employeeId: "EMP-007", name: "Mahmudul Hasan", nameBn: "মাহমুদুল হাসান", role: "staff" as const, designation: "অফিস সহকারী", department: "প্রশাসন", phone: "01711000007", joinDate: "2019-11-01", salary: 18000, status: "active" as const },
  { id: "s-8", employeeId: "EMP-008", name: "Moinul Haque", nameBn: "ময়নুল হক", role: "staff" as const, designation: "কম্পিউটার অপারেটর", department: "প্রশাসন", phone: "01711000008", joinDate: "2022-01-10", salary: 16000, status: "active" as const },
  { id: "s-9", employeeId: "EMP-009", name: "Nasrin Akter", nameBn: "নাসরিন আক্তার", role: "staff" as const, designation: "শিক্ষা সহযোগী", department: "প্রশাসন", phone: "01711000009", joinDate: "2021-07-15", salary: 17000, status: "active" as const },
  { id: "s-10", employeeId: "EMP-010", name: "Nazmul Huda", nameBn: "নাজমুল হুদা", role: "staff" as const, designation: "দারোগা", department: "নিরাপত্তা", phone: "01711000010", joinDate: "2016-05-05", salary: 15000, status: "active" as const },
  { id: "s-11", employeeId: "EMP-011", name: "Rafiq Islam", nameBn: "রফিক ইসলাম", role: "teacher" as const, designation: "সহকারী শিক্ষক", department: "সামাজিক বিজ্ঞান", phone: "01711000011", joinDate: "2018-08-20", salary: 26500, status: "active" as const },
  { id: "s-12", employeeId: "EMP-012", name: "Rokeya Begum", nameBn: "রোকেয়া বেগম", role: "teacher" as const, designation: "সহকারী শিক্ষক", department: "বিজ্ঞান", phone: "01711000012", joinDate: "2019-02-14", salary: 27000, status: "active" as const },
  { id: "s-13", employeeId: "EMP-013", name: "Shahana Parvin", nameBn: "শাহানা পারভীন", role: "teacher" as const, designation: "সহকারী শিক্ষক", department: "গণিত", phone: "01711000013", joinDate: "2022-04-01", salary: 25000, status: "active" as const },
  { id: "s-14", employeeId: "EMP-014", name: "Sharmen Sultana", nameBn: "শারমিন সুলতানা", role: "teacher" as const, designation: "সহকারী শিক্ষক", department: "কম্পিউটার", phone: "01711000014", joinDate: "2023-01-05", salary: 24000, status: "active" as const },
  { id: "s-15", employeeId: "EMP-015", name: "Tahmina Akter", nameBn: "তাহমিনা আক্তার", role: "teacher" as const, designation: "সহকারী শিক্ষক", department: "ইংরেজি", phone: "01711000015", joinDate: "2023-06-10", salary: 23500, status: "active" as const },
  { id: "s-16", employeeId: "EMP-016", name: "Kamal Hossain", nameBn: "কামাল হোসেন", role: "staff" as const, designation: "পরিচালক", department: "যাতায়াত", phone: "01711000016", joinDate: "2015-03-01", salary: 19000, status: "active" as const },
];

const subjects = [
  { id: "sub-bn", name: "বাংলা", nameBn: "বাংলা", code: "BAN", fullMarks: 100, passMarks: 33, teacherId: "s-3" },
  { id: "sub-en", name: "English", nameBn: "ইংরেজি", code: "ENG", fullMarks: 100, passMarks: 33, teacherId: "s-4" },
  { id: "sub-math", name: "Math", nameBn: "গণিত", code: "MATH", fullMarks: 100, passMarks: 33, teacherId: "s-5" },
  { id: "sub-sc", name: "Science", nameBn: "বিজ্ঞান", code: "SCI", fullMarks: 100, passMarks: 33, teacherId: "s-2" },
  { id: "sub-ict", name: "ICT", nameBn: "তথ্য ও যোগাযোগ প্রযুক্তি", code: "ICT", fullMarks: 100, passMarks: 33, teacherId: "s-14" },
  { id: "sub-isl", name: "ইসলাম ও নৈতিক শিক্ষা", nameBn: "ইসলাম ও নৈতিক শিক্ষা", code: "ISL", fullMarks: 100, passMarks: 33, teacherId: "s-6" },
  { id: "sub-soc", name: "সামাজিক ও নাগরিক শিক্ষা", nameBn: "সামাজিক ও নাগরিক শিক্ষা", code: "SOC", fullMarks: 100, passMarks: 33, teacherId: "s-11" },
  { id: "sub-gs", name: "বাংলাদেশ ও বিশ্বপরিচয়", nameBn: "বাংলাদেশ ও বিশ্বপরিচয়", code: "BGS", fullMarks: 100, passMarks: 33, teacherId: "s-11" },
].map((s) => ({ ...s, classIds: classes.map((c) => c.id) }));

// Deterministic pseudo-random generator (stable seed data across reloads)
function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(42);

const firstNamesM = ["Tanvir", "Fahim", "Rafiq", "Mahin", "Arif", "Sakib", "Nayeem", "Imran", "Hasan", "Rakib", "Sumon", "Jahid", "Mithila", "Shanto", "Alamin", "Rifat"];
const firstNamesF = ["Sadia", "Nusrat", "Tasnim", "Lamia", "Farhana", "Mim", "Anika", "Rokshana", "Mehjabin", "Tasnia", "Eva", "Nafisa", "Moushumi", "Piya", "Keya", "Bristy"];
const lastNames = ["Rahman", "Mollah", "Islam", "Sarker", "Chowdhury", "Ahmed", "Hossain", "Khan", "Akter", "Begum", "Uddin", "Talukder"];

const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBn(n: number | string): string {
  return String(n).replace(/[0-9]/g, (d) => bnDigits[+d]);
}

function makeStudents() {
  const list = [];
  let admCounter = 1;
  const usedNames = new Set<string>();
  for (const cls of classes) {
    const count = 6 + Math.floor(rand() * 10); // 6..15 per class
    for (let i = 0; i < count; i++) {
      const gender: "male" | "female" = rand() > 0.5 ? "male" : "female";
      let name = "";
      let guard = 0;
      do {
        const fn = gender === "male" ? firstNamesM : firstNamesF;
        name = `${fn[Math.floor(rand() * fn.length)]} ${lastNames[Math.floor(rand() * lastNames.length)]}`;
        guard++;
      } while (usedNames.has(name) && guard < 50);
      usedNames.add(name);
      const year = 2010 + Math.floor(rand() * 9);
      const month = 1 + Math.floor(rand() * 12);
      const day = 1 + Math.floor(rand() * 28);
      const admYear = 2022 + Math.floor(rand() * 4);
      const fee = cls.monthlyFee;
      list.push({
        id: `st-${admCounter}`,
        admissionNo: `ADM-${String(admCounter).padStart(4, "0")}`,
        admissionDate: `${admYear}-${String(1 + Math.floor(rand() * 12)).padStart(2, "0")}-${String(1 + Math.floor(rand() * 28)).padStart(2, "0")}`,
        roll: toBn(i + 1),
        classId: cls.id,
        section: cls.sections[Math.floor(rand() * cls.sections.length)],
        name,
        nameBn: undefined,
        gender,
        dob: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
        bloodGroup: ["A+", "B+", "O+", "AB+", "A-", "B-"][Math.floor(rand() * 6)],
        religion: "ইসলাম",
        nationality: "বাংলাদেশি",
        phone: `017${String(Math.floor(10000000 + rand() * 89999999)).slice(0, 8)}`,
        address: ["মিরপুর, ঢাকা", "উত্তরা, ঢাকা", "মোহাম্মদপুর, ঢাকা", "গুলশান, ঢাকা", "বাড্ডা, ঢাকা"][Math.floor(rand() * 5)],
        fatherName: `${["Abdul", "Mohammad", "Mizanur", "Shahidul", "Khalilur", "Nazrul"][Math.floor(rand() * 6)]} ${lastNames[Math.floor(rand() * lastNames.length)]}`,
        fatherPhone: `018${String(Math.floor(10000000 + rand() * 89999999)).slice(0, 8)}`,
        motherName: `${["Salma", "Rokeya", "Nasreen", "Morjina", "Hasina", "Rehana"][Math.floor(rand() * 6)]} ${lastNames[Math.floor(rand() * lastNames.length)]}`,
        monthlyFee: fee,
        transportFee: rand() > 0.7 ? [800, 1000, 1200][Math.floor(rand() * 3)] : 0,
        hostelFee: 0,
        status: rand() > 0.06 ? ("active" as const) : ("inactive" as const),
        createdAt: `${admYear}-01-10`,
      });
      admCounter++;
    }
  }
  return list;
}

const students = makeStudents();

function makeAttendance() {
  const records = [];
  const dates = ["2026-11-20", "2026-11-21", "2026-11-22", "2026-11-23"];
  for (const date of dates) {
    for (const st of students) {
      if (st.status !== "active") continue;
      const r = rand();
      const status = r > 0.08 ? "present" : r > 0.04 ? "absent" : r > 0.02 ? "late" : "leave";
      records.push({
        id: `at-${date}-${st.id}`,
        date,
        studentId: st.id,
        classId: st.classId,
        section: st.section,
        status: status as "present" | "absent" | "late" | "leave",
      });
    }
  }
  return records;
}

const feeHeads = [
  { id: "fh-1", name: "মাসিক বিদ্যালয় ফি", amount: 0, frequency: "monthly" as const },
  { id: "fh-2", name: "ভর্তি ফি", amount: 5000, frequency: "one-time" as const },
  { id: "fh-3", name: "পরীক্ষা ফি", amount: 500, frequency: "quarterly" as const },
  { id: "fh-4", name: "জরিমানা", amount: 100, frequency: "one-time" as const },
  { id: "fh-5", name: "ট্রান্সপোর্ট ফি", amount: 1000, frequency: "monthly" as const },
];

function makeFeePayments() {
  const payments = [];
  const methods = ["cash", "bkash", "nagad", "rocket", "bank"] as const;
  let receipt = 1001;
  for (const st of students) {
    if (st.status !== "active") continue;
    const n = 1 + Math.floor(rand() * 4);
    for (let i = 0; i < n; i++) {
      const month = 6 + Math.floor(rand() * 6); // Jun..Nov
      payments.push({
        id: `fp-${receipt}`,
        receiptNo: `RC-${receipt}`,
        studentId: st.id,
        date: `2026-${String(month).padStart(2, "0")}-${String(1 + Math.floor(rand() * 27)).padStart(2, "0")}`,
        amount: st.monthlyFee,
        method: methods[Math.floor(rand() * methods.length)],
        feeHeadId: "fh-1",
        month: `2026-${String(month).padStart(2, "0")}`,
        receivedBy: "Demo Admin",
      });
      receipt++;
    }
  }
  return payments;
}

function makeIncomeExpense() {
  const income = [
    { id: "in-1", date: "2026-11-01", category: "ফি আদায়", title: "নভেম্বর মাসিক ফি", amount: 185000, method: "bkash" as const },
    { id: "in-2", date: "2026-11-05", category: "ভর্তি ফি", title: "নতুন ভর্তি", amount: 45000, method: "cash" as const },
    { id: "in-3", date: "2026-11-10", category: "ট্রান্সপোর্ট", title: "বাস ভাড়া", amount: 32000, method: "bkash" as const },
    { id: "in-4", date: "2026-11-12", category: "হোস্টেল", title: "হোস্টেল ভাড়া", amount: 48000, method: "cash" as const },
    { id: "in-5", date: "2026-11-15", category: "অন্যান্য", title: "বই বিক্রি", amount: 12500, method: "nagad" as const },
    { id: "in-6", date: "2026-11-18", category: "ফি আদায়", title: "বকেয়া আদায়", amount: 67500, method: "cash" as const },
  ];
  const expenses = [
    { id: "ex-1", date: "2026-11-01", category: "বেতন", title: "কর্মী বেতন", amount: 366000, method: "bank" as const },
    { id: "ex-2", date: "2026-11-03", category: "ভাড়া", title: "বিদ্যালয় ভাড়া", amount: 45000, method: "cash" as const },
    { id: "ex-3", date: "2026-11-05", category: "ইউটিলিটি", title: "বিদ্যুৎ বিল", amount: 8500, method: "bkash" as const },
    { id: "ex-4", date: "2026-11-08", category: "পরিবহন", title: "বাস ডিজেল", amount: 18000, method: "cash" as const },
    { id: "ex-5", date: "2026-11-12", category: "সরঞ্জাম", title: "কাগজজাত সামগ্রী", amount: 4200, method: "cash" as const },
    { id: "ex-6", date: "2026-11-16", category: "মেরামত", title: "কক্স মেরামত", amount: 7500, method: "nagad" as const },
    { id: "ex-7", date: "2026-11-20", category: "ইন্টারনেট", title: "ব্রডব্যান্ড বিল", amount: 2500, method: "bkash" as const },
  ];
  return { income, expenses };
}

function makeSalaries() {
  const rows = [];
  const months = ["2026-09", "2026-10", "2026-11"];
  for (const month of months) {
    for (const st of staff) {
      const basic = Math.round(st.salary * 0.6);
      const houseRent = Math.round(st.salary * 0.25);
      const medical = Math.round(st.salary * 0.1);
      const transport = st.role === "teacher" ? 1500 : 1000;
      const gross = basic + houseRent + medical + transport;
      const deduction = Math.round(gross * 0.05);
      rows.push({
        id: `sal-${month}-${st.id}`,
        staffId: st.id,
        month,
        basic,
        houseRent,
        medical,
        transport,
        gross,
        deduction,
        net: gross - deduction,
        paid: month !== "2026-11",
        paidDate: month !== "2026-11" ? `${month}-28` : undefined,
        method: month !== "2026-11" ? ("bank" as const) : undefined,
      });
    }
  }
  return rows;
}

const exams: AppData["exams"] = [
  { id: "ex-1", name: "ষান্মাসিক পরীক্ষা ২০২৬", classId: "c-9", startDate: "2026-09-15", endDate: "2026-09-25", status: "completed" },
  { id: "ex-2", name: "ষান্মাসিক পরীক্ষা ২০২৬", classId: "c-10", startDate: "2026-09-15", endDate: "2026-09-25", status: "completed" },
  { id: "ex-3", name: "বার্ষিক পরীক্ষা ২০২৬", classId: "c-8", startDate: "2026-11-28", endDate: "2026-12-08", status: "draft" },
];

function makeMarks() {
  const marks = [];
  let n = 1;
  for (const exam of exams.filter((e) => e.status === "completed")) {
    const clsStudents = students.filter((s) => s.classId === exam.classId && s.status === "active");
    for (const st of clsStudents) {
      for (const sub of subjects) {
        marks.push({
          id: `mk-${n++}`,
          examId: exam.id,
          studentId: st.id,
          subjectId: sub.id,
          marks: Math.floor(35 + rand() * 65),
        });
      }
    }
  }
  return marks;
}

const questions: AppData["questions"] = [
  { id: "q-1", subjectId: "sub-bn", classId: "c-9", type: "mcq", question: "‘বিদ্রোহী’ কবিতার রচয়িতা কে?", options: ["কাজী নজরুল ইসলাম", "রবীন্দ্রনাথ ঠাকুর", "সুকান্ত ভট্টাচার্য", "জীবনানন্দ দাশ"], answer: "কাজী নজরুল ইসলাম", marks: 1, chapter: "কবিতা" },
  { id: "q-2", subjectId: "sub-math", classId: "c-9", type: "short", question: "একটি সমকোণী ত্রিভুজের অতিভুজের দৈর্ঘ্য জ্ঞাত থাকলে অপর দুই বাহুর অনুপাত কত?", answer: "৩:৪:৫ অনুপাতের হতে পারে", marks: 2 },
  { id: "q-3", subjectId: "sub-en", classId: "c-9", type: "truefalse", question: "‘The sun rises in the west.’ — True or False?", answer: "False", marks: 1 },
  { id: "q-4", subjectId: "sub-sc", classId: "c-9", type: "mcq", question: "প্রকাশ করণে যে অঙ্গ গুরুত্বপূর্ণ, তা কোনটি?", options: ["হৃৎপিণ্ড", "ফুসফুস", "যকৃৎ", "কিডনি"], answer: "ফুসফুস", marks: 1 },
  { id: "q-5", subjectId: "sub-ict", classId: "c-9", type: "mcq", question: "ইন্টারনেটে সবচেয়ে বড় নেটওয়ার্ক প্রোটোকল কোনটি?", options: ["TCP/IP", "HTTP", "FTP", "SMTP"], answer: "TCP/IP", marks: 1 },
];

const notices: AppData["notices"] = [
  { id: "n-1", title: "বার্ষিক পরীক্ষার সূচি প্রকাশ", body: "২০২৬ সালের বার্ষিক পরীক্ষা ২৮ নভেম্বর থেকে শুরু হবে। সকল শিক্ষার্থীকে সময়মতো প্রস্তুত থাকতে বলা হলো।", date: "2026-11-22", audience: "students", published: true, createdBy: "Demo Admin" },
  { id: "n-2", title: "শীতকালীন পোশাক", body: "১ ডিসেম্বর থেকে শীতকালীন পোশাক পরিধান বাধ্যতামূলক। সকল শিক্ষার্থী নির্ধারিত পোশাকে আসবে।", date: "2026-11-20", audience: "all", published: true, createdBy: "Demo Admin" },
  { id: "n-3", title: "বার্ষিক ক্রীড়া প্রতিযোগিতা", body: "আগামী মাসের ১০ তারিখে বার্ষিক ক্রীড়া প্রতিযোগিতা অনুষ্ঠিত হবে। অংশগ্রহণকারীদের নাম শিক্ষকদের কাছে জানাতে বলা হলো।", date: "2026-11-18", audience: "all", published: true, createdBy: "Demo Admin" },
  { id: "n-4", title: "অভিভাবক সভা", body: "২৫ নভেম্বর শুক্রবার সকাল ১০টায় অভিভাবক সভা অনুষ্ঠিত হবে।", date: "2026-11-16", audience: "all", published: true, createdBy: "Demo Admin" },
];

const smsTemplates: AppData["smsTemplates"] = [
  { id: "t-1", name: "বকেয়া পরিশোধের রিমাইন্ডার", body: "প্রিয় অভিভাবক, {শিক্ষার্থীর নাম}-এর বকেয়া ৳{পরিমাণ} পরিশোধ করুন। -{স্কুলের নাম}", category: "ফি" },
  { id: "t-2", name: "জরিমানা বিজ্ঞপ্তি", body: "প্রিয় অভিভাবক, {শিক্ষার্থীর নাম}-এর উপর ৳{পরিমাণ} জরিমানা আরোপ করা হয়েছে। -{স্কুলের নাম}", category: "ফি" },
  { id: "t-3", name: "অনুপস্থিতি সতর্কতা", body: "প্রিয় অভিভাবক, আজ {তারিখ} তারিখে {শিক্ষার্থীর নাম} বিদ্যালয়ে অনুপস্থিত ছিলেন। -{স্কুলের নাম}", category: "উপস্থিতি" },
  { id: "t-4", name: "পরীক্ষার ফলাফল", body: "প্রিয় অভিভাবক, {শিক্ষার্থীর নাম}-এর {পরীক্ষা} ফলাফল প্রকাশ করা হয়েছে। -{স্কুলের নাম}", category: "পরীক্ষা" },
  { id: "t-5", name: "ভর্তি নিশ্চিতকরণ", body: "অভিনন্দন! {শিক্ষার্থীর নাম} {শ্রেণি}-তে সফলভাবে ভর্তি হয়েছে। ভর্তিপত্র সংগ্রহ করুন। -{স্কুলের নাম}", category: "ভর্তি" },
  { id: "t-6", name: "সাধারণ বিজ্ঞপ্তি", body: "{বিষয়} সংক্রান্ত বিজ্ঞপ্তি: {বিবরণ}। -{স্কুলের নাম}", category: "সাধারণ" },
];

const smsLogs: AppData["smsLogs"] = [
  { id: "sl-1", date: "2026-11-23", recipients: 42, body: "বকেয়া পরিশোধের রিমাইন্ডার...", status: "sent", balanceAfter: 848.08 },
  { id: "sl-2", date: "2026-11-22", recipients: 18, body: "অনুপস্থিতি সতর্কতা...", status: "sent", balanceAfter: 869.48 },
  { id: "sl-3", date: "2026-11-21", recipients: 120, body: "বার্ষিক পরীক্ষার সূচি...", status: "sent", balanceAfter: 929.08 },
  { id: "sl-4", date: "2026-11-20", recipients: 5, body: "সাধারণ বিজ্ঞপ্তি...", status: "failed", balanceAfter: 929.08 },
];

const routes: AppData["routes"] = [
  { id: "r-1", name: "রুট-১ (মিরপুর-10)", stops: ["মিরপুর ১০", "কাজীপাড়া", "এগারো নম্বর", "স্কুল"], fare: 1200 },
  { id: "r-2", name: "রুট-২ (উত্তরা)", stops: ["উত্তরা সেক্টর ৭", "সেক্টর ১০", "হাইওয়ে", "স্কুল"], fare: 1500 },
  { id: "r-3", name: "রুট-৩ (মোহাম্মদপুর)", stops: ["মোহাম্মদপুর", "ধানমন্ডি", "কলাবাগান", "স্কুল"], fare: 1000 },
];

const vehicles: AppData["vehicles"] = [
  { id: "v-1", number: "ঢাকা মেট্রো-ব ১১-২৩৪৫", type: "বাস (৪০ আসন)", driver: "কামাল হোসেন", driverPhone: "01711000016", capacity: 40, monthlyCost: 45000 },
  { id: "v-2", number: "ঢাকা মেট্রো-গ ১২-৭৮৯০", type: "মাইক্রোবাস (২০ আসন)", driver: "রফিক মিয়া", driverPhone: "01722000011", capacity: 20, monthlyCost: 28000 },
  { id: "v-3", number: "ঢাকা মেট্রো-চ ২২-৫৬৭৮", type: "জিপ (১২ আসন)", driver: "সেলিম আক্তার", driverPhone: "01733000012", capacity: 12, monthlyCost: 18000 },
];

const rooms: AppData["rooms"] = [
  { id: "hr-1", name: "কক্স-১০১", type: "double", capacity: 2, rent: 3500, occupied: 2 },
  { id: "hr-2", name: "কক্স-১০২", type: "double", capacity: 2, rent: 3500, occupied: 1 },
  { id: "hr-3", name: "কক্স-১০৩", type: "single", capacity: 1, rent: 5000, occupied: 1 },
  { id: "hr-4", name: "কক্স-২০১", type: "shared", capacity: 4, rent: 2500, occupied: 3 },
  { id: "hr-5", name: "কক্স-২০২", type: "shared", capacity: 4, rent: 2500, occupied: 4 },
  { id: "hr-6", name: "কক্স-২০৩", type: "double", capacity: 2, rent: 3500, occupied: 0 },
];

function makeAllocations() {
  const active = students.filter((s) => s.status === "active");
  const list = [];
  let n = 1;
  for (const room of rooms) {
    for (let i = 0; i < room.occupied; i++) {
      const st = active[(n * 7) % active.length];
      list.push({
        id: `ha-${n}`,
        roomId: room.id,
        studentId: st.id,
        fromDate: "2026-01-10",
        rent: room.rent,
      });
      n++;
    }
  }
  return list;
}

const routine: AppData["routine"] = [];
{
  let n = 1;
  for (const cls of classes.slice(0, 6)) {
    for (const section of cls.sections) {
      for (let day = 0; day < 6; day++) {
        for (let period = 1; period <= 7; period++) {
          const sub = subjects[(n + period) % subjects.length];
          routine.push({
            id: `rt-${n}`,
            classId: cls.id,
            section,
            day,
            period,
            subjectId: sub.id,
            teacherId: sub.teacherId || "s-1",
            room: `কক্স-${100 + (period % 5)}`,
          });
          n++;
        }
      }
    }
  }
}

const discipline: AppData["discipline"] = [
  { id: "d-1", studentId: students[4]?.id ?? "", date: "2026-11-18", type: "দেরিতে উপস্থিতি", description: "সকালের সমাবেশের পরে বিদ্যালয়ে উপস্থিত", action: "অভিভাবককে সতর্ক করা হয়েছে" },
  { id: "d-2", studentId: students[12]?.id ?? "", date: "2026-11-12", type: "শৃঙ্খলা ভঙ্গ", description: "ক্লাসে অনুমতি ছাড়া কথা বলা", action: "শ্রেণি শিক্ষকের সাথে আলোচনা" },
];

const activities: AppData["activities"] = [
  { id: "a-1", at: "22-11-2026 11:42", user: "Demo Admin", action: "১২২ জন শিক্ষার্থীর উপস্থিতি সংরক্ষণ করেছেন" },
  { id: "a-2", at: "22-11-2026 11:15", user: "Demo Admin", action: "অভিভাবক সভার বিজ্ঞপ্তি প্রকাশ করেছেন" },
  { id: "a-3", at: "21-11-2026 16:30", user: "Abdul Karim", action: "৯ম শ্রেণির মার্ক এন্ট্রি সম্পন্ন করেছেন" },
  { id: "a-4", at: "21-11-2026 14:05", user: "Demo Admin", action: "৮৪৮.০৮ ৳ টাকা SMS ব্যালেন্স রিচার্জ করেছেন" },
  { id: "a-5", at: "20-11-2026 10:22", user: "Demo Admin", action: "নতুন শিক্ষার্থী ভর্তি করেছেন" },
  { id: "a-6", at: "19-11-2026 09:58", user: "Moinul Haque", action: "অক্টোবর মাসের Salary Sheet তৈরি করেছেন" },
];

export function makeSeedData(): AppData {
  const { income, expenses } = makeIncomeExpense();
  const activeStudents = students.filter((s) => s.status === "active");
  return {
    settings: {
      name: "Demo Model School",
      nameBn: "ডেমো মডেল স্কুল",
      eiin: "999999",
      address: "House #4 Road #2, Mirpur DOHS, Dhaka 1216",
      phone: "01700-000000",
      email: "info@bdeducationmanager.com",
      website: "bdeducationmanager.com",
      motto: "শিক্ষাই জাতির মেরুদণ্ড",
      smsServer: "bdeducationmanager.com",
      smsPort: "80",
      smsSender: "যেকোনো (SMS)",
    },
    students,
    classes,
    subjects,
    staff,
    attendance: makeAttendance(),
    feeHeads,
    feePayments: makeFeePayments(),
    income,
    expenses,
    salaries: makeSalaries(),
    exams,
    marks: makeMarks(),
    questions,
    notices,
    smsTemplates,
    smsLogs,
    smsBalance: 848.08,
    routes,
    vehicles,
    rooms,
    allocations: makeAllocations(),
    routine,
    lessonPlans: [],
    hostelPayments: [],
    discipline,
    activities,
  };
}
