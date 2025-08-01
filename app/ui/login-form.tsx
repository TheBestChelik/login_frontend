"use client";

import { lusitana } from "@/app/ui/fonts";
import {
  AtSymbolIcon,
  KeyIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import { ArrowRightIcon } from "@heroicons/react/20/solid";
import { Button } from "@/app/ui/button";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import credentialsShema from "./validation";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const router = useRouter();

  function handleEmailChange(value: string) {
    setEmail(value);
    const result = credentialsShema.safeParse({ email: value, password });
    setErrors((prev) => ({
      ...prev,
      email: result.success
        ? undefined
        : result.error.flatten().fieldErrors.email?.[0],
    }));
  }

  function handlePasswordChange(value: string) {
    setPassword(value);
    const result = credentialsShema.safeParse({ email, password: value });
    setErrors((prev) => ({
      ...prev,
      password: result.success
        ? undefined
        : result.error.flatten().fieldErrors.password?.[0],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const result = credentialsShema.safeParse({ email, password });

    setErrors({
      email: result.success
        ? undefined
        : result.error.flatten().fieldErrors.email?.[0],
      password: result.success
        ? undefined
        : result.error.flatten().fieldErrors.password?.[0],
    });

    if (!result.success) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || response.statusText);
      }
      router.push("/");
      console.log("Pushed");
    } catch (err: any) {
      setError(err.message || "Login failed");
      setLoading(false);
    } finally {
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex-1 rounded-lg bg-gray-50 px-6 pb-4 pt-8">
        <h1 className={`${lusitana.className} mb-3 text-2xl`}>
          Please log in to continue.
        </h1>
        <div className="w-full">
          <div>
            <label
              className="mb-3 mt-5 block text-xs font-medium text-gray-900"
              htmlFor="email"
            >
              Email
            </label>
            <div className="relative">
              <input
                className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-10 text-sm outline-2 placeholder:text-gray-500"
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email address"
                required
                onChange={(e) => handleEmailChange(e.target.value)}
              />
              <AtSymbolIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
            </div>
            <div>
              {errors.email && (
                <p className="text-sm text-red-500 mt-1">{errors.email}</p>
              )}
            </div>
          </div>
          <div className="mt-4">
            <label
              className="mb-3 mt-5 block text-xs font-medium text-gray-900"
              htmlFor="password"
            >
              Password
            </label>
            <div className="relative">
              <input
                className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-10 text-sm outline-2 placeholder:text-gray-500"
                id="password"
                type="password"
                name="password"
                placeholder="Enter password"
                required
                minLength={6}
                onChange={(e) => handlePasswordChange(e.target.value)}
              />
              <KeyIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
            </div>
            <div>
              {errors.password && (
                <p className="text-sm text-red-500 mt-1">{errors.password}</p>
              )}
            </div>
          </div>
        </div>
        <input type="hidden" name="redirectTo" />
        <Button className="mt-4 w-full" aria-disabled={loading}>
          Log in <ArrowRightIcon className="ml-auto h-5 w-5 text-gray-50" />
        </Button>
        <div className="flex h-8 items-end space-x-1">
          {error && (
            <>
              <ExclamationCircleIcon className="h-5 w-5 text-red-500" />
              <p className="text-sm text-red-500">{error}</p>
            </>
          )}
        </div>
        <div className="flex h-8 items-end space-x-1 text-sm text-gray-600">
          <span>Don't have an account?</span>
          <Link
            href="/register"
            className="font-semibold text-blue-600 hover:text-blue-800 transition-colors"
          >
            Register
          </Link>
        </div>
      </div>
    </form>
  );
}
