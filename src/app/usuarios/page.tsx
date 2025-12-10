"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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

type Usuario = {
  id: string;
  email: string;
  nome: string | null;
  role: Role;
  criado_em?: string;
  atualizado_em?: string;
};

const supabase = getSupabaseClient();

export default function UsuariosPage() {
  const router = useRouter();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [sessionRole, setSessionRole] = useState<Role>("padrao");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Usuario | null>(null);
  const [formState, setFormState] = useState({
    nome: "",
    email: "",
    role: "padrao" as Role,
  });
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error" | null>(null);

  const isAdmin = useMemo(() => sessionRole === "adm", [sessionRole]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace("/autenticacao");
        return;
      }
      const userId = data.session.user.id;
      setSessionUserId(userId);

      const { data: perfil } = await supabase
        .from("usuarios")
        .select("*")
        .eq("id", userId)
        .single();

      if (perfil) {
        setSessionRole(perfil.role as Role);
      }

      const { data: list } = await supabase
        .from("usuarios")
        .select("*")
        .order("criado_em", { ascending: false });

      setUsuarios(list ?? []);
      setLoading(false);
    }

    load();
  }, [router]);

  function startEdit(usuario: Usuario) {
    setEditing(usuario);
    setFormState({
      nome: usuario.nome ?? "",
      email: usuario.email,
      role: usuario.role,
    });
    setMessage(null);
    setMessageType(null);
  }

  function canEdit(usuario: Usuario) {
    return isAdmin || usuario.id === sessionUserId;
  }

  async function salvarEdicao() {
    if (!editing) return;
    setMessage(null);
    setMessageType(null);
    const { error } = await supabase
      .from("usuarios")
      .update({
        nome: formState.nome,
        email: formState.email,
        role: formState.role,
      })
      .eq("id", editing.id);

    if (error) {
      setMessage(translateSupabaseError(error));
      setMessageType("error");
      return;
    }

    setUsuarios((prev) =>
      prev.map((u) =>
        u.id === editing.id
          ? { ...u, ...formState }
          : u,
      ),
    );
    setEditing(null);
    setMessage("Alterações salvas com sucesso!");
    setMessageType("success");
  }

  async function remover(usuario: Usuario) {
    if (!confirm(`Remover o usuário "${usuario.nome || usuario.email}"? Esta ação não pode ser desfeita.`)) {
      return;
    }
    
    setMessage(null);
    setMessageType(null);
    
    // Chamar API route que deleta tanto da tabela usuarios quanto do auth.users
    const response = await fetch(`/api/usuarios/${usuario.id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(data.error || "Erro ao remover usuário");
      setMessageType("error");
      return;
    }

    setUsuarios((prev) => prev.filter((u) => u.id !== usuario.id));
    setMessage("Usuário removido com sucesso.");
    setMessageType("success");
  }

  if (loading) {
    return (
      <div className="container py-10">
        <p>Carregando usuários...</p>
      </div>
    );
  }

  return (
    <div className="container space-y-6 py-10">
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader>
          <CardTitle>Usuários da Comunidade</CardTitle>
          <CardDescription>
            Gerencie os membros da comunidade. Novos usuários podem se registrar pela página de Autenticação.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/usuarios/novo">Novo usuário</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/inicio">Voltar ao início</Link>
        </Button>
      </div>

      {message && (
        <div
          className={`rounded-md px-3 py-2 text-sm ${
            messageType === "success"
              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          {message}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {usuarios.map((usuario) => (
          <Card key={usuario.id}>
            <CardHeader className="flex-row items-start justify-between space-y-0">
              <div>
                <CardTitle className="text-lg">
                  {usuario.nome || "Sem nome"}
                </CardTitle>
                <CardDescription>{usuario.email}</CardDescription>
              </div>
              <span className="rounded-full bg-secondary/10 px-3 py-1 text-xs font-semibold uppercase text-secondary-foreground">
                {usuario.role}
              </span>
            </CardHeader>
            <CardContent className="space-y-3">
              {canEdit(usuario) && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => startEdit(usuario)}
                    variant="outline"
                  >
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => remover(usuario)}
                    disabled={!isAdmin}
                  >
                    Remover
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {editing && (
        <Card className="border-secondary/50 bg-secondary/5">
          <CardHeader>
            <CardTitle>Editar usuário</CardTitle>
            <CardDescription>{editing.email}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome</Label>
                <Input
                  id="nome"
                  value={formState.nome}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, nome: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  value={formState.email}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, email: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Perfil</Label>
                <select
                  id="role"
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  value={formState.role}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, role: e.target.value as Role }))
                  }
                  disabled={!isAdmin}
                >
                  <option value="padrao">Padrão</option>
                  <option value="adm">Adm</option>
                </select>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={salvarEdicao}>Salvar alterações</Button>
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

