"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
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

export default function EditarUsuarioPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const userId = params?.id;

  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    nome: "",
    email: "",
    role: "padrao" as Role,
  });

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace("/autenticacao");
        return;
      }
      setSessionUserId(data.session.user.id);

      const { data: perfilAtual } = await supabase
        .from("usuarios")
        .select("role")
        .eq("id", data.session.user.id)
        .single();
      if (perfilAtual?.role === "adm") setIsAdmin(true);

      if (userId) {
        const { data: usuario, error } = await supabase
          .from("usuarios")
          .select("*")
          .eq("id", userId)
          .single();

        if (error || !usuario) {
          setMessage("Usuário não encontrado ou sem permissão.");
        } else {
          setForm({
            nome: usuario.nome ?? "",
            email: usuario.email,
            role: usuario.role as Role,
          });
        }
      }
      setLoading(false);
    }

    load();
  }, [router, userId]);

  const canEdit = isAdmin || sessionUserId === userId;

  async function salvar() {
    if (!userId) return;
    setMessage(null);

    if (!canEdit) {
      setMessage("Você não tem permissão para editar este usuário.");
      return;
    }

    const { error } = await supabase
      .from("usuarios")
      .update({
        nome: form.nome,
        email: form.email,
        role: form.role,
      })
      .eq("id", userId);

    if (error) {
      setMessage(translateSupabaseError(error));
      return;
    }

    setMessage("Alterações salvas.");
    router.push("/usuarios");
  }

  if (loading) {
    return (
      <div className="container py-10">
        <p>Carregando...</p>
      </div>
    );
  }

  if (!canEdit) {
    return (
      <div className="container max-w-xl py-10">
        <Card className="border-destructive/50 bg-destructive/10">
          <CardHeader>
            <CardTitle>Acesso restrito</CardTitle>
            <CardDescription>
              Você precisa ser administrador ou o dono do perfil para editar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="secondary" asChild>
              <Link href="/usuarios">Voltar para lista</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-xl space-y-6 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Editar usuário</CardTitle>
          <CardDescription>ID: {userId}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome</Label>
            <Input
              id="nome"
              value={form.nome}
              onChange={(e) => setForm((p) => ({ ...p, nome: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Perfil</Label>
            <select
              id="role"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={form.role}
              onChange={(e) =>
                setForm((p) => ({ ...p, role: e.target.value as Role }))
              }
              disabled={!isAdmin}
            >
              <option value="padrao">Padrão</option>
              <option value="adm">Adm</option>
            </select>
          </div>
          {message && (
            <p className={`rounded-md px-3 py-2 text-sm ${
              message.includes("salvas") || message.includes("sucesso")
                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                : "bg-destructive/10 text-destructive"
            }`}>
              {message}
            </p>
          )}
          <div className="flex gap-3">
            <Button onClick={salvar}>Salvar</Button>
            <Button variant="ghost" asChild>
              <Link href="/usuarios">Cancelar</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

