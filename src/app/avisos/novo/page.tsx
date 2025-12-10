"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

const supabase = getSupabaseClient();

export default function NovoAvisoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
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
      setUserId(data.session.user.id);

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

      setLoading(false);
    }
    load();
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    setMessage(null);

    const { error } = await supabase.from("avisos").insert({
      titulo: form.titulo,
      corpo: form.corpo || null,
      autor_id: userId,
    });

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

  return (
    <div className="container max-w-2xl space-y-6 py-10">
      <div>
        <h1 className="text-3xl font-semibold">Novo aviso</h1>
        <p className="text-muted-foreground">
          Publique um novo aviso para a comunidade.
        </p>
      </div>

      {message && (
        <div
          className={`rounded-md px-4 py-3 text-sm ${
            message.includes("sucesso") || message.includes("criado") || message.includes("publicado")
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
          <CardDescription>
            Preencha os dados abaixo para publicar um novo aviso.
          </CardDescription>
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
                placeholder="Ex: Reunião comunitária na próxima semana"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="corpo">Conteúdo</Label>
              <textarea
                id="corpo"
                className="min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.corpo}
                onChange={(e) => setForm((p) => ({ ...p, corpo: e.target.value }))}
                placeholder="Escreva o conteúdo do aviso..."
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={saving}>
                {saving ? "Publicando..." : "Publicar aviso"}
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

