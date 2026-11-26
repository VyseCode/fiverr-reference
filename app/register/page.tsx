import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Join" };

export default async function RegisterPage() {
  const session = await getSession();
  if (session) redirect("/");
  return <AuthForm mode="register" />;
}
