"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Package, Plus, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { translateSupabaseError } from "@/lib/utils";

type Role = "padrao" | "adm";
type Recurso = {
  id: string;
  titulo: string;
  descricao: string | null;
  quantidade_total: number;
  quantidade_usada: number;
  criado_em?: string;
};

const supabase = getSupabaseClient();

export default function RecursosPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("padrao");
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = useMemo(() => role === "adm", [role]);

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
      if (perfil?.role) setRole(perfil.role as Role);

      const { data: list } = await supabase
        .from("recursos")
        .select("*")
        .order("criado_em", { ascending: false });
      setRecursos(
        (list ?? []).map((r) => ({
          ...r,
          quantidade_total: Number(r.quantidade_total),
          quantidade_usada: Number(r.quantidade_usada),
        })),
      );
      setLoading(false);
    }
    load();
  }, [router]);

  if (loading) {
    return (
      <div className="container py-10">
        <p>Carregando recursos...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container max-w-xl py-10">
        <Card className="border-secondary/40 bg-secondary/10">
          <CardHeader>
            <CardTitle>Área restrita</CardTitle>
            <CardDescription>
              Apenas administradores podem gerenciar recursos.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/inicio">Voltar ao início</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  async function remover(r: Recurso) {
    if (!confirm(`Remover o recurso "${r.titulo}"?`)) return;
    const { error } = await supabase.from("recursos").delete().eq("id", r.id);
    if (error) {
      alert(translateSupabaseError(error));
      return;
    }
    setRecursos((prev) => prev.filter((item) => item.id !== r.id));
  }

  return (
    <div className="container space-y-6 py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Package className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-semibold">Recursos</h1>
            <p className="text-muted-foreground">
              Gerencie os recursos disponíveis da comunidade.
            </p>
          </div>
        </div>
        <Button asChild>
          <Link href="/recursos/novo">
            <Plus className="h-4 w-4 mr-2" />
            Novo recurso
          </Link>
        </Button>
      </div>

      {recursos.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              Nenhum recurso cadastrado ainda.
            </p>
            <Button asChild>
              <Link href="/recursos/novo">Criar primeiro recurso</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recursos.map((r) => {
            const disponivel = Math.max(0, r.quantidade_total - r.quantidade_usada);
            const percentual = r.quantidade_total > 0
              ? Math.round((disponivel / r.quantidade_total) * 100)
              : 0;
            return (
              <Card key={r.id} className="flex flex-col">
                <CardHeader className="flex-row items-start justify-between space-y-0 pb-3">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg line-clamp-2">{r.titulo}</CardTitle>
                    {r.descricao && (
                      <CardDescription className="line-clamp-2 mt-1">
                        {r.descricao}
                      </CardDescription>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">Disponível</span>
                      <span className="text-sm font-semibold">
                        {disponivel} / {r.quantidade_total}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          percentual > 50
                            ? "bg-green-500"
                            : percentual > 25
                              ? "bg-yellow-500"
                              : "bg-red-500"
                        }`}
                        style={{ width: `${percentual}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {percentual}% disponível
                    </p>
                  </div>
                  {r.criado_em && (
                    <p className="text-xs text-muted-foreground">
                      {new Date(r.criado_em).toLocaleDateString("pt-BR")}
                    </p>
                  )}
                  <div className="flex gap-2 pt-2">
                    <Button size="sm" variant="outline" asChild className="flex-1">
                      <Link href={`/recursos/${r.id}/editar`}>Editar</Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => remover(r)}
                      className="flex-1"
                    >
                      Remover
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" asChild>
          <Link href="/inicio">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar ao início
          </Link>
        </Button>
      </div>
    </div>
  );
}
