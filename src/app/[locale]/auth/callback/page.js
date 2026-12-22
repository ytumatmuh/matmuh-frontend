"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import PageSkeleton from "@/app/components/PageSkeleton";
import { useAuth } from "@/lib/auth";
import { authClient } from "@/lib/auth/auth-client";

/**
 * Where the backend sends a login whose starting page it no longer knows. The
 * visitor goes on to that page; what went wrong stays in the auth context and
 * is shown there.
 */
export default function SignInReturnPage() {
  const router = useRouter();
  const { isLoading } = useAuth();

  useEffect(() => {
    // Not before the probe has cleaned the address: that is a history change of
    // its own and would cancel this one.
    if (!isLoading) router.replace(authClient.signInStart() ?? "/");
  }, [isLoading, router]);

  return <PageSkeleton />;
}
