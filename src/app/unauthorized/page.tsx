import Link from "next/link";
export default function UnauthorizedPage() {
  return <main className="flex min-h-screen items-center justify-center p-4"><div className="card max-w-md p-8 text-center"><h1 className="text-xl font-bold">এই পাতায় প্রবেশের অনুমতি নেই</h1><p className="mt-2 text-sm text-gray-500">আপনার account role এই কাজটি অনুমোদন করে না।</p><Link href="/" className="btn-primary mt-5">ড্যাশবোর্ডে ফিরুন</Link></div></main>;
}
