"use client";

import { AdminNav } from "@/components/admin/AdminNav";
import { signOut } from "@/app/admin/actions/auth";

export function AdminChrome() {
  return <AdminNav onSignOut={() => void signOut()} />;
}
