# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: full-flow.spec.ts >> 🚗 LIGA Quotation - E2E Full Flow >> 4️⃣ Selecionar Plano e Enviar Proposta
- Location: e2e\full-flow.spec.ts:98:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.fill: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('input[placeholder*="Marca"]')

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
  - alert [ref=f1e80]
```

# Test source

```ts
  6   |   const ADMIN_PASSWORD = 'admin123';
  7   | 
  8   |   test.beforeEach(async ({ page }) => {
  9   |     // Ir para a página inicial
  10  |     await page.goto(BASE_URL);
  11  |   });
  12  | 
  13  |   test('1️⃣ Login com Admin e Acessar Dashboard', async ({ page }) => {
  14  |     // Verificar se está na página de login
  15  |     await expect(page).toHaveTitle(/LIGA/);
  16  | 
  17  |     // Preencher credenciais
  18  |     await page.fill('input[type="email"]', ADMIN_EMAIL);
  19  |     await page.fill('input[type="password"]', ADMIN_PASSWORD);
  20  | 
  21  |     // Clicar em login
  22  |     await page.click('button:has-text("Entrar")');
  23  | 
  24  |     // Esperar redirecionamento para dashboard
  25  |     await page.waitForURL('**/dashboard');
  26  |     await expect(page).toHaveURL(/\/dashboard/);
  27  | 
  28  |     // Verificar que dashboard carregou
  29  |     await expect(page.locator('text=Dashboard')).toBeVisible({ timeout: 5000 });
  30  |   });
  31  | 
  32  |   test('2️⃣ Criar Nova Cotação P01 (Hyundai Creta)', async ({ page }) => {
  33  |     // Login primeiro
  34  |     await page.fill('input[type="email"]', ADMIN_EMAIL);
  35  |     await page.fill('input[type="password"]', ADMIN_PASSWORD);
  36  |     await page.click('button:has-text("Entrar")');
  37  |     await page.waitForURL('**/dashboard');
  38  | 
  39  |     // Ir para página de cotação
  40  |     await page.goto(`${BASE_URL}/cotacao`);
  41  | 
  42  |     // Preencher dados do veículo
  43  |     await page.fill('input[placeholder*="Marca"]', 'Hyundai');
  44  |     await page.waitForSelector('text=Hyundai');
  45  |     await page.click('text=Hyundai');
  46  | 
  47  |     // Selecionar modelo
  48  |     await page.fill('input[placeholder*="Modelo"]', 'Creta');
  49  |     await page.waitForSelector('text=Creta Attitude');
  50  |     await page.click('text=Creta Attitude');
  51  | 
  52  |     // Preencher ano
  53  |     await page.fill('input[placeholder*="Ano"]', '2018');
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
> 106 |     await page.fill('input[placeholder*="Marca"]', 'Hyundai');
      |                ^ Error: page.fill: Test timeout of 30000ms exceeded.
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
  200 |     await expect(page.locator('input[placeholder*="Marca"]')).toBeVisible();
  201 |   });
  202 | 
  203 |   test('🔟 Validação de Erros e Tratamento', async ({ page }) => {
  204 |     // Login
  205 |     await page.fill('input[type="email"]', ADMIN_EMAIL);
  206 |     await page.fill('input[type="password"]', ADMIN_PASSWORD);
```