"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import SmileOrbit from "@/src/components/site/SmileOrbit";
import PageTitle from "@/src/components/site/PageTitle";
import { Eyebrow } from "@/src/components/site/icons";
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
  if (hour < 12) return "morning.";
  return hour < 18 ? "afternoon." : "evening.";
};

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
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
    <main className="staff-login lagoon-light gutter flex min-h-dvh flex-col py-6 lg:py-10">
      <div className="flex flex-wrap items-center justify-between gap-x-5">
        <Link href="/" className="flex min-h-11 items-center">
          <Image src="/smile-cue.svg" alt="Smile Cue" priority width={1252} height={256} className="h-auto w-36 sm:w-44" />
        </Link>
        <Link href="/" className="page-back text-sm">
          <ArrowLeft size={17} aria-hidden="true" /> Back to the website
        </Link>
      </div>
      <div className="my-auto grid items-center gap-10 py-10 lg:grid-cols-2 lg:gap-[7vw]">
        <div className="mx-auto w-full max-w-110">
          <Eyebrow>Staff login</Eyebrow>
          <PageTitle className="text-[clamp(3rem,5.9vw,6rem)]" accent={getGreeting()}>Good</PageTitle>
          <form onSubmit={handleSubmit} className="page-enter mt-8 flex flex-col gap-5">
            <label className="field-label">
              Email
              <input name="email" type="email" required autoComplete="username" className="field" />
            </label>
            <div className="field-label">
              <label htmlFor="staff-password">Password</label>
              <span className="relative">
                <input name="password" id="staff-password" type={showPassword ? "text" : "password"} required autoComplete="current-password" className="field pr-14" />
                <button type="button" className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center rounded-full text-mute hover:text-accent"
                  aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </span>
            </div>
            {error && <FormError message={error} />}
            <button type="submit" disabled={isLoading} className="site-button min-h-14 bg-accent text-white">
              {isLoading ? "Logging in" : "Log in"} <ArrowRight size={18} aria-hidden="true" />
            </button>
            <p className="text-sm text-mute">
              Forgot your password? Ask an admin to reset it for you.
            </p>
          </form>
        </div>
        <div className="model-stage page-enter hidden lg:block">
          <SmileOrbit />
          <Image src={teeth} alt="" priority fill sizes="45vw" className="object-contain p-[7%]" />
        </div>
      </div>
    </main>
  );
}
