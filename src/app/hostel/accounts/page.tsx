import { getData } from "@/lib/store";
import { formatBnDate, formatBnMoney, toBn } from "@/lib/format";
import { Section } from "@/components/ui";
import ManageRecordButton from "@/components/ManageRecordButton";
export const dynamic = "force-dynamic";
const paymentOptions = [{ value: "cash", label: "নগদ" }, { value: "bkash", label: "বিকাশ" }, { value: "nagad", label: "নগদ (মোবাইল)" }, { value: "rocket", label: "রকেট" }, { value: "bank", label: "ব্যাংক" }];
const fields = [{ key: "date", label: "তারিখ", type: "date" as const }, { key: "category", label: "ক্যাটাগরি", required: true }, { key: "title", label: "বিবরণ", required: true }, { key: "amount", label: "পরিমাণ", type: "number" as const, required: true }, { key: "method", label: "মাধ্যম", type: "select" as const, options: paymentOptions }, { key: "note", label: "নোট" }];
export default function HostelAccounts() {
  const d = getData();
  const income = d.income.filter(x => /হোস্টেল|hostel/i.test(`${x.category} ${x.title}`));
  const expenses = d.expenses.filter(x => /হোস্টেল|hostel/i.test(`${x.category} ${x.title}`));
  const totalIncome = income.reduce((sum, x) => sum + x.amount, 0);
  const totalExpenses = expenses.reduce((sum, x) => sum + x.amount, 0);
  return <div className="space-y-4"><div className="grid gap-3 sm:grid-cols-3"><div className="card p-4"><p className="text-xs text-gray-500">মোট আয়</p><b className="text-xl text-emerald-600">{formatBnMoney(totalIncome)}</b></div><div className="card p-4"><p className="text-xs text-gray-500">মোট ব্যয়</p><b className="text-xl text-red-500">{formatBnMoney(totalExpenses)}</b></div><div className="card p-4"><p className="text-xs text-gray-500">নিট ব্যালেন্স</p><b className="text-xl">{formatBnMoney(totalIncome - totalExpenses)}</b></div></div>
    <div className="card flex flex-wrap items-center gap-2 p-3"><span className="text-sm text-gray-600">লেনদেন: {toBn(income.length + expenses.length)}</span><div className="flex-1"/><ManageRecordButton resource="income" fields={fields} title="হোস্টেল আয় যোগ" label="＋ আয় যোগ" initial={{ category: "হোস্টেল" }} buttonClass="btn-ghost"/><ManageRecordButton resource="expenses" fields={fields} title="হোস্টেল ব্যয় যোগ" label="＋ ব্যয় যোগ" initial={{ category: "হোস্টেল" }}/></div>
    <Section title="হোস্টেল আয়-ব্যয়ের খাতা"><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-right"><thead className="bg-gray-50"><tr>{["তারিখ", "ধরন", "ক্যাটাগরি", "বিবরণ", "মাধ্যম", "পরিমাণ"].map(h => <th className="th" key={h}>{h}</th>)}</tr></thead><tbody className="divide-y">{[...income.map(x => ({ ...x, kind: "আয়" })), ...expenses.map(x => ({ ...x, kind: "ব্যয়" }))].sort((a, b) => b.date.localeCompare(a.date)).map(x => <tr key={`${x.kind}-${x.id}`}><td className="td">{formatBnDate(x.date)}</td><td className={`td font-semibold ${x.kind === "আয়" ? "text-emerald-700" : "text-red-600"}`}>{x.kind}</td><td className="td">{x.category}</td><td className="td">{x.title}</td><td className="td">{x.method}</td><td className="td">{formatBnMoney(x.amount)}</td></tr>)}</tbody></table>{income.length + expenses.length === 0 && <p className="p-6 text-center text-sm text-gray-500">এখনো কোনো হোস্টেল আয় বা ব্যয় নেই। উপরের বোতাম থেকে লেনদেন যোগ করুন।</p>}</div></Section>
  </div>;
}
