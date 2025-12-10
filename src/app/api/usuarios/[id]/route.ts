import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!supabaseUrl || !supabaseServiceRoleKey) {
      return NextResponse.json(
        { error: "Configuração do Supabase não encontrada" },
        { status: 500 }
      );
    }

    const { id } = await params;
    const userId = id;

    if (!userId) {
      return NextResponse.json(
        { error: "ID do usuário não fornecido" },
        { status: 400 }
      );
    }

    // Criar cliente admin com service role key
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Deletar da tabela usuarios primeiro (isso pode ter triggers que dependem do auth.users)
    const { error: deleteUsuarioError } = await supabaseAdmin
      .from("usuarios")
      .delete()
      .eq("id", userId);

    if (deleteUsuarioError) {
      console.error("Erro ao deletar da tabela usuarios:", deleteUsuarioError);
      return NextResponse.json(
        { error: "Erro ao deletar usuário da tabela usuarios" },
        { status: 500 }
      );
    }

    // Deletar do auth.users usando Admin API
    const { error: deleteAuthError } = await supabaseAdmin.auth.admin.deleteUser(
      userId
    );

    if (deleteAuthError) {
      console.error("Erro ao deletar do auth.users:", deleteAuthError);
      // Mesmo que falhe deletar do auth.users, já deletamos da tabela usuarios
      // Então retornamos sucesso parcial ou erro dependendo da necessidade
      return NextResponse.json(
        { 
          error: "Usuário removido da tabela, mas houve erro ao remover da autenticação",
          details: deleteAuthError.message 
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro ao deletar usuário:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

