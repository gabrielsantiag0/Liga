# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: full-flow.spec.ts >> 🚗 LIGA Quotation - E2E Full Flow >> 🔟 Validação de Erros e Tratamento
- Location: e2e\full-flow.spec.ts:203:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('button:has-text("Calcular")')
    - locator resolved to <button disabled class="w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 bg-slate-700 text-slate-400 opacity-50">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    - waiting for element to be visible, enabled and stable
  - element was detached from the DOM, retrying

```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - generic [ref=f1e4]:
    - generic [ref=f1e5]:
      - img "LIGA" [ref=f1e6]
      - paragraph [ref=f1e7]: Sistema de Cotações Profissional
    - generic [ref=f1e8]:
      - generic [ref=f1e10]:
        - generic [ref=f1e11]:
          - generic [ref=f1e12]: Email
          - textbox "seu@email.com" [required] [ref=f1e17]
        - generic [ref=f1e18]:
          - generic [ref=f1e19]: Senha
          - generic [ref=f1e24]:
            - textbox "••••••••" [required] [ref=f1e25]
            - button [ref=f1e26]
        - button "Entrar" [ref=f1e30]
      - paragraph [ref=f1e32]: Teste com as credenciais do Supabase
  - contentinfo [ref=f1e33]:
    - generic [ref=f1e34]:
      - generic [ref=f1e35]:
        - generic [ref=f1e36]:
          - heading "🚗 LIGA Quotation" [level=3] [ref=f1e37]
          - paragraph [ref=f1e38]: Sistema inteligente de cotação de seguros veiculares
        - generic [ref=f1e39]:
          - heading "Links" [level=4] [ref=f1e40]
          - generic [ref=f1e41]:
            - link "Dashboard" [ref=f1e42] [cursor=pointer]:
              - /url: /dashboard
            - link "Histórico" [ref=f1e43] [cursor=pointer]:
              - /url: /historico
            - link "Perfil" [ref=f1e44] [cursor=pointer]:
              - /url: /perfil
        - generic [ref=f1e45]:
          - heading "Desenvolvedor" [level=4] [ref=f1e46]
          - generic [ref=f1e47]:
            - paragraph [ref=f1e48]: Desenvolvido por Gabriel Santiago
            - generic [ref=f1e49]:
              - link "GitHub" [ref=f1e50] [cursor=pointer]:
                - /url: https://github.com/gabrielsantiag0
              - link "LinkedIn" [ref=f1e54] [cursor=pointer]:
                - /url: https://linkedin.com/in/gabrielmsantiago
              - link "Email" [ref=f1e58] [cursor=pointer]:
                - /url: mailto:Gabrielleandrosantiago9@gmail.com
      - generic [ref=f1e63]:
        - paragraph [ref=f1e64]: © 2026 Gabriel Santiago. Todos os direitos reservados.
        - generic [ref=f1e65]:
          - link "Privacidade" [ref=f1e66] [cursor=pointer]:
            - /url: "#"
          - link "Termos" [ref=f1e67] [cursor=pointer]:
            - /url: "#"
          - link "Suporte" [ref=f1e68] [cursor=pointer]:
            - /url: "#"
  - generic [ref=f1e71]:
    - generic [ref=f1e72]: Drag to move the badge to another corner. To move it with a keyboard, open Preferences and choose Position.
    - button "Open Next.js Dev Tools" [ref=f1e75]
  - alert [ref=f1e79]
```

# Test source

```ts
  113 | 
  114 |     // Esperar planos
  115 |     await page.waitForSelector('text=Essencial', { timeout: 10000 });
  116 | 
  117 |     // Selecionar plano Principal
  118 |     await page.click('button:has-text("Escolher"), text=Principal');
  119 | 
  120 |     // Enviar proposta
  121 |     await page.click('button:has-text("Enviar")');
  122 | 
  123 |     // Verificar sucesso
  124 |     await expect(page.locator('text=sucesso')).toBeVisible({ timeout: 5000 });
  125 |   });
  126 | 
  127 |   test('5️⃣ Visualizar Histórico de Cotações', async ({ page }) => {
  128 |     // Login
  129 |     await page.fill('input[type="email"]', ADMIN_EMAIL);
  130 |     await page.fill('input[type="password"]', ADMIN_PASSWORD);
  131 |     await page.click('button:has-text("Entrar")');
  132 |     await page.waitForURL('**/dashboard');
  133 | 
  134 |     // Ir para histórico
  135 |     await page.goto(`${BASE_URL}/historico`);
  136 | 
  137 |     // Verificar que histórico carregou
  138 |     await expect(page.locator('text=Histórico')).toBeVisible({ timeout: 5000 });
  139 | 
  140 |     // Verificar que temos cotações listadas
  141 |     await expect(page.locator('table, [role="grid"]')).toBeVisible();
  142 |   });
  143 | 
  144 |   test('6️⃣ Acessar Admin Panel', async ({ page }) => {
  145 |     // Login
  146 |     await page.fill('input[type="email"]', ADMIN_EMAIL);
  147 |     await page.fill('input[type="password"]', ADMIN_PASSWORD);
  148 |     await page.click('button:has-text("Entrar")');
  149 | 
  150 |     // Ir para admin
  151 |     await page.goto(`${BASE_URL}/admin`);
  152 | 
  153 |     // Verificar que temos abas do admin
  154 |     await expect(page.locator('text=Usuários')).toBeVisible({ timeout: 5000 });
  155 |     await expect(page.locator('text=Tabelas')).toBeVisible();
  156 |   });
  157 | 
  158 |   test('7️⃣ Visualizar Proposta Pública (sem login)', async ({ page }) => {
  159 |     // Ir direto para uma proposta sem login
  160 |     // Usar um UUID de exemplo (em produção seria uma proposta real)
  161 |     await page.goto(`${BASE_URL}/proposta/example-uuid`);
  162 | 
  163 |     // Verificar que a página carregou
  164 |     // (pode mostrar mensagem de cotação não encontrada, o que é ok)
  165 |     await page.waitForLoadState('networkidle');
  166 |   });
  167 | 
  168 |   test('8️⃣ Logout e Voltar para Login', async ({ page }) => {
  169 |     // Login
  170 |     await page.fill('input[type="email"]', ADMIN_EMAIL);
  171 |     await page.fill('input[type="password"]', ADMIN_PASSWORD);
  172 |     await page.click('button:has-text("Entrar")');
  173 |     await page.waitForURL('**/dashboard');
  174 | 
  175 |     // Clicar em logout
  176 |     await page.click('button:has-text("Sair")');
  177 | 
  178 |     // Verificar redirecionamento para login
  179 |     await page.waitForURL('**/login');
  180 |     await expect(page).toHaveURL(/\/login/);
  181 |   });
  182 | 
  183 |   test('9️⃣ Testar Responsividade (Mobile)', async ({ page }) => {
  184 |     // Configurar viewport móvel
  185 |     await page.setViewportSize({ width: 375, height: 667 });
  186 | 
  187 |     // Login
  188 |     await page.fill('input[type="email"]', ADMIN_EMAIL);
  189 |     await page.fill('input[type="password"]', ADMIN_PASSWORD);
  190 |     await page.click('button:has-text("Entrar")');
  191 |     await page.waitForURL('**/dashboard');
  192 | 
  193 |     // Verificar que dashboard está responsivo
  194 |     await expect(page.locator('text=Dashboard')).toBeVisible();
  195 | 
  196 |     // Ir para cotação
  197 |     await page.goto(`${BASE_URL}/cotacao`);
  198 | 
  199 |     // Verificar que inputs estão visíveis no mobile
  200 |     await expect(page.locator('input[placeholder*="Marca"]')).toBeVisible();
  201 |   });
  202 | 
  203 |   test('🔟 Validação de Erros e Tratamento', async ({ page }) => {
  204 |     // Login
  205 |     await page.fill('input[type="email"]', ADMIN_EMAIL);
  206 |     await page.fill('input[type="password"]', ADMIN_PASSWORD);
  207 |     await page.click('button:has-text("Entrar")');
  208 | 
  209 |     // Ir para cotação
  210 |     await page.goto(`${BASE_URL}/cotacao`);
  211 | 
  212 |     // Tentar calcular sem preencher dados
> 213 |     await page.click('button:has-text("Calcular")');
      |                ^ Error: page.click: Test timeout of 30000ms exceeded.
  214 | 
  215 |     // Deve aparecer mensagem de erro
  216 |     await expect(page.locator('text=obrigatório, erro, inválido', {
  217 |       exact: false
  218 |     })).toBeVisible({ timeout: 5000 });
  219 |   });
  220 | });
  221 | 
```