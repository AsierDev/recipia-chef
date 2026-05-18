import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Acceso - Recipia Chef",
  description: "Inicia sesión o crea tu cuenta en Recipia Chef",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
