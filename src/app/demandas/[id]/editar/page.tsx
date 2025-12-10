"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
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

type DemandaStatus = "aberta" | "andamento" | "concluida";
type Demanda = {
  id: string;
  titulo: string;
  descricao: string | null;
  status: DemandaStatus;
  autor_id: string;
};

const supabase = getSupabaseClient();

export default function EditarDemandaPage() {
  const router = useRouter();
  const params = useParams();
  const demandaId = params.id as string;

  const [role, setRole] = useState<"padrao" | "adm">("padrao");
  const [userId, setUserId] = useState<string | null>(null);
  const [demanda, setDemanda] = useState<Demanda | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    titulo: "",
    descricao: "",
    status: "aberta" as DemandaStatus,
  });

  const isAdmin = useMemo(() => role === "adm", [role]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace("/autenticacao");
        return;
      }
      const uid = data.session.user.id;
      setUserId(uid);

      const { data: perfil } = await supabase
        .from("usuarios")
        .select("role")
        .eq("id", uid)
        .single();
      if (perfil?.role) setRole(perfil.role as "padrao" | "adm");

      const { data: d } = await supabase
        .from("demandas")
        .select("*")
        .eq("id", demandaId)
        .single();

      if (!d) {
        router.replace("/demandas");
        return;
      }

      const canEdit = isAdmin || d.autor_id === uid;
      if (!canEdit) {
        router.replace("/demandas");
        return;
      }

      setDemanda(d);
      setForm({
        titulo: d.titulo,
        descricao: d.descricao ?? "",
        status: d.status,
      });
      setLoading(false);
    }
    load();
  }, [router, demandaId, isAdmin]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!demanda) return;
    setSaving(true);
    setMessage(null);

    const { error } = await supabase
      .from("demandas")
      .update({
        titulo: form.titulo,
        descricao: form.descricao || null,
        status: form.status,
      })
      .eq("id", demanda.id);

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

  if (!demanda) {
    return null;
  }

  return (
    <div className="container max-w-2xl space-y-6 py-10">
      <div>
        <h1 className="text-3xl font-semibold">Editar demanda</h1>
        <p className="text-muted-foreground">Atualize as informações da demanda.</p>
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
          <CardTitle>Informações da demanda</CardTitle>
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
              <Label htmlFor="descricao">Descrição</Label>
              <textarea
                id="descricao"
                className="min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.descricao}
                onChange={(e) =>
                  setForm((p) => ({ ...p, descricao: e.target.value }))
                }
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
                {saving ? "Salvando..." : "Salvar alterações"}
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

