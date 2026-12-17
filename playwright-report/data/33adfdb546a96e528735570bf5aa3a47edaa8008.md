# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: full-flow.spec.ts >> 🚗 LIGA Quotation - E2E Full Flow >> 8️⃣ Logout e Voltar para Login
- Location: e2e\full-flow.spec.ts:168:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('button:has-text("Entrar")')
    - locator resolved to <button type="submit" class="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5">Entrar</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e4]:
    - generic [ref=e5]:
      - img "LIGA" [ref=e6]
      - paragraph [ref=e7]: Sistema de Cotações Profissional
    - generic [ref=e8]:
      - generic [ref=e10]:
        - generic [ref=e11]:
          - generic [ref=e12]: Email
          - textbox "seu@email.com" [required] [ref=e17]: admin@liga.test
        - generic [ref=e18]:
          - generic [ref=e19]: Senha
          - generic [ref=e24]:
            - textbox "••••••••" [active] [required] [ref=e25]: admin123
            - button [ref=e26]
        - button "Entrar" [ref=e30]
      - paragraph [ref=e32]: Teste com as credenciais do Supabase
  - contentinfo [ref=e33]:
    - generic [ref=e34]:
      - generic [ref=e35]:
        - generic [ref=e36]:
          - heading "🚗 LIGA Quotation" [level=3] [ref=e37]
          - paragraph [ref=e38]: Sistema inteligente de cotação de seguros veiculares
        - generic [ref=e39]:
          - heading "Links" [level=4] [ref=e40]
          - generic [ref=e41]:
            - link "Dashboard" [ref=e42] [cursor=pointer]:
              - /url: /dashboard
            - link "Histórico" [ref=e43] [cursor=pointer]:
              - /url: /historico
            - link "Perfil" [ref=e44] [cursor=pointer]:
              - /url: /perfil
        - generic [ref=e45]:
          - heading "Desenvolvedor" [level=4] [ref=e46]
          - generic [ref=e47]:
            - paragraph [ref=e48]: Desenvolvido por Gabriel Santiago
            - generic [ref=e49]:
              - link "GitHub" [ref=e50] [cursor=pointer]:
                - /url: https://github.com/gabrielsantiag0
              - link "LinkedIn" [ref=e54] [cursor=pointer]:
                - /url: https://linkedin.com/in/gabrielmsantiago
              - link "Email" [ref=e58] [cursor=pointer]:
                - /url: mailto:Gabrielleandrosantiago9@gmail.com
      - generic [ref=e63]:
        - paragraph [ref=e64]: © 2026 Gabriel Santiago. Todos os direitos reservados.
        - generic [ref=e65]:
          - link "Privacidade" [ref=e66] [cursor=pointer]:
            - /url: "#"
          - link "Termos" [ref=e67] [cursor=pointer]:
            - /url: "#"
          - link "Suporte" [ref=e68] [cursor=pointer]:
            - /url: "#"
  - generic [ref=e71]:
    - generic [ref=e72]: Drag to move the badge to another corner. To move it with a keyboard, open Preferences and choose Position.
    - button "Open Next.js Dev Tools" [ref=e75]
  - alert [ref=e80]
```

# Test source

```ts
  72  |     await page.fill('input[type="password"]', ADMIN_PASSWORD);
  73  |     await page.click('button:has-text("Entrar")');
  74  |     await page.goto(`${BASE_URL}/cotacao`);
  75  | 
  76  |     // Preencher dados P01
  77  |     await page.fill('input[placeholder*="Marca"]', 'Hyundai');
  78  |     await page.click('text=Hyundai');
  79  |     await page.fill('input[placeholder*="Modelo"]', 'Creta');
  80  |     await page.click('text=Creta Attitude');
  81  |     await page.fill('input[placeholder*="Ano"]', '2018');
  82  |     await page.fill('input[placeholder*="FIPE"]', '77829');
  83  | 
  84  |     // Calcular
  85  |     await page.click('button:has-text("Calcular")');
  86  |     await page.waitForSelector('text=R$', { timeout: 10000 });
  87  | 
  88  |     // Verificar valores esperados
  89  |     // Essencial: R$ 275,05
  90  |     const essencialText = await page.locator('text=Essencial').nth(0).textContent();
  91  |     expect(essencialText).toContain('275,05');
  92  | 
  93  |     // Principal: R$ 329,05
  94  |     const principalText = await page.locator('text=Principal').nth(0).textContent();
  95  |     expect(principalText).toContain('329,05');
  96  |   });
  97  | 
  98  |   test('4️⃣ Selecionar Plano e Enviar Proposta', async ({ page }) => {
  99  |     // Login e criar cotação
  100 |     await page.fill('input[type="email"]', ADMIN_EMAIL);
  101 |     await page.fill('input[type="password"]', ADMIN_PASSWORD);
  102 |     await page.click('button:has-text("Entrar")');
  103 |     await page.goto(`${BASE_URL}/cotacao`);
  104 | 
  105 |     // Preencher dados
  106 |     await page.fill('input[placeholder*="Marca"]', 'Hyundai');
  107 |     await page.click('text=Hyundai');
  108 |     await page.fill('input[placeholder*="Modelo"]', 'Creta');
  109 |     await page.click('text=Creta Attitude');
  110 |     await page.fill('input[placeholder*="Ano"]', '2018');
  111 |     await page.fill('input[placeholder*="FIPE"]', '77829');
  112 |     await page.click('button:has-text("Calcular")');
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
> 172 |     await page.click('button:has-text("Entrar")');
      |                ^ Error: page.click: Test timeout of 30000ms exceeded.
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
  213 |     await page.click('button:has-text("Calcular")');
  214 | 
  215 |     // Deve aparecer mensagem de erro
  216 |     await expect(page.locator('text=obrigatório, erro, inválido', {
  217 |       exact: false
  218 |     })).toBeVisible({ timeout: 5000 });
  219 |   });
  220 | });
  221 | 
```