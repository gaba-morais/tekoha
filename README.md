# 🌿 Tekoha

**Tekoha** é uma palavra guarani que significa "lugar onde vivemos" ou "território". Este aplicativo foi criado para apoiar comunidades indígenas na organização coletiva, gestão de recursos e comunicação interna.

## 📖 Sobre o Projeto

Aplicativo web desenvolvido com Next.js para facilitar o planejamento coletivo, comunicação interna e acompanhamento de infraestrutura em comunidades indígenas. O Tekoha oferece uma plataforma simples e respeitosa aos saberes e necessidades culturais das comunidades.

## ✨ Funcionalidades

- 📋 **Gestão de Demandas** - Cadastro e acompanhamento de demandas comunitárias
- 📦 **Controle de Recursos** - Cadastro e gestão de recursos disponíveis
- 📢 **Quadro de Avisos** - Comunicação interna e avisos importantes
- 👥 **Gerenciamento de Usuários** - Área administrativa para gestão de membros
- 🎨 **Interface Responsiva** - Design mobile-first para fácil acesso

## 🛠️ Tecnologias

- **Next.js 16** - Framework React com App Router
- **Supabase** - Backend (banco de dados PostgreSQL, autenticação)
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização
- **shadcn/ui** - Componentes de interface
- **Lucide React** - Ícones

## 🚀 Como Usar

### Pré-requisitos

- Node.js 18+ instalado
- Conta no Supabase (para banco de dados)

### Instalação

1. Clone o repositório:
```bash
git clone https://github.com/SEU_USUARIO/tekoha.git
cd tekoha
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
Crie um arquivo `.env.local` na raiz do projeto:
```env
NEXT_PUBLIC_SUPABASE_URL=sua_url_do_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima
SUPABASE_SERVICE_ROLE_KEY=sua_chave_service_role
```

**Importante:** A `SUPABASE_SERVICE_ROLE_KEY` é necessária para funcionalidades administrativas como remoção de usuários. Você pode encontrá-la no dashboard do Supabase em Settings > API > service_role key (mantenha esta chave segura e nunca a exponha no cliente).

4. Execute as migrations no Supabase:
- Acesse o SQL Editor no dashboard do Supabase
- Execute os arquivos em `supabase/migrations/` na ordem

5. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

## 📦 Build para Produção

```bash
npm run build
npm start
```

## 🌐 Deploy

O aplicativo pode ser facilmente deployado na [Vercel](https://vercel.com):

1. Conecte seu repositório GitHub à Vercel
2. Configure as variáveis de ambiente:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (necessária para remoção de usuários)
3. Configure as URLs de redirecionamento no Supabase
4. Deploy automático a cada push!

## 📝 Licença

Este projeto é privado.

## 🙏 Agradecimentos

Desenvolvido com respeito aos saberes e necessidades culturais das comunidades indígenas.

---

Feito com 💚 para comunidades indígenas
