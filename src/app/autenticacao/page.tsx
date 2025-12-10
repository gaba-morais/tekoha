"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { translateSupabaseError } from "@/lib/utils";

type Mode = "login" | "registrar";

const supabase = getSupabaseClient();

export default function AutenticacaoPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [nome, setNome] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        router.replace("/inicio");
      }
    });
  }, [router]);

  async function ensurePerfil(userId: string, userEmail: string) {
    // Verifica se o usuário já existe
    const { data: existingUser } = await supabase
      .from("usuarios")
      .select("role")
      .eq("id", userId)
      .single();

    if (existingUser) {
      // Se já existe, atualiza apenas nome e email, preservando a role
      await supabase
        .from("usuarios")
        .update({
          email: userEmail,
          nome: nome || userEmail,
        })
        .eq("id", userId);
    } else {
      // Se não existe, cria com role padrão
      await supabase.from("usuarios").insert({
        id: userId,
        email: userEmail,
        nome: nome || userEmail,
        role: "padrao",
      });
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: senha,
        });
        if (error) throw error;
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          await ensurePerfil(user.id, user.email ?? email);
        }
        router.replace("/inicio");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
        });
        if (error) throw error;
        if (data.user) {
          await ensurePerfil(data.user.id, data.user.email ?? email);
        }
        setMessage("Cadastro criado. Você já está autenticado.");
        router.replace("/inicio");
      }
    } catch (err) {
      const message = translateSupabaseError(
        err instanceof Error ? err : "Não foi possível autenticar."
      );
      setMessage(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container flex max-w-md flex-col gap-6 py-10">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            {mode === "login" ? "Bem-vindo ao Tekoha" : "Criar conta"}
          </CardTitle>
          <CardDescription className="mt-2">
            {mode === "login" 
              ? "Entre para acessar sua comunidade" 
              : "Registre-se para participar da comunidade"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="pessoa@comunidade.org"
              />
            </div>
            {mode === "registrar" && (
              <div className="space-y-2">
                <Label htmlFor="nome">Nome</Label>
                <Input
                  id="nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Nome opcional"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="senha">Senha</Label>
              <Input
                id="senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                minLength={6}
                required
              />
            </div>

            {message && (
              <div
                className={`rounded-md px-3 py-2 text-sm ${
                  message.includes("sucesso") || message.includes("autenticado")
                    ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                    : "bg-destructive/10 text-destructive"
                }`}
              >
                {message}
              </div>
            )}

            <div className="space-y-3">
              <Button type="submit" disabled={loading} className="w-full">
                {loading
                  ? "Processando..."
                  : mode === "login"
                    ? "Entrar"
                    : "Criar conta"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setMode(mode === "login" ? "registrar" : "login");
                  setMessage(null);
                }}
                className="w-full"
              >
                {mode === "login"
                  ? "Não tenho conta - Criar uma"
                  : "Já tenho conta - Entrar"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

