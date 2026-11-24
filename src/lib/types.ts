// Shared domain types for the reOnEduMan school management app

export type StudentStatus = "active" | "inactive";

export interface Student {
  id: string;
  admissionNo: string;
  admissionDate: string; // YYYY-MM-DD
  roll: string;
  classId: string;
  section: string;
  name: string;
  nameBn?: string;
  gender: "male" | "female";
  dob: string;
  bloodGroup?: string;
  religion?: string;
  nationality?: string;
  phone?: string;
  email?: string;
  address?: string;
  fatherName: string;
  fatherPhone?: string;
  motherName?: string;
  motherPhone?: string;
  guardianName?: string;
  guardianRelation?: string;
  guardianPhone?: string;
  previousSchool?: string;
  birthRegNo?: string;
  photoUrl?: string;
  monthlyFee: number;
  transportFee?: number;
  transportRouteId?: string;
  hostelFee?: number;
  status: StudentStatus;
  createdAt: string;
}

export interface ClassRoom {
  id: string;
  name: string; // "১ম শ্রেণি"
  numericName: string; // "Class 1"
  sections: string[]; // ["ক", "খ"]
  teacherId?: string;
  room?: string;
  monthlyFee: number;
}

export interface Subject {
  id: string;
  name: string; // "English"
  nameBn?: string;
  code?: string;
  fullMarks: number;
  passMarks: number;
  classIds: string[];
  teacherId?: string;
}

export interface Staff {
  id: string;
  employeeId: string;
  name: string;
  nameBn?: string;
  role: "teacher" | "staff" | "admin";
  designation: string;
  department?: string;
  phone: string;
  email?: string;
  nid?: string;
  joinDate: string;
  salary: number;
  status: "active" | "inactive";
  qualification?: string;
  address?: string;
  dob?: string;
  bloodGroup?: string;
}

export type AttendanceStatus = "present" | "absent" | "late" | "leave";

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  studentId: string;
  classId: string;
  section: string;
  status: AttendanceStatus;
}

export interface FeeHead {
  id: string;
  name: string; // "মাসিক বিদ্যালয় ফি"
  amount: number;
  classId?: string; // undefined = all classes
  frequency: "monthly" | "one-time" | "quarterly" | "yearly";
}

export interface FeePayment {
  id: string;
  receiptNo: string;
  studentId: string;
  date: string;
  amount: number;
  method: "cash" | "bkash" | "nagad" | "rocket" | "bank";
  feeHeadId?: string;
  month?: string; // YYYY-MM
  note?: string;
  receivedBy: string;
}

export interface Expense {
  id: string;
  date: string;
  category: string;
  title: string;
  amount: number;
  method: "cash" | "bkash" | "nagad" | "rocket" | "bank";
  note?: string;
}

export interface Income {
  id: string;
  date: string;
  category: string;
  title: string;
  amount: number;
  method: "cash" | "bkash" | "nagad" | "rocket" | "bank";
  note?: string;
}

export interface SalaryPayment {
  id: string;
  staffId: string;
  month: string; // YYYY-MM
  basic: number;
  houseRent: number;
  medical: number;
  transport: number;
  gross: number;
  deduction: number;
  net: number;
  paid: boolean;
  paidDate?: string;
  method?: "cash" | "bkash" | "nagad" | "rocket" | "bank";
}

export interface Exam {
  id: string;
  name: string;
  classId: string;
  startDate: string;
  endDate: string;
  status: "draft" | "ongoing" | "completed";
}

export interface MarkEntry {
  id: string;
  examId: string;
  studentId: string;
  subjectId: string;
  marks: number; // obtained
}

export interface Question {
  id: string;
  subjectId: string;
  classId: string;
  type: "mcq" | "short" | "essay" | "truefalse";
  question: string;
  options?: string[];
  answer?: string;
  marks: number;
  chapter?: string;
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  date: string;
  audience: "all" | "students" | "staff" | string; // classId for specific
  published: boolean;
  createdBy: string;
}

export interface SmsTemplate {
  id: string;
  name: string;
  body: string;
  category: string;
}

export interface SmsLog {
  id: string;
  date: string;
  recipients: number;
  body: string;
  status: "sent" | "failed";
  balanceAfter: number;
}

export interface TransportRoute {
  id: string;
  name: string;
  stops: string[];
  fare: number;
  vehicleId?: string;
}

export interface Vehicle {
  id: string;
  number: string;
  type: string;
  driver: string;
  driverPhone?: string;
  capacity: number;
  monthlyCost: number;
}

export interface HostelRoom {
  id: string;
  name: string;
  type: "single" | "double" | "shared";
  capacity: number;
  rent: number;
  occupied: number;
}

export interface HostelAllocation {
  id: string;
  roomId: string;
  studentId: string;
  fromDate: string;
  rent: number;
}

export interface RoutineSlot {
  id: string;
  classId: string;
  section: string;
  day: number; // 0=Sunday .. 5=Friday (BD week starts Sunday)
  period: number;
  subjectId: string;
  teacherId: string;
  room?: string;
}

export interface DisciplineRecord {
  id: string;
  studentId: string;
  date: string;
  type: string;
  description: string;
  action: string;
}

export interface LessonPlanRecord {
  id: string;
  teacherId: string;
  subjectId: string;
  classId: string;
  date: string;
  topic: string;
  status: "draft" | "pending" | "approved";
  note?: string;
}

export interface HostelPayment {
  id: string;
  allocationId: string;
  studentId: string;
  date: string;
  month: string;
  amount: number;
  method: FeePayment["method"];
}

export interface ActivityLog {
  id: string;
  at: string;
  user: string;
  action: string;
}

export interface SchoolSettings {
  name: string;
  nameBn: string;
  eiin: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  motto?: string;
  logoUrl?: string;
  smsServer: string;
  smsPort: string;
  smsSender: string;
}

export interface AppData {
  settings: SchoolSettings;
  students: Student[];
  classes: ClassRoom[];
  subjects: Subject[];
  staff: Staff[];
  attendance: AttendanceRecord[];
  feeHeads: FeeHead[];
  feePayments: FeePayment[];
  income: Income[];
  expenses: Expense[];
  salaries: SalaryPayment[];
  exams: Exam[];
  marks: MarkEntry[];
  questions: Question[];
  notices: Notice[];
  smsTemplates: SmsTemplate[];
  smsLogs: SmsLog[];
  smsBalance: number;
  routes: TransportRoute[];
  vehicles: Vehicle[];
  rooms: HostelRoom[];
  allocations: HostelAllocation[];
  routine: RoutineSlot[];
  lessonPlans: LessonPlanRecord[];
  hostelPayments: HostelPayment[];
  discipline: DisciplineRecord[];
  activities: ActivityLog[];
}
