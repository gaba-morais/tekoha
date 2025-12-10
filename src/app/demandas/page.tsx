"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Plus, ArrowLeft } from "lucide-react";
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
type Demanda = {
  id: string;
  titulo: string;
  descricao: string | null;
  status: "aberta" | "andamento" | "concluida";
  autor_id: string;
  criado_em?: string;
};

const supabase = getSupabaseClient();

export default function DemandasPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("padrao");
  const [userId, setUserId] = useState<string | null>(null);
  const [demandas, setDemandas] = useState<Demanda[]>([]);
  const [loading, setLoading] = useState(true);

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
      if (perfil?.role) setRole(perfil.role as Role);

      const query = supabase
        .from("demandas")
        .select("*")
        .order("criado_em", { ascending: false });

      const { data: list } = await query;
      setDemandas(list ?? []);
      setLoading(false);
    }
    load();
  }, [router]);

  function canEdit(d: Demanda) {
    return isAdmin || d.autor_id === userId;
  }

  async function remover(d: Demanda) {
    if (!canEdit(d)) return;
    if (!confirm(`Remover a demanda "${d.titulo}"?`)) return;
    const { error } = await supabase.from("demandas").delete().eq("id", d.id);
    if (error) {
      alert(translateSupabaseError(error));
      return;
    }
    setDemandas((prev) => prev.filter((item) => item.id !== d.id));
  }

  if (loading) {
    return (
      <div className="container py-10">
        <p>Carregando demandas...</p>
      </div>
    );
  }

  const demandasFiltradas = isAdmin
    ? demandas
    : demandas.filter((d) => d.autor_id === userId);

  return (
    <div className="container space-y-6 py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-semibold">Demandas</h1>
            <p className="text-muted-foreground">
              {isAdmin
                ? "Visualize e gerencie todas as demandas da comunidade."
                : "Visualize e gerencie suas demandas."}
            </p>
          </div>
        </div>
        <Button asChild>
          <Link href="/demandas/novo">
            <Plus className="h-4 w-4 mr-2" />
            Nova demanda
          </Link>
        </Button>
      </div>

      {demandasFiltradas.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              Nenhuma demanda cadastrada ainda.
            </p>
            <Button asChild>
              <Link href="/demandas/novo">Criar primeira demanda</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {demandasFiltradas.map((d) => (
            <Card key={d.id} className="flex flex-col">
              <CardHeader className="flex-row items-start justify-between space-y-0 pb-3">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-lg line-clamp-2">{d.titulo}</CardTitle>
                  {d.descricao && (
                    <CardDescription className="line-clamp-2 mt-1">
                      {d.descricao}
                    </CardDescription>
                  )}
                </div>
                <span
                  className={`ml-2 shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold uppercase ${
                    d.status === "concluida"
                      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                      : d.status === "andamento"
                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                        : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                  }`}
                >
                  {d.status}
                </span>
              </CardHeader>
              <CardContent className="mt-auto pt-0">
                {d.criado_em && (
                  <p className="text-xs text-muted-foreground mb-3">
                    {new Date(d.criado_em).toLocaleDateString("pt-BR")}
                  </p>
                )}
                {canEdit(d) && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" asChild className="flex-1">
                      <Link href={`/demandas/${d.id}/editar`}>Editar</Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => remover(d)}
                      className="flex-1"
                    >
                      Remover
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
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
