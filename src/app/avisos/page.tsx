"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Plus, ArrowLeft } from "lucide-react";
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
type Aviso = {
  id: string;
  titulo: string;
  corpo: string | null;
  publicado_em: string;
  autor_id: string | null;
};

const supabase = getSupabaseClient();

export default function AvisosPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("padrao");
  const [avisos, setAvisos] = useState<Aviso[]>([]);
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
        .from("avisos")
        .select("*")
        .order("publicado_em", { ascending: false });
      setAvisos(list ?? []);
      setLoading(false);
    }
    load();
  }, [router]);

  async function remover(aviso: Aviso) {
    if (!isAdmin) return;
    if (!confirm(`Remover o aviso "${aviso.titulo}"?`)) return;
    const { error } = await supabase.from("avisos").delete().eq("id", aviso.id);
    if (error) {
      alert(translateSupabaseError(error));
      return;
    }
    setAvisos((prev) => prev.filter((a) => a.id !== aviso.id));
  }

  if (loading) {
    return (
      <div className="container py-10">
        <p>Carregando avisos...</p>
      </div>
    );
  }

  return (
    <div className="container space-y-6 py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Bell className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-semibold">Avisos</h1>
            <p className="text-muted-foreground">
              Comunicação interna para toda a comunidade.
            </p>
          </div>
        </div>
        {isAdmin && (
          <Button asChild>
            <Link href="/avisos/novo">
              <Plus className="h-4 w-4 mr-2" />
              Novo aviso
            </Link>
          </Button>
        )}
      </div>

      {avisos.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              Nenhum aviso publicado ainda.
            </p>
            {isAdmin && (
              <Button asChild>
                <Link href="/avisos/novo">Publicar primeiro aviso</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {avisos.map((aviso) => (
            <Card key={aviso.id} className="flex flex-col">
              <CardHeader className="flex-row items-start justify-between space-y-0 pb-3">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-lg line-clamp-2">{aviso.titulo}</CardTitle>
                  <CardDescription className="mt-1">
                    {new Date(aviso.publicado_em).toLocaleString("pt-BR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </CardDescription>
                </div>
                {isAdmin && (
                  <div className="ml-2 flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      asChild
                    >
                      <Link href={`/avisos/${aviso.id}/editar`}>Editar</Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => remover(aviso)}
                    >
                      Remover
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {aviso.corpo || "Sem conteúdo"}
                </p>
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
