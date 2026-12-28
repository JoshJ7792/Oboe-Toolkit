"use client";

import { SignIn } from "@clerk/nextjs";
import { useBack, withBack } from "../back";

/** Clerk's sign-in form. Its link to sign up keeps the page to go back to afterwards. */
export function SignInForm() {
  const back = useBack();
  return (
    <SignIn
      routing="hash" // the steps go after a # in the address, so the page itself can stay static
      fallbackRedirectUrl={back}
      signUpUrl={withBack("/sign-up", back)}
      // A new Google account mustn't slip in here, because only the sign-up page asks for an age.
      withSignUp={false}
      transferable={false}
    />
  );
}
