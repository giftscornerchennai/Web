import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function AdminLoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const errorMessage =
    params.error === "unauthorized"
      ? "You do not have admin access to this site."
      : null;

  return (
    <main className="flex min-h-[70vh] items-center justify-center py-12">
      <LoginForm errorMessage={errorMessage} />
    </main>
  );
}
