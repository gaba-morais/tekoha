"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HelpCircle, ArrowRight, FileText, Package, Bell, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSupabaseClient } from "@/lib/supabaseClient";

const supabase = getSupabaseClient();

export default function AjudaPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace("/autenticacao");
        return;
      }
      setLoading(false);
    }
    checkAuth();
  }, [router]);

  if (loading) {
    return (
      <div className="container py-10">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl space-y-8 py-10">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold uppercase text-secondary">Ajuda</p>
        <h1 className="text-3xl font-semibold text-foreground">
          Entenda o Tekoha
        </h1>
        <p className="text-muted-foreground">
          Guia rápido sobre como usar a plataforma e entender seu propósito.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5" />
            Sobre o Tekoha
          </CardTitle>
          <CardDescription>O propósito da plataforma</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            <strong className="text-foreground">Tekoha</strong> é uma palavra guarani que significa{" "}
            <span className="text-foreground font-medium">
              "lugar onde vivemos" ou "território"
            </span>
            . Esta plataforma foi criada para apoiar comunidades indígenas na organização coletiva,
            gestão de recursos e comunicação interna.
          </p>
          <p>
            Tekoha organiza demandas e recursos das comunidades indígenas,
            facilita avisos internos e dá visibilidade rápida no início.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Demandas
            </CardTitle>
            <CardDescription>O que precisa ser feito</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              As <strong className="text-foreground">demandas</strong> são solicitações ou necessidades
              da comunidade que precisam ser atendidas.
            </p>
            <ul className="list-disc space-y-1 pl-4">
              <li>Crie demandas para registrar o que precisa ser feito</li>
              <li>Acompanhe o status: aberta, em andamento ou concluída</li>
              <li>Edite suas próprias demandas quando necessário</li>
              <li>Visualize todas as suas demandas na página dedicada</li>
            </ul>
            <Button variant="outline" asChild className="w-full mt-4">
              <Link href="/demandas">
                Ver demandas
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Recursos
            </CardTitle>
            <CardDescription>O que existe e o que falta</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              Os <strong className="text-foreground">recursos</strong> são itens materiais ou serviços
              disponíveis para a comunidade.
            </p>
            <ul className="list-disc space-y-1 pl-4">
              <li>Visualize todos os recursos disponíveis</li>
              <li>Acompanhe quantidades: total e usado</li>
              <li>Veja o percentual disponível de cada recurso</li>
              <li>Apenas administradores podem gerenciar recursos</li>
            </ul>
            <Button variant="outline" asChild className="w-full mt-4">
              <Link href="/recursos">
                Ver recursos
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Avisos
            </CardTitle>
            <CardDescription>Comunicação interna</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              Os <strong className="text-foreground">avisos</strong> são comunicados importantes
              para toda a comunidade.
            </p>
            <ul className="list-disc space-y-1 pl-4">
              <li>Leia os avisos mais recentes na página de início</li>
              <li>Visualize todos os avisos na página dedicada</li>
              <li>Apenas administradores podem criar e editar avisos</li>
              <li>Mantenha-se informado sobre eventos e notícias</li>
            </ul>
            <Button variant="outline" asChild className="w-full mt-4">
              <Link href="/avisos">
                Ver avisos
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Perfil
            </CardTitle>
            <CardDescription>Suas informações</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              No seu <strong className="text-foreground">perfil</strong>, você pode gerenciar
              suas informações pessoais.
            </p>
            <ul className="list-disc space-y-1 pl-4">
              <li>Atualize seu nome quando necessário</li>
              <li>Visualize seu email cadastrado</li>
              <li>Veja sua função na comunidade (padrão ou administrador)</li>
              <li>Faça logout quando necessário</li>
            </ul>
            <Button variant="outline" asChild className="w-full mt-4">
              <Link href="/perfil">
                Ir para perfil
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dúvidas frequentes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <div>
            <h3 className="font-semibold text-foreground mb-2">
              Como criar uma demanda?
            </h3>
            <p>
              Acesse a página de demandas e clique em "Nova demanda". Preencha o título
              e a descrição, depois salve. Sua demanda será criada com status "aberta".
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">
              Quem pode gerenciar recursos e avisos?
            </h3>
            <p>
              Apenas usuários com função de <strong className="text-foreground">administrador</strong> podem
              criar, editar e remover recursos e avisos. Usuários padrão podem apenas visualizar.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">
              Como altero minha senha?
            </h3>
            <p>
              Atualmente, a alteração de senha deve ser feita através do sistema de autenticação.
              Entre em contato com um administrador se precisar de ajuda.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center">
        <Button variant="outline" asChild>
          <Link href="/inicio">
            <ArrowRight className="h-4 w-4 mr-2 rotate-180" />
            Voltar ao início
          </Link>
        </Button>
      </div>
    </div>
  );
}

