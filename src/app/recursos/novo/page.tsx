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

export default function NovoRecursoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [role, setRole] = useState<"padrao" | "adm">("padrao");
  const [form, setForm] = useState({
    titulo: "",
    descricao: "",
    quantidade_total: 0,
    quantidade_usada: 0,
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
        router.replace("/recursos");
        return;
      }

      setLoading(false);
    }
    load();
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload = {
      titulo: form.titulo,
      descricao: form.descricao || null,
      quantidade_total: Number(form.quantidade_total),
      quantidade_usada: Number(form.quantidade_usada),
    };

    const { error } = await supabase.from("recursos").insert(payload);

    if (error) {
      setMessage(translateSupabaseError(error));
      setSaving(false);
      return;
    }

    router.push("/recursos");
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
        <h1 className="text-3xl font-semibold">Novo recurso</h1>
        <p className="text-muted-foreground">
          Cadastre um novo recurso disponível para a comunidade.
        </p>
      </div>

      {message && (
        <div
          className={`rounded-md px-4 py-3 text-sm ${
            message.includes("sucesso") || message.includes("criado")
              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          {message}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Informações do recurso</CardTitle>
          <CardDescription>
            Preencha os dados abaixo para criar um novo recurso.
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
                placeholder="Ex: Equipamentos de pesca"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição</Label>
              <textarea
                id="descricao"
                className="min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.descricao}
                onChange={(e) =>
                  setForm((p) => ({ ...p, descricao: e.target.value }))
                }
                placeholder="Descreva o recurso..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="quantidade_total">Quantidade total *</Label>
                <Input
                  id="quantidade_total"
                  type="number"
                  min={0}
                  value={form.quantidade_total}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      quantidade_total: Number(e.target.value),
                    }))
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantidade_usada">Quantidade usada</Label>
                <Input
                  id="quantidade_usada"
                  type="number"
                  min={0}
                  value={form.quantidade_usada}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      quantidade_usada: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={saving}>
                {saving ? "Salvando..." : "Criar recurso"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/recursos">Cancelar</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

