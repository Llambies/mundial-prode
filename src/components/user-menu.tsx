"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { LogOut, User } from "lucide-react";
import { useState } from "react";

interface Props {
  name?: string | null;
}

export function UserMenu({ name }: Props) {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <User className="h-4 w-4" />
        {name || "Usuario"}
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleLogout}
        disabled={loading}
      >
        <LogOut className="mr-1 h-4 w-4" />
        Salir
      </Button>
    </div>
  );
}
