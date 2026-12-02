# Segurança do Ilumine Educa (frontend)

Este documento resume os controles de segurança implementados no frontend e o
que ainda depende da API, da infraestrutura ou de uma etapa futura.

## Variáveis de ambiente

O arquivo `.env` é local e não deve ser versionado. Use `.env.example` como
modelo. Todas as variáveis abaixo são lidas apenas no servidor.

| Variável | Uso | Observação |
| --- | --- | --- |
| `ILUMINE_API_URL` | Origem da API | Em produção, obrigatoriamente HTTPS. |
| `APP_ORIGIN` | Origem pública do frontend | Em produção, use `https://app.seudominio.com`. HTTP só é aceito em loopback local. |
| `SESSION_COOKIE_NAME` | Nome base do cookie de sessão | Em produção o código adiciona o prefixo `__Host-` e exige `Secure`. |
| `SESSION_REMEMBER_SECONDS` | Duração de "Manter conectado" | Padrão de 30 dias; limitado a 90 dias. |
| `AUTH_RATE_LIMIT_MAX` | Limite base de tentativas | Padrão 10 por janela. |
| `AUTH_RATE_LIMIT_WINDOW_SECONDS` | Janela do rate limit | Padrão 300 segundos. |
| `AUTH_RATE_LIMIT_BLOCK_SECONDS` | Bloqueio após exceder | Padrão 900 segundos. |
| `API_TIMEOUT_MS` | Timeout das chamadas à API | Padrão 10 segundos; máximo 30. |
| `SERVER_ACTION_ALLOWED_ORIGINS` | Origens extras de Server Actions | Só use quando houver proxy reverso que não repasse `X-Forwarded-Host`. |

## Controles implementados

### Cabeçalhos e CSP

`next.config.ts` aplica em todas as respostas:

- `Content-Security-Policy` com `default-src 'self'`, `object-src 'none'`,
  `base-uri 'self'`, `form-action 'self'` e `frame-ancestors 'none'`.
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` e
  `Cross-Origin-Resource-Policy`.
- `Strict-Transport-Security` e `upgrade-insecure-requests` somente quando a
  origem pública é HTTPS.
- `Cache-Control: no-store`, `Pragma`, `Expires` e `X-Robots-Tag: noindex` nas
  áreas autenticadas e no fluxo de autenticação.
- `poweredByHeader: false`.

A CSP mantém `'unsafe-inline'` para scripts porque a aplicação usa páginas
estáticas/prerenderizadas e o widget VLibras. Uma CSP com nonce exigiria tornar
essas rotas dinâmicas; avalie esse trade-off antes de remover o `'unsafe-inline'`.

O widget VLibras carrega o script principal de `vlibras.gov.br`, mas seus
módulos, imagens, fontes e ícones são servidos pelo CDN `cdn.jsdelivr.net`.
Por isso o CDN está liberado nas diretivas `script-src`, `style-src`, `img-src`,
`font-src`, `connect-src` e `media-src`.

### Sessão e cookies

- Cookie `httpOnly`, `sameSite=lax`, `path=/`, `priority=high` e `secure` em
  produção.
- Em produção o nome recebe o prefixo `__Host-`, que impede envio para
  subdomínios e exige HTTPS.
- "Manter conectado" usa 30 dias; sem a opção, o cookie é de sessão.
- Logout limpa o cookie com `maxAge: 0` e `expires` no passado.
- O token da API não é exposto ao cliente; as chamadas acontecem em Server
  Actions/Server Components.

### CSRF e origem

As Server Actions validam a origem antes de executar:

1. `Origin` precisa bater com `Host`, `X-Forwarded-Host` ou `APP_ORIGIN`.
2. Sem `Origin`, aceita `Sec-Fetch-Site: same-origin` ou `none`.
3. Como fallback, valida o `Referer`.
4. Fora de loopback local, HTTP é rejeitado em produção.

Essa é uma defesa em profundidade: o Next.js já compara `Origin` e `Host`, mas a
validação explícita cobre proxies e clientes que omitem cabeçalhos.

### Rate limiting

- Login: por IP e por e-mail.
- Cadastro: por IP.
- Recuperação de senha: por IP e por e-mail.
- Redefinição: por IP e por token.

Os contadores são mantidos em memória, com limite de buckets e expiração. Isso
protege cada instância, mas **não é compartilhado entre réplicas**. Para
produção com múltiplas instâncias, troque o `Map` de `src/lib/auth/rateLimit.ts`
por Redis/Upstash mantendo a mesma interface.

O IP é lido de `X-Forwarded-For`, `X-Real-IP` ou `CF-Connecting-IP`. Confie
nesse cabeçalho apenas quando a aplicação estiver atrás de um proxy que o
sobrescreve.

### Senhas

- 12 a 128 caracteres.
- Pelo menos três classes: minúsculas, maiúsculas, números e símbolos.
- Rejeita repetições excessivas, senhas comuns, o e-mail e partes do nome.
- O login não aplica a política (contas antigas continuam entrando), apenas
  limita o tamanho máximo.

Não há verificação de senhas vazadas (Have I Been Pwned) nem MFA. São evoluções
recomendadas.

### Entrada e saída

- E-mails são normalizados para minúsculas e validados antes de chegar à API.
- Textos livres removem caracteres de controle, normalizam espaços e têm limite
  de tamanho.
- IDs numéricos são validados com limite de 20 dígitos.
- A API é chamada apenas em caminhos `/api/...`; `..`, barras invertidas e
  quebras de linha são rejeitados.
- Respostas da API têm limite de 1 MB, precisam ser JSON e não têm corpo de erro
  repassado ao navegador.
- Redirecionamentos da API são tratados como erro (`redirect: "error"`).
- O React escapa o conteúdo renderizado; não há `innerHTML` com dados de
  usuário. O único script inline é uma constante de tema.

### Autorização

- As páginas da área logada comparam o `responsavelId` da sessão com o ID da
  rota.
- A edição de uma criança confirma que o ID pertence à lista retornada pela API
  para o responsável autenticado, evitando IDOR.
- As Server Actions de escrita repetem a checagem de sessão/origem e não confiam
  apenas no formulário.

### Indexação

- `robots.ts` bloqueia `/auth/`, `/dashboard/`, `/escolha-perfil/` e
  `/escolher-jogo/`.
- Os layouts privados e de autenticação têm `robots: noindex, nofollow, nocache`.
- As respostas privadas também recebem `X-Robots-Tag`.

## Pendências e recomendações

1. **Recuperação de senha**: `getRecoveryService()` ainda retorna `null`. É
   necessário conectar o provedor real, com token de uso único, expiração,
   invalidação de sessões e resposta idêntica para e-mails existentes e
   inexistentes.
2. **Rate limit distribuído**: usar Redis em produção com múltiplas réplicas.
3. **MFA e verificação de e-mail**: recomendados para contas de responsáveis.
4. **Auditoria e monitoramento**: registrar tentativas de login, bloqueios e
   erros da API sem armazenar senhas/tokens; configurar alertas.
5. **WAF/CDN**: aplicar proteção de borda contra bots e picos de requisição.
6. **Dependências**: rodar `npm audit --omit=dev` no CI e manter o Next.js
   atualizado.
7. **Testes de segurança**: incluir testes de CSRF, IDOR, rate limit e validação
   de entrada no pipeline.
8. **CSP com nonce**: avaliar quando as páginas privadas se tornarem dinâmicas.

## Checklist de deploy

- [ ] `APP_ORIGIN` com HTTPS e domínio reais.
- [ ] `ILUMINE_API_URL` com HTTPS.
- [ ] `SESSION_COOKIE_NAME` definido; o prefixo `__Host-` é automático.
- [ ] Proxy reverso repassando `Host`/`X-Forwarded-Host` corretamente.
- [ ] Rate limit distribuído configurado.
- [ ] Segredos fora do repositório (cofre de secrets do provedor).
- [ ] HTTPS obrigatório e HSTS ativo.
- [ ] Backups e política de retenção de dados definidos.
- [ ] Logs sem PII desnecessária, senhas ou tokens.

## Verificação local

```bash
npm run lint
npx tsc --noEmit
npm run build
npm audit --omit=dev
```

Para testar a área logada sem backend, use `npm run demo` (somente em
desenvolvimento e em host local).
