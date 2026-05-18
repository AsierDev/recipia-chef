"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPassword } from "@/lib/actions/auth";

const initialState = { error: "" as unknown };

export default function ResetPasswordPage() {
  const [state, formAction, isPending] = useActionState(
    async (_prev: typeof initialState, formData: FormData) =>
      resetPassword(formData),
    initialState,
  );

  const errorMessage =
    typeof state?.error === "string"
      ? state.error
      : state?.error
        ? "Error al actualizar la contraseña"
        : null;

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Nueva Contraseña</CardTitle>
        <CardDescription>
          Elige una nueva contraseña para tu cuenta
        </CardDescription>
      </CardHeader>
      <form action={formAction}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">Nueva contraseña</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Mínimo 6 caracteres"
              required
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar contraseña</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Repite tu contraseña"
              required
              autoComplete="new-password"
            />
          </div>
          {errorMessage && (
            <p className="text-sm text-destructive">{errorMessage}</p>
          )}
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Actualizando..." : "Actualizar Contraseña"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
