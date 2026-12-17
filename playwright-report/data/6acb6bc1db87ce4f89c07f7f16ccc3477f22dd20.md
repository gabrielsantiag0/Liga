# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: full-flow.spec.ts >> 🚗 LIGA Quotation - E2E Full Flow >> 1️⃣ Login com Admin e Acessar Dashboard
- Location: e2e\full-flow.spec.ts:13:3

# Error details

```
Error: expect(page).toHaveTitle(expected) failed

Expected pattern: /LIGA/
Received string:  "Liga Quotation - Sistema de Cotações"
Timeout: 5000ms

Call log:
  - Expect "toHaveTitle" with timeout 5000ms
    14 × locator resolved to <html lang="pt-BR" class="scroll-smooth">…</html>
       - unexpected value "Liga Quotation - Sistema de Cotações"

```

```yaml
- img "LIGA"
- paragraph: Sistema de Cotações Profissional
- text: Email
- textbox "seu@email.com" [required]
- text: Senha
- textbox "••••••••" [required]
- button
- button "Entrar"
- paragraph: Teste com as credenciais do Supabase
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
> 15  |     await expect(page).toHaveTitle(/LIGA/);
      |                        ^ Error: expect(page).toHaveTitle(expected) failed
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
```