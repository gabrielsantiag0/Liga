# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: full-flow.spec.ts >> 🚗 LIGA Quotation - E2E Full Flow >> 6️⃣ Acessar Admin Panel
- Location: e2e\full-flow.spec.ts:144:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('text=Usuários')
Expected: visible
Error: strict mode violation: locator('text=Usuários') resolved to 3 elements:
    1) <div class="hidden md:flex items-center gap-6">…</div> aka getByText('Usuário LogadoUsuárioSair')
    2) <button class="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition whitespace-nowrap bg-orange-500 text-white">…</button> aka getByRole('button', { name: 'Usuários' })
    3) <h2 class="text-2xl font-bold text-white">…</h2> aka getByRole('heading', { name: '👥 Usuários (0)' })

Call log:
  - Expect "toBeVisible" locator('text=Usuários') with timeout 5000ms
  - waiting for locator('text=Usuários')

```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - generic [ref=f1e3]:
    - generic [ref=f1e6]:
      - generic [ref=f1e7]:
        - button "Voltar" [ref=f1e8]
        - img "LIGA" [ref=f1e11]
        - generic [ref=f1e12]:
          - paragraph [ref=f1e13]: Sistema de Cotações
          - paragraph [ref=f1e14]: Painel Administrativo
      - generic [ref=f1e15]:
        - generic [ref=f1e16]:
          - paragraph [ref=f1e17]: Usuário Logado
          - paragraph [ref=f1e18]: Usuário
        - link "Ir para Dashboard" [ref=f1e19] [cursor=pointer]:
          - /url: /dashboard
        - button "Notificações" [ref=f1e24]
        - generic [ref=f1e28]:
          - link "Clique para editar perfil" [ref=f1e29] [cursor=pointer]:
            - /url: /perfil
          - button "Sair" [ref=f1e33]
    - generic [ref=f1e37]:
      - generic [ref=f1e38]:
        - button "Usuários" [ref=f1e39]
        - button "Tabelas" [ref=f1e45]
        - button "Planos" [ref=f1e48]
        - button "Config" [ref=f1e52]
      - generic [ref=f1e56]:
        - generic [ref=f1e57]:
          - heading "👥 Usuários (0)" [level=2] [ref=f1e58]
          - button "Novo" [ref=f1e59]
        - paragraph [ref=f1e61]: Carregando...
  - contentinfo [ref=f1e62]:
    - generic [ref=f1e63]:
      - generic [ref=f1e64]:
        - generic [ref=f1e65]:
          - heading "🚗 LIGA Quotation" [level=3] [ref=f1e66]
          - paragraph [ref=f1e67]: Sistema inteligente de cotação de seguros veiculares
        - generic [ref=f1e68]:
          - heading "Links" [level=4] [ref=f1e69]
          - generic [ref=f1e70]:
            - link "Dashboard" [ref=f1e71] [cursor=pointer]:
              - /url: /dashboard
            - link "Histórico" [ref=f1e72] [cursor=pointer]:
              - /url: /historico
            - link "Perfil" [ref=f1e73] [cursor=pointer]:
              - /url: /perfil
        - generic [ref=f1e74]:
          - heading "Desenvolvedor" [level=4] [ref=f1e75]
          - generic [ref=f1e76]:
            - paragraph [ref=f1e77]: Desenvolvido por Gabriel Santiago
            - generic [ref=f1e78]:
              - link "GitHub" [ref=f1e79] [cursor=pointer]:
                - /url: https://github.com/gabrielsantiag0
              - link "LinkedIn" [ref=f1e83] [cursor=pointer]:
                - /url: https://linkedin.com/in/gabrielmsantiago
              - link "Email" [ref=f1e87] [cursor=pointer]:
                - /url: mailto:Gabrielleandrosantiago9@gmail.com
      - generic [ref=f1e92]:
        - paragraph [ref=f1e93]: © 2026 Gabriel Santiago. Todos os direitos reservados.
        - generic [ref=f1e94]:
          - link "Privacidade" [ref=f1e95] [cursor=pointer]:
            - /url: "#"
          - link "Termos" [ref=f1e96] [cursor=pointer]:
            - /url: "#"
          - link "Suporte" [ref=f1e97] [cursor=pointer]:
            - /url: "#"
  - generic [ref=f1e100]:
    - generic [ref=f1e101]: Drag to move the badge to another corner. To move it with a keyboard, open Preferences and choose Position.
    - generic [ref=f1e103]:
      - button "Open Next.js Dev Tools" [ref=f1e104]
      - status [ref=f1e108]:
        - generic [ref=f1e111]:
          - text: Compiling
          - generic [ref=f1e112]:
            - generic [ref=f1e113]: .
            - generic [ref=f1e114]: .
            - generic [ref=f1e115]: .
  - alert [ref=f1e116]
```

# Test source

```ts
  54  | 
  55  |     // Preencher UF
  56  |     await page.fill('input[placeholder*="SP"], select', 'SP');
  57  | 
  58  |     // Preencher valor FIPE
  59  |     await page.fill('input[placeholder*="FIPE"], input[type="number"]', '77829');
  60  | 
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
> 154 |     await expect(page.locator('text=Usuários')).toBeVisible({ timeout: 5000 });
      |                                                 ^ Error: expect(locator).toBeVisible() failed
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