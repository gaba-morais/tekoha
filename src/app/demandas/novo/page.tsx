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

type DemandaStatus = "aberta" | "andamento" | "concluida";

const supabase = getSupabaseClient();

export default function NovaDemandaPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    titulo: "",
    descricao: "",
    status: "aberta" as DemandaStatus,
  });

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace("/autenticacao");
        return;
      }
      setUserId(data.session.user.id);
      setLoading(false);
    }
    load();
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    setMessage(null);

    const { error } = await supabase.from("demandas").insert({
      titulo: form.titulo,
      descricao: form.descricao || null,
      status: form.status,
      autor_id: userId,
    });

    if (error) {
      setMessage(translateSupabaseError(error));
      setSaving(false);
      return;
    }

    router.push("/demandas");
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
        <h1 className="text-3xl font-semibold">Nova demanda</h1>
        <p className="text-muted-foreground">
          Registre uma nova demanda da comunidade.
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
          <CardTitle>Informações da demanda</CardTitle>
          <CardDescription>
            Preencha os dados abaixo para criar uma nova demanda.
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
                placeholder="Ex: Construção de poço artesiano"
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
                placeholder="Descreva os detalhes da demanda..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value as DemandaStatus }))
                }
              >
                <option value="aberta">Aberta</option>
                <option value="andamento">Em andamento</option>
                <option value="concluida">Concluída</option>
              </select>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={saving}>
                {saving ? "Salvando..." : "Criar demanda"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/demandas">Cancelar</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

