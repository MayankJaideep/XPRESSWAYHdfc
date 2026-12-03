"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@apollo/client";
import { VERIFY_ADMIN_SESSION } from "@/lib/graphql/serviceOperations";
import { clearAdminSession, getAdminToken, getAdminUsername } from "@/lib/adminSession";

export function useAdminGuard() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    setToken(getAdminToken());
    setUsername(getAdminUsername());
    setChecked(true);
  }, []);

  const { data, loading, error } = useQuery<{ verifyAdminSession: boolean }>(
    VERIFY_ADMIN_SESSION,
    {
      skip: !token,
      fetchPolicy: "network-only",
    }
  );

  useEffect(() => {
    if (!checked) return;
    if (!token) {
      router.replace("/admin/login");
      return;
    }
    if (!loading && (error || data?.verifyAdminSession === false)) {
      clearAdminSession();
      router.replace("/admin/login");
    }
  }, [checked, token, loading, error, data, router]);

  return {
    ready:
      checked &&
      Boolean(token) &&
      !loading &&
      !error &&
      data?.verifyAdminSession === true,
    username,
    logout: () => {
      clearAdminSession();
      router.replace("/admin/login");
    },
  };
}
