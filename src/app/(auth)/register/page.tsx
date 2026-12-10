import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create your account" };

export default function RegisterPage() {
  return (
    <div>
      <div className="mb-7">
        <h1 className="font-display text-[1.7rem] font-bold tracking-tight">Create your vault</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Free to start. Private by default. Organized from day one.
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
