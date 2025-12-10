"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  FileText, 
  Package, 
  Bell, 
  Users, 
  Heart, 
  Target, 
  Shield,
  ArrowRight,
  CheckCircle2
} from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="container py-20 md:py-32">
        <div className="mx-auto max-w-3xl text-center space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            🌿 Tekoha
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground">
            <strong>Tekoha</strong> é uma palavra guarani que significa{" "}
            <span className="text-foreground font-medium">
              "lugar onde vivemos" ou "território"
            </span>
          </p>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Uma plataforma criada para apoiar comunidades indígenas na organização coletiva, 
            gestão de recursos e comunicação interna.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button asChild size="lg" className="text-lg px-8">
              <Link href="/autenticacao">
                Começar agora
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8">
              <Link href="/autenticacao">
                Entrar na comunidade
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Motivação Section */}
      <section className="container py-16 bg-muted/30">
        <div className="mx-auto max-w-4xl space-y-8">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Heart className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">Nossa Motivação</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Reconhecemos a importância de respeitar os saberes e necessidades culturais 
              das comunidades indígenas. O Tekoha foi desenvolvido para oferecer uma ferramenta 
              simples e acessível que fortalece a autonomia e a organização coletiva.
            </p>
          </div>
        </div>
      </section>

      {/* Para que serve Section */}
      <section className="container py-16">
        <div className="mx-auto max-w-4xl space-y-8">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Target className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">Para que serve?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              O Tekoha facilita o planejamento coletivo, comunicação interna e 
              acompanhamento de infraestrutura em comunidades indígenas. É uma plataforma 
              que valoriza a simplicidade e o respeito aos processos coletivos.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Organização Coletiva</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Facilita o planejamento e acompanhamento de atividades e demandas da comunidade.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Autonomia</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Ferramenta que respeita os processos e decisões coletivas das comunidades.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <CheckCircle2 className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Simplicidade</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Interface intuitiva e acessível, desenvolvida pensando na facilidade de uso.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Funcionalidades Section */}
      <section className="container py-16 bg-muted/30">
        <div className="mx-auto max-w-5xl space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">Funcionalidades</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              O Tekoha oferece ferramentas essenciais para a gestão comunitária
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <CardTitle>Gestão de Demandas</CardTitle>
                    <CardDescription className="mt-2">
                      Cadastre e acompanhe as demandas comunitárias. Organize por status 
                      e prioridade, facilitando o acompanhamento coletivo do que precisa ser feito.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Package className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <CardTitle>Controle de Recursos</CardTitle>
                    <CardDescription className="mt-2">
                      Gerencie os recursos disponíveis na comunidade. Acompanhe o que existe, 
                      o que está sendo usado e o que falta, facilitando o planejamento.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bell className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <CardTitle>Quadro de Avisos</CardTitle>
                    <CardDescription className="mt-2">
                      Comunicação interna simples e eficiente. Publique avisos importantes 
                      para toda a comunidade em um só lugar.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <CardTitle>Gerenciamento de Usuários</CardTitle>
                    <CardDescription className="mt-2">
                      Área administrativa para gestão de membros da comunidade. 
                      Organize quem faz parte e gerencie permissões de forma simples.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Final Section */}
      <section className="container py-20">
        <div className="mx-auto max-w-3xl text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold">
            Pronto para começar?
          </h2>
          <p className="text-lg text-muted-foreground">
            Junte-se à sua comunidade e comece a organizar demandas, recursos e comunicação 
            de forma simples e coletiva.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button asChild size="lg" className="text-lg px-8">
              <Link href="/autenticacao">
                Criar conta
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8">
              <Link href="/autenticacao">
                Já tenho conta
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
