"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabaseClient } from "@/lib/supabaseClient";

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
        router.replace("/usuarios");
      }
    });
  }, [router]);

  async function ensurePerfil(userId: string, userEmail: string) {
    await supabase.from("usuarios").upsert(
      {
        id: userId,
        email: userEmail,
        nome: nome || userEmail,
        role: "padrao",
      },
      { onConflict: "id" },
    );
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
        router.replace("/usuarios");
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
        router.replace("/usuarios");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Não foi possível autenticar.";
      setMessage(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container flex max-w-xl flex-col gap-6 py-10">
      <Card>
        <CardHeader>
          <CardTitle>
            {mode === "login" ? "Entrar" : "Registrar"} no Tekoha
          </CardTitle>
          <CardDescription>
            Autenticação simples por e-mail e senha via Supabase.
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
              <p className="rounded-md bg-secondary/10 px-3 py-2 text-sm text-secondary-foreground">
                {message}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={loading}>
                {loading
                  ? "Processando..."
                  : mode === "login"
                    ? "Entrar"
                    : "Registrar"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setMode(mode === "login" ? "registrar" : "login")}
              >
                {mode === "login"
                  ? "Quero me registrar"
                  : "Já tenho conta"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      <Card className="border-secondary/40 bg-secondary/5">
        <CardHeader>
          <CardTitle>Perfis</CardTitle>
          <CardDescription>
            Novos usuários começam como <strong>padrao</strong>. Um admin pode
            promover para <strong>adm</strong> na página de usuários.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

