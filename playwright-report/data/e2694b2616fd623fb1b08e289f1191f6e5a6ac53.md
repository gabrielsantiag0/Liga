# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: full-flow.spec.ts >> 🚗 LIGA Quotation - E2E Full Flow >> 2️⃣ Criar Nova Cotação P01 (Hyundai Creta)
- Location: e2e\full-flow.spec.ts:32:3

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
  - generic [ref=f1e3]:
    - generic [ref=f1e6]:
      - generic [ref=f1e7]:
        - button "Voltar" [ref=f1e8]
        - img "LIGA" [ref=f1e11]
        - generic [ref=f1e12]:
          - paragraph [ref=f1e13]: Sistema de Cotações
          - paragraph [ref=f1e14]: Nova Cotação
      - generic [ref=f1e15]:
        - generic [ref=f1e16]:
          - paragraph [ref=f1e17]: Usuário Logado
          - paragraph [ref=f1e18]: admin@liga.test
        - link "Ir para Dashboard" [ref=f1e19] [cursor=pointer]:
          - /url: /dashboard
        - button "Notificações" [ref=f1e24]
        - generic [ref=f1e28]:
          - link "Clique para editar perfil" [ref=f1e29] [cursor=pointer]:
            - /url: /perfil
          - button "Sair" [ref=f1e33]
    - generic [ref=f1e39]:
      - generic [ref=f1e40]:
        - heading "Dados do Veículo" [level=2] [ref=f1e47]
        - generic [ref=f1e48]:
          - generic [ref=f1e49]:
            - generic [ref=f1e50]: Marca
            - textbox "Digite para buscar marca..." [ref=f1e52]
          - generic [ref=f1e53]:
            - generic [ref=f1e54]: Modelo
            - textbox "Digite para buscar modelo..." [disabled] [ref=f1e56]
          - generic [ref=f1e57]:
            - generic [ref=f1e58]: Ano
            - textbox "Digite para buscar ano..." [disabled] [ref=f1e60]
          - generic [ref=f1e61]:
            - generic [ref=f1e62]: Estado (UF)
            - combobox [ref=f1e63]:
              - option "SP" [selected]
              - option "RJ"
              - option "MG"
              - option "BA"
              - option "SC"
              - option "PR"
              - option "RS"
          - generic [ref=f1e64]:
            - generic [ref=f1e65]: Valor FIPE
            - textbox [ref=f1e66]: R$ 0,00
          - button "⚡ Calcular Cotação" [disabled] [ref=f1e67]:
            - generic [ref=f1e68]: ⚡
            - text: Calcular Cotação
      - paragraph [ref=f1e70]: Preencha o formulário e clique em"Calcular Cotação"
  - contentinfo [ref=f1e71]:
    - generic [ref=f1e72]:
      - generic [ref=f1e73]:
        - generic [ref=f1e74]:
          - heading "🚗 LIGA Quotation" [level=3] [ref=f1e75]
          - paragraph [ref=f1e76]: Sistema inteligente de cotação de seguros veiculares
        - generic [ref=f1e77]:
          - heading "Links" [level=4] [ref=f1e78]
          - generic [ref=f1e79]:
            - link "Dashboard" [ref=f1e80] [cursor=pointer]:
              - /url: /dashboard
            - link "Histórico" [ref=f1e81] [cursor=pointer]:
              - /url: /historico
            - link "Perfil" [ref=f1e82] [cursor=pointer]:
              - /url: /perfil
        - generic [ref=f1e83]:
          - heading "Desenvolvedor" [level=4] [ref=f1e84]
          - generic [ref=f1e85]:
            - paragraph [ref=f1e86]: Desenvolvido por Gabriel Santiago
            - generic [ref=f1e87]:
              - link "GitHub" [ref=f1e88] [cursor=pointer]:
                - /url: https://github.com/gabrielsantiag0
              - link "LinkedIn" [ref=f1e92] [cursor=pointer]:
                - /url: https://linkedin.com/in/gabrielmsantiago
              - link "Email" [ref=f1e96] [cursor=pointer]:
                - /url: mailto:Gabrielleandrosantiago9@gmail.com
      - generic [ref=f1e101]:
        - paragraph [ref=f1e102]: © 2026 Gabriel Santiago. Todos os direitos reservados.
        - generic [ref=f1e103]:
          - link "Privacidade" [ref=f1e104] [cursor=pointer]:
            - /url: "#"
          - link "Termos" [ref=f1e105] [cursor=pointer]:
            - /url: "#"
          - link "Suporte" [ref=f1e106] [cursor=pointer]:
            - /url: "#"
  - generic [ref=f1e109]:
    - generic [ref=f1e110]: Drag to move the badge to another corner. To move it with a keyboard, open Preferences and choose Position.
    - button "Open Next.js Dev Tools" [ref=f1e113]
  - alert [ref=f1e117]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.describe('🚗 LIGA Quotation - E2E Full Flow', () => {
  4   |   const BASE_URL = 'http://localhost:3000';
  5   |   const ADMIN_EMAIL = 'admin@liga.test';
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
> 43  |     await page.fill('input[placeholder*="Marca"]', 'Hyundai');
      |                ^ Error: page.fill: Test timeout of 30000ms exceeded.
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
```