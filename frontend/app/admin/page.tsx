import type { Metadata } from "next";
import { AdminPanel } from "@/components/AdminPanel";

export const metadata: Metadata = {
  title: "Admin Login | Radmonk Salon",
  description: "Admin login for Radmonk Salon."
};

export default function AdminPage() {
  return <AdminPanel />;
}
