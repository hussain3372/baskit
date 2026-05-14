import SignInForm from "@/components/auth/user/SignInForm";
import { signInMetadata } from "@/lib/siteMetadata";

export const metadata = signInMetadata;

export default function SignIn() {
  return <SignInForm />;
}
