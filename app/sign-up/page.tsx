import { AuthScreen } from "@/components/auth/AuthScreen";

export const metadata = { title: "Create account" };

export default function SignUpPage() {
  return <AuthScreen initialMode="signup" />;
}
