"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, Shield, Edit, LogOut, ArrowLeft } from "lucide-react";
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

type Role = "padrao" | "adm";

const supabase = getSupabaseClient();

export default function PerfilPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [nome, setNome] = useState("");
  const [role, setRole] = useState<Role | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace("/autenticacao");
        return;
      }
      const u = data.session.user;
      setUserId(u.id);
      setEmail(u.email ?? "");

      const { data: perfil } = await supabase
        .from("usuarios")
        .select("nome, role")
        .eq("id", u.id)
        .single();

      setNome(perfil?.nome ?? "");
      setRole(perfil?.role as Role);
      setLoading(false);
    }
    load();
  }, [router]);

  async function salvar() {
    if (!userId) return;
    setSaving(true);
    setMessage(null);
    const { error } = await supabase
      .from("usuarios")
      .update({ nome })
      .eq("id", userId);
    if (error) {
      setMessage(translateSupabaseError(error));
      setSaving(false);
      return;
    }
    setMessage("Nome atualizado com sucesso!");
    setSaving(false);
  }

  async function sair() {
    if (!confirm("Tem certeza que deseja sair?")) return;
    await supabase.auth.signOut();
    router.replace("/autenticacao");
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
      <div className="flex items-center gap-3">
        <User className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-semibold">Meu perfil</h1>
          <p className="text-muted-foreground">
            Gerencie suas informações pessoais e configurações da conta.
          </p>
        </div>
      </div>

      {/* Informações do perfil */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Informações do perfil
          </CardTitle>
          <CardDescription>Dados da sua conta</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              E-mail
            </Label>
            <Input value={email} disabled className="bg-muted" />
            <p className="text-xs text-muted-foreground">
              O e-mail não pode ser alterado.
            </p>
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Perfil
            </Label>
            <div className="flex items-center gap-2">
              <Input value={role ?? "desconhecido"} disabled className="bg-muted" />
              <span className="rounded-full bg-secondary/10 px-3 py-1 text-xs font-semibold uppercase text-secondary-foreground">
                {role ?? "desconhecido"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              O perfil define suas permissões no sistema.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Editar nome */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Edit className="h-5 w-5" />
            Editar nome
          </CardTitle>
          <CardDescription>Atualize seu nome de exibição</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome</Label>
            <Input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome"
            />
          </div>
          {message && (
            <div
              className={`rounded-md px-3 py-2 text-sm ${
                message.includes("sucesso")
                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                  : "bg-destructive/10 text-destructive"
              }`}
            >
              {message}
            </div>
          )}
          <Button onClick={salvar} disabled={saving}>
            {saving ? "Salvando..." : "Salvar alterações"}
          </Button>
        </CardContent>
      </Card>

      {/* Ações da conta */}
      <Card className="border-destructive/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LogOut className="h-5 w-5" />
            Conta
          </CardTitle>
          <CardDescription>Ações relacionadas à sua conta</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md border border-destructive/20 bg-destructive/5 p-4">
            <h3 className="font-medium mb-2">Sair da conta</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Você será desconectado e precisará fazer login novamente para acessar o sistema.
            </p>
            <Button variant="destructive" onClick={sair}>
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </CardContent>
      </Card>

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

