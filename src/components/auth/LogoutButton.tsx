"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
export default function LogoutButton() {
  const router = useRouter();
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/login"); router.refresh(); }
  return <button aria-label="লগআউট" onClick={logout} className="p-1 text-slate-400 hover:text-white"><LogOut size={15}/></button>;
}
