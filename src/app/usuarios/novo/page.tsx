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
            Para criar um novo usuário, utilize a página de Autenticação para registro.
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
    </div>
  );
}

