# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: full-flow.spec.ts >> 🚗 LIGA Quotation - E2E Full Flow >> 9️⃣ Testar Responsividade (Mobile)
- Location: e2e\full-flow.spec.ts:183:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('input[placeholder*="Marca"]')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('input[placeholder*="Marca"]') with timeout 5000ms
  - waiting for locator('input[placeholder*="Marca"]')

```

```yaml
- button "Voltar"
- img "LIGA"
- link "Clique para editar perfil":
  - /url: /perfil
- button
- heading "Dados do Veículo" [level=2]
- text: Marca
- textbox "Digite para buscar marca..."
- text: Modelo
- textbox "Digite para buscar modelo..." [disabled]
- text: Ano
- textbox "Digite para buscar ano..." [disabled]
- text: Estado (UF)
- combobox:
  - option "SP" [selected]
  - option "RJ"
  - option "MG"
  - option "BA"
  - option "SC"
  - option "PR"
  - option "RS"
- text: Valor FIPE
- textbox: R$ 0,00
- button "⚡ Calcular Cotação" [disabled]
- paragraph: Preencha o formulário e clique em "Calcular Cotação"
- contentinfo:
  - heading "🚗 LIGA Quotation" [level=3]
  - paragraph: Sistema inteligente de cotação de seguros veiculares
  - heading "Links" [level=4]
  - link "Dashboard":
    - /url: /dashboard
  - link "Histórico":
    - /url: /historico
  - link "Perfil":
    - /url: /perfil
  - heading "Desenvolvedor" [level=4]
  - paragraph: Desenvolvido por Gabriel Santiago
  - link "GitHub":
    - /url: https://github.com/gabrielsantiag0
  - link "LinkedIn":
    - /url: https://linkedin.com/in/gabrielmsantiago
  - link "Email":
    - /url: mailto:Gabrielleandrosantiago9@gmail.com
  - paragraph: © 2026 Gabriel Santiago. Todos os direitos reservados.
  - link "Privacidade":
    - /url: "#"
  - link "Termos":
    - /url: "#"
  - link "Suporte":
    - /url: "#"
- alert
```

# Test source

```ts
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
> 200 |     await expect(page.locator('input[placeholder*="Marca"]')).toBeVisible();
      |                                                               ^ Error: expect(locator).toBeVisible() failed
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