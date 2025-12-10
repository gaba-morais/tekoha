import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Traduz mensagens de erro do Supabase para português brasileiro
 */
export function translateSupabaseError(
  error: Error | { message?: string } | string | null | undefined
): string {
  if (!error) {
    return "Ocorreu um erro desconhecido.";
  }

  const errorMessage =
    typeof error === "string"
      ? error
      : error instanceof Error
        ? error.message
        : error.message || "Erro desconhecido";

  // Mapeamento de mensagens de erro comuns do Supabase
  const errorTranslations: Record<string, string> = {
    // Erros de autenticação
    "User already registered": "Usuário já cadastrado.",
    "Email already registered": "E-mail já cadastrado.",
    "Invalid login credentials": "Credenciais inválidas. Verifique seu e-mail e senha.",
    "Email not confirmed": "E-mail não confirmado. Verifique sua caixa de entrada.",
    "Invalid email": "E-mail inválido.",
    "Password should be at least 6 characters": "A senha deve ter pelo menos 6 caracteres.",
    "Unable to validate email address: invalid format": "Formato de e-mail inválido.",
    "User not found": "Usuário não encontrado.",
    "Forbidden": "Acesso negado. Você não tem permissão para realizar esta ação.",
    "JWT expired": "Sessão expirada. Por favor, faça login novamente.",
    "JWT invalid": "Sessão inválida. Por favor, faça login novamente.",
    
    // Erros de banco de dados
    "duplicate key value violates unique constraint": "Este registro já existe.",
    "violates foreign key constraint": "Não é possível realizar esta ação devido a dependências.",
    "violates check constraint": "Os dados fornecidos não atendem aos requisitos.",
    "null value in column": "Campo obrigatório não preenchido.",
    "column does not exist": "Campo inválido.",
    "relation does not exist": "Tabela não encontrada.",
    
    // Erros genéricos
    "Network request failed": "Falha na conexão. Verifique sua internet.",
    "Failed to fetch": "Falha ao buscar dados. Tente novamente.",
  };

  // Verifica se há tradução exata
  if (errorTranslations[errorMessage]) {
    return errorTranslations[errorMessage];
  }

  // Verifica traduções parciais (case-insensitive)
  const lowerMessage = errorMessage.toLowerCase();
  for (const [key, translation] of Object.entries(errorTranslations)) {
    if (lowerMessage.includes(key.toLowerCase())) {
      return translation;
    }
  }

  // Se não encontrar tradução, retorna a mensagem original
  return errorMessage;
}

