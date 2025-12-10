/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Menu, X, Home, FileText, Bell, User, Package, Users } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { ThemeToggle } from "@/components/theme-toggle";

type Role = "padrao" | "adm" | null;

const supabase = getSupabaseClient();

export function Navbar() {
  const [role, setRole] = useState<Role>(null);
  const [isAuthed, setIsAuthed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      if (!session) {
        setIsAuthed(false);
        setRole(null);
        return;
      }
      setIsAuthed(true);
      const { data: perfil } = await supabase
        .from("usuarios")
        .select("role")
        .eq("id", session.user.id)
        .single();
      setRole((perfil?.role as Role) ?? null);
    }

    checkAuth();

    // Listener para mudanças de autenticação
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setIsAuthed(false);
        setRole(null);
      } else {
        checkAuth();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const links = useMemo(() => {
    if (!isAuthed) {
      return { shared: [], admin: [] };
    }

    const shared = [
      { href: "/inicio", label: "Início", icon: Home },
      { href: "/demandas", label: "Demandas", icon: FileText },
      { href: "/avisos", label: "Avisos", icon: Bell },
      { href: "/perfil", label: "Perfil", icon: User },
    ];

    const adminOnly = [
      { href: "/recursos", label: "Recursos", icon: Package },
      { href: "/usuarios", label: "Usuários", icon: Users },
    ];

    return {
      shared,
      admin: role === "adm" ? adminOnly : [],
    };
  }, [isAuthed, role]);

  return (
    <header className="border-b bg-card sticky top-0 z-50">
      <div className="container flex h-14 items-center justify-between">
        <Link href={isAuthed ? "/inicio" : "/"} className="text-lg font-semibold text-primary">
          Tekoha
        </Link>
        
        <div className="flex items-center gap-2">
          {/* Desktop Navigation */}
          {isAuthed ? (
            <nav className="hidden md:flex items-center gap-4 text-sm font-medium">
              {links.shared.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-2 text-foreground/80 transition-colors hover:text-foreground"
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
              {links.admin.length > 0 && (
                <>
                  <div className="h-6 w-px bg-border" />
                  <span className="text-xs text-muted-foreground font-normal">Admin</span>
                  {links.admin.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="flex items-center gap-2 text-foreground/80 transition-colors hover:text-foreground"
                      >
                        <Icon className="h-4 w-4" />
                        {link.label}
                      </Link>
                    );
                  })}
                </>
              )}
            </nav>
          ) : (
            <nav className="hidden md:flex items-center gap-4 text-sm font-medium">
              <Link
                href="/autenticacao"
                className="flex items-center gap-2 text-foreground/80 transition-colors hover:text-foreground"
              >
                <User className="h-4 w-4" />
                Entrar
              </Link>
            </nav>
          )}

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Mobile Menu Button */}
          {isAuthed && (
            <button
              className="md:hidden p-2 text-foreground/80 hover:text-foreground"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && isAuthed && (
        <nav className="md:hidden border-t bg-card">
          <div className="container py-4 space-y-2">
            {links.shared.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
            {links.admin.length > 0 && (
              <>
                <div className="my-3 border-t border-border" />
                <div className="px-2 py-1">
                  <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                    Administração
                  </span>
                </div>
                {links.admin.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="flex items-center gap-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  );
                })}
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

