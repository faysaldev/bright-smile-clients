"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import FormError from "@/src/components/admin/FormError";
import { useLoginMutation } from "@/src/redux/features/auth/authApi";
import { setUser } from "@/src/redux/features/auth/authSlice";
import { baseApi } from "@/src/redux/baseApi/baseApi";
import { useAppDispatch } from "@/src/redux/hooks";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getHomePage, isStaffRole } from "@/src/lib/staffAccess";
import teeth from "@/src/assets/teeth/teeth-hero.webp";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning.";
  return hour < 18 ? "Good afternoon." : "Good evening.";
};

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    try {
      const account = await login({
        email: String(form.get("email")).trim(),
        password: form.get("password"),
      }).unwrap();
      const { name, email, id, role, doctorId, token } = account ?? {};
      if (!isStaffRole(role) || !token) {
        setError("This account does not have staff access.");
        return;
      }
      // Never show data loaded for the person logged in before
      dispatch(baseApi.util.resetApiState());
      dispatch(setUser({ user: { name, email, id, role, doctorId }, token }));
      router.replace(getHomePage(role));
    } catch (failure) {
      setError(
        getErrorMessage(failure, "You could not be logged in. Check your connection and try again."),
      );
    }
  };

  return (
    <main className="flex min-h-dvh flex-col bg-white lg:flex-row">
      <div className="relative flex min-h-76 flex-col justify-between gap-6 overflow-hidden bg-foreground p-[clamp(1.25rem,3.5vw,3.5rem)] text-white lg:w-1/2">
        <Link href="/" className="relative z-1 self-start py-2.5 underline underline-offset-4">
          Back to the website
        </Link>
        <Image
          src={teeth}
          alt=""
          priority
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="absolute right-0 top-[37%] w-[min(54%,17rem)] max-w-none -translate-y-1/2 lg:right-auto lg:left-[9%] lg:top-1/2 lg:w-[118%]"
        />
        <p className="display relative z-1">{getGreeting()}</p>
      </div>
      <div className="flex flex-1 items-center justify-center px-5 py-12">
        <form onSubmit={handleSubmit} className="flex w-full max-w-100 flex-col gap-5">
          <h1 className="headline-sm">Staff login</h1>
          <label className="field-label">
            Email
            <input name="email" type="email" required autoComplete="username" className="field" />
          </label>
          <label className="field-label">
            Password
            <input name="password" type="password" required autoComplete="current-password" className="field" />
          </label>
          <FormError message={error} />
          <button type="submit" disabled={isLoading} className="site-button bg-accent text-white">
            {isLoading ? "Logging in" : "Log in"}
          </button>
          <p className="text-sm text-mute">
            Forgot your password? Ask an admin to reset it for you.
          </p>
        </form>
      </div>
    </main>
  );
}
