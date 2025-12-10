import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function NovoUsuarioPage() {
  return (
    <div className="container max-w-2xl space-y-6 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Novo usuário</CardTitle>
          <CardDescription>
            Para manter a segurança, o cadastro de usuários acontece pela página
            de Autenticação. Ao registrar um e-mail, o perfil é criado
            automaticamente na tabela `usuarios`.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Button asChild>
            <Link href="/autenticacao">Ir para Autenticação</Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/usuarios">Voltar para lista</Link>
          </Button>
        </CardContent>
      </Card>
      <Card className="border-secondary/40 bg-secondary/5">
        <CardHeader>
          <CardTitle>Dica</CardTitle>
          <CardDescription>
            Se você for administrador, altere a role para <strong>adm</strong> na
            lista de usuários após o cadastro.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

