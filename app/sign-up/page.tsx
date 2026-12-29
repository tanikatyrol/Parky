import { AuthScreen } from "@/components/auth/AuthScreen";

export const metadata = {
  title: "Create account",
  description: "Create a PARKY account and start saving your parking spots.",
};

export default function SignUpPage() {
  return <AuthScreen initialMode="signup" />;
}
