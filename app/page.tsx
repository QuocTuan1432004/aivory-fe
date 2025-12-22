"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthForm from "@/components/auth-form";
import { getCurrentUser, setCurrentUser } from "@/lib/storage";

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const savedUser = getCurrentUser();
    if (savedUser && savedUser.role) {
      router.push(savedUser.role === "admin" ? "/admin" : "/dashboard");
    } else {
      setIsLoading(false);
    }
  }, [router]);

  const handleAuthSuccess = (user: any) => {
    setCurrentUser(user);
    router.push(user?.role === "admin" ? "/admin" : "/dashboard");
  };

  const handleBack = () => {
    // Handle back button logic here
  };

  if (isLoading) {
    return null;
  }

  return <AuthForm onSuccess={handleAuthSuccess} onBack={handleBack} />;
}
