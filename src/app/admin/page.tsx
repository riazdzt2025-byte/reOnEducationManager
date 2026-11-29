import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, Bus, FileText, Settings2, ShieldCheck, UsersRound, WalletCards, GraduationCap } from "lucide-react";
import { getCurrentUser, listUsers } from "@/lib/auth";
import { ensureDatabaseReady, getData } from "@/lib/store";

export const dynamic = "force-dynamic";

const modules = [
  { href: "/settings/users", title: "ব্যবহারকারী ও অনুমতি", detail: "কর্মীদের account, role ও access পরিচালনা করুন।", icon: UsersRound },
  { href: "/students", title: "শিক্ষার্থী", detail: "ভর্তি, শিক্ষার্থী তালিকা ও profile পরিচালনা করুন।", icon: GraduationCap },
  { href: "/staff", title: "শিক্ষক ও কর্মী", detail: "কর্মী, designation ও payroll profile দেখুন।", icon: UsersRound },
  { href: "/academic/classes", title: "একাডেমিক সেটআপ", detail: "শ্রেণি, শাখা, বিষয় ও রুটিন পরিচালনা করুন।", icon: BookOpen },
  { href: "/accounts", title: "হিসাব ব্যবস্থাপনা", detail: "ফি, আয়, ব্যয় ও payroll-এ যান।", icon: WalletCards },
  { href: "/hostel", title: "হোস্টেল ও যাতায়াত", detail: "আবাসন, রুট ও যানবাহন পরিচালনা করুন।", icon: Bus },
  { href: "/reports", title: "রিপোর্ট ও নথি", detail: "স্কুলের রিপোর্ট ও printable document খুলুন।", icon: FileText },
  { href: "/settings", title: "প্রতিষ্ঠান সেটিংস", detail: "স্কুলের পরিচিতি ও configuration সম্পাদনা করুন।", icon: Settings2 },
];

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/unauthorized");
  await ensureDatabaseReady();
  const [data, users] = await Promise.all([Promise.resolve(getData()), listUsers()]);
  const stats = [
    { label: "শিক্ষার্থী", value: data.students.length },
    { label: "শিক্ষক ও কর্মী", value: data.staff.length },
    { label: "শ্রেণি", value: data.classes.length },
    { label: "ব্যবহারকারী account", value: users.length },
  ];

  return <div className="space-y-5">
    <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#25252f] to-[#3f3561] p-5 text-white sm:p-7">
      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-white/10 p-3"><ShieldCheck size={26}/></div>
        <div><p className="text-xs font-semibold uppercase tracking-widest text-violet-200">reOnEduMan administration</p><h2 className="mt-1 text-2xl font-bold">প্রশাসন প্যানেল</h2><p className="mt-1 text-sm text-slate-200">স্বাগতম, {user.name}। স্কুলের মডিউল ও ব্যবহারকারী account এক জায়গা থেকে পরিচালনা করুন।</p></div>
      </div>
    </section>
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map((item) => <div key={item.label} className="card p-4"><p className="text-sm text-gray-500">{item.label}</p><p className="mt-1 text-2xl font-bold text-gray-900">{item.value.toLocaleString("bn-BD")}</p></div>)}</section>
    <section><div className="mb-3 flex items-center justify-between"><h3 className="text-lg font-bold text-gray-900">Admin tools</h3><Link href="/settings/users" className="text-sm font-semibold text-brand-700 hover:underline">ব্যবহারকারী পরিচালনা →</Link></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{modules.map(({ href, title, detail, icon: Icon }) => <Link key={href} href={href} className="card group p-4 transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md"><span className="inline-flex rounded-lg bg-violet-50 p-2.5 text-brand-700"><Icon size={19}/></span><h4 className="mt-3 font-bold text-gray-900 group-hover:text-brand-700">{title}</h4><p className="mt-1 text-sm leading-6 text-gray-500">{detail}</p></Link>)}</div></section>
    <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">এটি reOnEduMan-এর custom admin console; Django-এর built-in admin framework নয়। প্রতিটি মডিউলের বিদ্যমান form ও permission নিয়ম অনুযায়ী তথ্য পরিচালিত হয়।</p>
  </div>;
}
