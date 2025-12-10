"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Package, FileText, Bell, Settings, HelpCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSupabaseClient } from "@/lib/supabaseClient";

type Role = "padrao" | "adm";

type Demanda = {
  id: string;
  titulo: string;
  status: string;
};

type RecursoResumo = {
  quantidade_total: number;
  quantidade_usada: number;
};

type Aviso = {
  id: string;
  titulo: string;
  corpo: string | null;
  publicado_em: string;
};

const supabase = getSupabaseClient();

export default function InicioPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("padrao");
  const [minhasDemandas, setMinhasDemandas] = useState<Demanda[]>([]);
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [recursosResumo, setRecursosResumo] = useState<RecursoResumo | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  const percentualDisponivel = useMemo(() => {
    if (!recursosResumo) return 0;
    const { quantidade_total, quantidade_usada } = recursosResumo;
    if (quantidade_total <= 0) return 0;
    const livre = Math.max(0, quantidade_total - quantidade_usada);
    return Math.round((livre / quantidade_total) * 100);
  }, [recursosResumo]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace("/autenticacao");
        return;
      }
      const userId = data.session.user.id;

      // Perfil
      const { data: perfil } = await supabase
        .from("usuarios")
        .select("role")
        .eq("id", userId)
        .single();
      if (perfil?.role) setRole(perfil.role as Role);

      // Demandas do usuário
      const { data: demandas } = await supabase
        .from("demandas")
        .select("id,titulo,status")
        .eq("autor_id", userId)
        .order("criado_em", { ascending: false })
        .limit(5);
      setMinhasDemandas(demandas ?? []);

      // Avisos (todos veem)
      const { data: avisosList } = await supabase
        .from("avisos")
        .select("id,titulo,corpo,publicado_em")
        .order("publicado_em", { ascending: false })
        .limit(5);
      setAvisos(avisosList ?? []);

      // Resumo de recursos
      const { data: recursosAgg } = await supabase
        .from("recursos")
        .select("quantidade_total, quantidade_usada");
      if (recursosAgg && recursosAgg.length > 0) {
        const totals = recursosAgg.reduce(
          (acc, rec) => {
            acc.quantidade_total += Number(rec.quantidade_total);
            acc.quantidade_usada += Number(rec.quantidade_usada);
            return acc;
          },
          { quantidade_total: 0, quantidade_usada: 0 },
        );
        setRecursosResumo(totals);
      } else {
        setRecursosResumo({ quantidade_total: 0, quantidade_usada: 0 });
      }

      setLoading(false);
    }
    load();
  }, [router]);

  if (loading) {
    return (
      <div className="container py-10">
        <p>Carregando...</p>
      </div>
    );
  }

  const adminAtalhos = [
    { href: "/demandas", label: "Gerenciar demandas" },
    { href: "/recursos", label: "Gerenciar recursos" },
    { href: "/avisos", label: "Gerenciar avisos" },
    { href: "/usuarios", label: "Usuários" },
  ];

  return (
    <div className="container space-y-8 py-10">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold uppercase text-secondary">Início</p>
        <h1 className="text-3xl font-semibold text-foreground">
          Bem-vindo ao Tekoha
        </h1>
        <p className="text-muted-foreground">
          Visão rápida de avisos, demandas e recursos da comunidade.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Recursos disponíveis
            </CardTitle>
            <CardDescription>% livre sobre total</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-semibold">{percentualDisponivel}%</div>
            <p className="text-sm text-muted-foreground">
              {recursosResumo
                ? `${Math.max(
                    0,
                    recursosResumo.quantidade_total - recursosResumo.quantidade_usada,
                  )} de ${recursosResumo.quantidade_total} unidades livres`
                : "Sem dados"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Suas demandas
            </CardTitle>
            <CardDescription>Últimas criadas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {minhasDemandas.length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhuma demanda.</p>
            )}
            {minhasDemandas.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
              >
                <span className="font-medium text-foreground">{d.titulo}</span>
                <span className="text-xs uppercase text-muted-foreground">
                  {d.status}
                </span>
              </div>
            ))}
            <Button variant="outline" asChild className="w-full">
              <Link href="/demandas">
                Ver demandas
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Avisos recentes
            </CardTitle>
            <CardDescription>Comunicação interna</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {avisos.length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhum aviso.</p>
            )}
            {avisos.map((aviso) => (
              <div key={aviso.id} className="rounded-md border border-border p-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{aviso.titulo}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(aviso.publicado_em).toLocaleDateString("pt-BR")}
                  </span>
                </div>
                {aviso.corpo && (
                  <p className="text-sm text-muted-foreground">{aviso.corpo}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {role === "adm" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Atalhos de administração
              </CardTitle>
              <CardDescription>Gestão completa</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {adminAtalhos.map((item) => (
                <Button key={item.href} asChild className="w-full">
                  <Link href={item.href}>
                    {item.label}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              ))}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5" />
              Ajuda
            </CardTitle>
            <CardDescription>Entenda o propósito do Tekoha</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              Tekoha organiza demandas e recursos das comunidades indígenas,
              facilita avisos internos e dá visibilidade rápida no início.
            </p>
            <ul className="list-disc space-y-1 pl-4">
              <li>Demandas: acompanhe o que precisa ser feito.</li>
              <li>Recursos: admin controla o que existe e o que falta.</li>
              <li>Avisos: comunicados simples para todos.</li>
              <li>Perfil: ajuste seu nome e faça logout.</li>
            </ul>
            <Button variant="outline" asChild>
              <Link href="/perfil">
                Ir para perfil
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

