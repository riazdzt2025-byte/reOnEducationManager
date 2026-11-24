import { getData } from "@/lib/store";
import HostelRentClient from "@/components/hostel/HostelRentClient";
export const dynamic = "force-dynamic";
export default function HostelRent() {
  const d = getData();
  return <HostelRentClient allocations={d.allocations} students={d.students} rooms={d.rooms} payments={d.hostelPayments}/>;
}
