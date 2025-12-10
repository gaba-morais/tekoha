"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { translateSupabaseError } from "@/lib/utils";

type Aviso = {
  id: string;
  titulo: string;
  corpo: string | null;
  publicado_em: string;
  autor_id: string | null;
};

const supabase = getSupabaseClient();

export default function EditarAvisoPage() {
  const router = useRouter();
  const params = useParams();
  const avisoId = params.id as string;

  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [role, setRole] = useState<"padrao" | "adm">("padrao");
  const [form, setForm] = useState({
    titulo: "",
    corpo: "",
  });

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace("/autenticacao");
        return;
      }

      const { data: perfil } = await supabase
        .from("usuarios")
        .select("role")
        .eq("id", data.session.user.id)
        .single();
      if (perfil?.role) setRole(perfil.role as "padrao" | "adm");

      if (perfil?.role !== "adm") {
        router.replace("/avisos");
        return;
      }

      const { data: a } = await supabase
        .from("avisos")
        .select("*")
        .eq("id", avisoId)
        .single();

      if (!a) {
        router.replace("/avisos");
        return;
      }

      setAviso(a);
      setForm({
        titulo: a.titulo,
        corpo: a.corpo ?? "",
      });
      setLoading(false);
    }
    load();
  }, [router, avisoId]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!aviso) return;
    setSaving(true);
    setMessage(null);

    const { error } = await supabase
      .from("avisos")
      .update({
        titulo: form.titulo,
        corpo: form.corpo || null,
      })
      .eq("id", aviso.id);

    if (error) {
      setMessage(translateSupabaseError(error));
      setSaving(false);
      return;
    }

    router.push("/avisos");
  }

  if (loading) {
    return (
      <div className="container py-10">
        <p>Carregando...</p>
      </div>
    );
  }

  if (!aviso) {
    return null;
  }

  return (
    <div className="container max-w-2xl space-y-6 py-10">
      <div>
        <h1 className="text-3xl font-semibold">Editar aviso</h1>
        <p className="text-muted-foreground">Atualize as informações do aviso.</p>
      </div>

      {message && (
        <div
          className={`rounded-md px-4 py-3 text-sm ${
            message.includes("sucesso") || message.includes("salvo")
              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          {message}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Informações do aviso</CardTitle>
          <CardDescription>Atualize os dados abaixo.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="titulo">Título *</Label>
              <Input
                id="titulo"
                value={form.titulo}
                onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="corpo">Conteúdo</Label>
              <textarea
                id="corpo"
                className="min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.corpo}
                onChange={(e) => setForm((p) => ({ ...p, corpo: e.target.value }))}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={saving}>
                {saving ? "Salvando..." : "Salvar alterações"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/avisos">Cancelar</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

