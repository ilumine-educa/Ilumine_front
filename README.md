<div align="center">
  <img src="public/logo.png" alt="Ilumine" width="240" />
  <h1>Ilumine · Front-end</h1>
  <p>Jogos e trilhas de aprendizagem que respeitam o ritmo de cada criança.</p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-16-171717?logo=nextdotjs" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React-19-276a82?logo=react&amp;logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&amp;logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-086d81?logo=tailwindcss&amp;logoColor=white" alt="Tailwind CSS 4" />
  </p>
  <p><strong><a href="https://www.ilumine-edu.com.br/">Acessar a plataforma</a></strong></p>
</div>

## Sobre o produto

O **Ilumine** é a plataforma educacional da **Ilumine.Educa**, voltada à aprendizagem inclusiva, com foco em crianças neurodivergentes. A experiência reúne atividades interativas de formação de palavras, contagem, associação de formas e comunicação com figuras, além de uma área para pais e responsáveis.

## Principais funcionalidades

| Área | O que o front-end oferece |
| --- | --- |
| Site público | Página inicial com FAQ, informações sobre o projeto, equipe, contato e termos de uso e privacidade. A vitrine de planos é informativa. |
| Conta e perfis | Cadastro, login, logout, atualização do perfil do responsável e cadastro, listagem e seleção de perfis infantis. |
| Aprendizagem | Trilhas de Português e Matemática, jogo de formas e composição de frases com figuras. O registro das fases integradas depende do catálogo da API. |
| Monitoramento | Filtros por criança e período, indicadores de atividades, tempo de uso, dias com atividade, rotina semanal e histórico, quando há registros disponíveis na API. |
| Acessibilidade | Layout responsivo, navegação por teclado, VLibras e suporte à redução de movimento. Os temas **Tons Frios**, **Tons Quentes** e **Modo escuro** ficam disponíveis no seletor. Perfis infantis podem usar texto ampliado, tema e áudio nos jogos compatíveis. |

## Interfaces

![Perguntas frequentes na homepage em desktop, no tema Tons Frios](docs/screenshots/faq-desktop.webp)

| Homepage no celular | Login em Modo escuro | Lume em Tons Quentes |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home-mobile.webp" alt="Homepage do Ilumine em tela de celular" width="170" /> | <img src="docs/screenshots/login-escuro.webp" alt="Tela de login vazia em Modo escuro" width="390" /> | <img src="docs/screenshots/lume-tema-quente.webp" alt="Painel público do Lume com sugestões de perguntas em Tons Quentes" width="390" /> |

## Execução local

**Pré-requisitos** — Node.js 20.9 ou superior, npm e Git.

```bash
git clone https://github.com/ilumine-educa/Ilumine_front.git
cd Ilumine_front
npm ci
```

### Com a API

Crie um arquivo `.env.local` a partir de [`.env.example`](.env.example). Ajuste `ILUMINE_API_URL` para a origem da API do ambiente e `APP_ORIGIN` para a URL usada no navegador. Em desenvolvimento, o endereço padrão é `http://127.0.0.1:3000`. Se a porta mudar, ajuste também `APP_ORIGIN`. Em produção, use HTTPS para as duas origens.

```bash
npm run dev
```

Abra o [Ilumine em localhost](http://127.0.0.1:3000). As gravações desse modo usam a API configurada. Mantenha credenciais e arquivos de ambiente reais fora do Git.

### Demonstração sem API

Execute `npm run demo`, abra a [tela de login local](http://127.0.0.1:3000/auth/login) e selecione **Entrar na demonstração local**. A demonstração usa perfis fictícios, não persiste alterações e só está disponível em desenvolvimento, em loopback.

### Verificações

```bash
npm run lint
npx next typegen
npx tsc --noEmit
npm run build
```

Use `npm start` após o build para executar a versão de produção localmente.

## Arquitetura e integrações

O projeto usa **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, CSS Modules e ícones **Tabler**. A hospedagem pública usa **Vercel** e a API de referência está no **Azure App Service**.

```text
src/
├── app/
│   ├── (landing-page)/   Páginas públicas
│   ├── (area-logged)/    Área do responsável e experiência infantil
│   └── auth/             Cadastro, login e telas de recuperação
├── components/          Componentes de interface, jogos, acessibilidade e Lume
└── lib/                 Sessão, comunicação com a API, progresso e demonstração
public/                  Logos e imagens da aplicação
docs/                    Documentação técnica e capturas do README
```

- **API e sessão** — o servidor Next.js encaminha as chamadas autenticadas à API com JWT. A sessão usa cookie `HttpOnly`, com `Secure` em produção. As consultas privadas usam `no-store`. Veja os controles e as opções de ambiente na [documentação de segurança](docs/seguranca.md).
- **Lume** — o chat público oferece boas-vindas e sugestões de perguntas. Na área do responsável, o envio passa pelo servidor e depende da disponibilidade da rota autenticada na API. Pelo contrato documentado, o processamento está restrito ao ambiente de desenvolvimento da API.
- **Recursos em preparação** — a recuperação de senha tem interface, mas ainda depende de um serviço de e-mail e redefinição. A contratação dos planos ainda está indisponível.

## Créditos

Projeto da **Ilumine.Educa**, desenvolvido pela equipe de front-end, back-end, produto, documentação e comunicação. [Conheça a equipe do projeto](https://www.ilumine-edu.com.br/sobre#equipe).
