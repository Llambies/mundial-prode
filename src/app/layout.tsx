import type { Metadata, Viewport } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import "./globals.css";
import { BottomNav } from "@/components/bottom-nav";
import { AuthProvider } from "@/components/auth-provider";
import { UserMenu } from "@/components/user-menu";

export const metadata: Metadata = {
  title: "Mundial Prode 2026",
  description: "Pronósticos del Mundial 2026 con amigos",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="es">
      <body className="min-h-screen pb-16">
        <AuthProvider session={session}>
          <main className="mx-auto max-w-lg px-4 py-4">
            {session && (
              <div className="mb-4">
                <UserMenu name={session.user?.name} />
              </div>
            )}
            {children}
          </main>
          {session && <BottomNav />}
        </AuthProvider>
      </body>
    </html>
  );
}
