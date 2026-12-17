# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: full-flow.spec.ts >> 🚗 LIGA Quotation - E2E Full Flow >> 7️⃣ Visualizar Proposta Pública (sem login)
- Location: e2e\full-flow.spec.ts:158:3

# Error details

```
Error: page.goto: NS_BINDING_ABORTED; maybe frame was detached?
Call log:
  - navigating to "http://localhost:3000/proposta/example-uuid", waiting until "load"

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - paragraph [ref=e4]: Redirecionando para login...
  - contentinfo [ref=e5]:
    - generic [ref=e6]:
      - generic [ref=e7]:
        - generic [ref=e8]:
          - heading "🚗 LIGA Quotation" [level=3] [ref=e9]
          - paragraph [ref=e10]: Sistema inteligente de cotação de seguros veiculares
        - generic [ref=e11]:
          - heading "Links" [level=4] [ref=e12]
          - generic [ref=e13]:
            - link "Dashboard" [ref=e14] [cursor=pointer]:
              - /url: dashboard
            - link "Histórico" [ref=e15] [cursor=pointer]:
              - /url: historico
            - link "Perfil" [ref=e16] [cursor=pointer]:
              - /url: perfil
        - generic [ref=e17]:
          - heading "Desenvolvedor" [level=4] [ref=e18]
          - generic [ref=e19]:
            - paragraph [ref=e20]: Desenvolvido por Gabriel Santiago
            - generic [ref=e21]:
              - link "GitHub" [ref=e22] [cursor=pointer]:
                - /url: https://github.com/gabrielsantiag0
              - link "LinkedIn" [ref=e26] [cursor=pointer]:
                - /url: https://linkedin.com/in/gabrielmsantiago
              - link "Email" [ref=e30] [cursor=pointer]:
                - /url: mailto:Gabrielleandrosantiago9@gmail.com
      - generic [ref=e35]:
        - paragraph [ref=e36]: © 2026 Gabriel Santiago. Todos os direitos reservados.
        - generic [ref=e37]:
          - link "Privacidade" [ref=e38] [cursor=pointer]:
            - /url: "#"
          - link "Termos" [ref=e39] [cursor=pointer]:
            - /url: "#"
          - link "Suporte" [ref=e40] [cursor=pointer]:
            - /url: "#"
  - generic [ref=e43]:
    - generic [ref=e44]: Drag to move the badge to another corner. To move it with a keyboard, open Preferences and choose Position.
    - generic [ref=e46]:
      - button "Open Next.js Dev Tools" [ref=e47]
      - button "Open 1 issue" [ref=e53]:
        - generic [ref=e54]:
          - generic [aria-hidden] [ref=e55]: "0"
          - generic [ref=e56]: "1"
        - text: Issue
      - status [ref=e57]:
        - generic [ref=e60]:
          - text: Rendering
          - generic [ref=e61]:
            - generic [ref=e62]: .
            - generic [ref=e63]: .
            - generic [ref=e64]: .
  - alert [ref=e65]
```

# Test source

```ts
  61  |     // Clicar em calcular
  62  |     await page.click('button:has-text("Calcular")');
  63  | 
  64  |     // Esperar resultado
  65  |     await page.waitForSelector('text=Essencial', { timeout: 10000 });
  66  |     await expect(page.locator('text=Essencial')).toBeVisible();
  67  |   });
  68  | 
  69  |   test('3️⃣ Verificar Valores dos Planos (P01)', async ({ page }) => {
  70  |     // Login e ir para cotação
  71  |     await page.fill('input[type="email"]', ADMIN_EMAIL);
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
> 161 |     await page.goto(`${BASE_URL}/proposta/example-uuid`);
      |                ^ Error: page.goto: NS_BINDING_ABORTED; maybe frame was detached?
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