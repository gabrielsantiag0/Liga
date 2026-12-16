import { test, expect } from '@playwright/test';

test.describe('🚗 LIGA Quotation - E2E Full Flow', () => {
  const BASE_URL = 'http://localhost:3000';
  const ADMIN_EMAIL = 'admin@liga.test';
  const ADMIN_PASSWORD = 'admin123';

  test.beforeEach(async ({ page }) => {
    // Ir para a página inicial
    await page.goto(BASE_URL);
  });

  test('1️⃣ Login com Admin e Acessar Dashboard', async ({ page }) => {
    // Verificar se está na página de login
    await expect(page).toHaveTitle(/LIGA/);

    // Preencher credenciais
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);

    // Clicar em login
    await page.click('button:has-text("Entrar")');

    // Esperar redirecionamento para dashboard
    await page.waitForURL('**/dashboard');
    await expect(page).toHaveURL(/\/dashboard/);

    // Verificar que dashboard carregou
    await expect(page.locator('text=Dashboard')).toBeVisible({ timeout: 5000 });
  });

  test('2️⃣ Criar Nova Cotação P01 (Hyundai Creta)', async ({ page }) => {
    // Login primeiro
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Entrar")');
    await page.waitForURL('**/dashboard');

    // Ir para página de cotação
    await page.goto(`${BASE_URL}/cotacao`);

    // Preencher dados do veículo
    await page.fill('input[placeholder*="Marca"]', 'Hyundai');
    await page.waitForSelector('text=Hyundai');
    await page.click('text=Hyundai');

    // Selecionar modelo
    await page.fill('input[placeholder*="Modelo"]', 'Creta');
    await page.waitForSelector('text=Creta Attitude');
    await page.click('text=Creta Attitude');

    // Preencher ano
    await page.fill('input[placeholder*="Ano"]', '2018');

    // Preencher UF
    await page.fill('input[placeholder*="SP"], select', 'SP');

    // Preencher valor FIPE
    await page.fill('input[placeholder*="FIPE"], input[type="number"]', '77829');

    // Clicar em calcular
    await page.click('button:has-text("Calcular")');

    // Esperar resultado
    await page.waitForSelector('text=Essencial', { timeout: 10000 });
    await expect(page.locator('text=Essencial')).toBeVisible();
  });

  test('3️⃣ Verificar Valores dos Planos (P01)', async ({ page }) => {
    // Login e ir para cotação
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Entrar")');
    await page.goto(`${BASE_URL}/cotacao`);

    // Preencher dados P01
    await page.fill('input[placeholder*="Marca"]', 'Hyundai');
    await page.click('text=Hyundai');
    await page.fill('input[placeholder*="Modelo"]', 'Creta');
    await page.click('text=Creta Attitude');
    await page.fill('input[placeholder*="Ano"]', '2018');
    await page.fill('input[placeholder*="FIPE"]', '77829');

    // Calcular
    await page.click('button:has-text("Calcular")');
    await page.waitForSelector('text=R$', { timeout: 10000 });

    // Verificar valores esperados
    // Essencial: R$ 275,05
    const essencialText = await page.locator('text=Essencial').nth(0).textContent();
    expect(essencialText).toContain('275,05');

    // Principal: R$ 329,05
    const principalText = await page.locator('text=Principal').nth(0).textContent();
    expect(principalText).toContain('329,05');
  });

  test('4️⃣ Selecionar Plano e Enviar Proposta', async ({ page }) => {
    // Login e criar cotação
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Entrar")');
    await page.goto(`${BASE_URL}/cotacao`);

    // Preencher dados
    await page.fill('input[placeholder*="Marca"]', 'Hyundai');
    await page.click('text=Hyundai');
    await page.fill('input[placeholder*="Modelo"]', 'Creta');
    await page.click('text=Creta Attitude');
    await page.fill('input[placeholder*="Ano"]', '2018');
    await page.fill('input[placeholder*="FIPE"]', '77829');
    await page.click('button:has-text("Calcular")');

    // Esperar planos
    await page.waitForSelector('text=Essencial', { timeout: 10000 });

    // Selecionar plano Principal
    await page.click('button:has-text("Escolher"), text=Principal');

    // Enviar proposta
    await page.click('button:has-text("Enviar")');

    // Verificar sucesso
    await expect(page.locator('text=sucesso')).toBeVisible({ timeout: 5000 });
  });

  test('5️⃣ Visualizar Histórico de Cotações', async ({ page }) => {
    // Login
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Entrar")');
    await page.waitForURL('**/dashboard');

    // Ir para histórico
    await page.goto(`${BASE_URL}/historico`);

    // Verificar que histórico carregou
    await expect(page.locator('text=Histórico')).toBeVisible({ timeout: 5000 });

    // Verificar que temos cotações listadas
    await expect(page.locator('table, [role="grid"]')).toBeVisible();
  });

  test('6️⃣ Acessar Admin Panel', async ({ page }) => {
    // Login
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Entrar")');

    // Ir para admin
    await page.goto(`${BASE_URL}/admin`);

    // Verificar que temos abas do admin
    await expect(page.locator('text=Usuários')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Tabelas')).toBeVisible();
  });

  test('7️⃣ Visualizar Proposta Pública (sem login)', async ({ page }) => {
    // Ir direto para uma proposta sem login
    // Usar um UUID de exemplo (em produção seria uma proposta real)
    await page.goto(`${BASE_URL}/proposta/example-uuid`);

    // Verificar que a página carregou
    // (pode mostrar mensagem de cotação não encontrada, o que é ok)
    await page.waitForLoadState('networkidle');
  });

  test('8️⃣ Logout e Voltar para Login', async ({ page }) => {
    // Login
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Entrar")');
    await page.waitForURL('**/dashboard');

    // Clicar em logout
    await page.click('button:has-text("Sair")');

    // Verificar redirecionamento para login
    await page.waitForURL('**/login');
    await expect(page).toHaveURL(/\/login/);
  });

  test('9️⃣ Testar Responsividade (Mobile)', async ({ page }) => {
    // Configurar viewport móvel
    await page.setViewportSize({ width: 375, height: 667 });

    // Login
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Entrar")');
    await page.waitForURL('**/dashboard');

    // Verificar que dashboard está responsivo
    await expect(page.locator('text=Dashboard')).toBeVisible();

    // Ir para cotação
    await page.goto(`${BASE_URL}/cotacao`);

    // Verificar que inputs estão visíveis no mobile
    await expect(page.locator('input[placeholder*="Marca"]')).toBeVisible();
  });

  test('🔟 Validação de Erros e Tratamento', async ({ page }) => {
    // Login
    await page.fill('input[type="email"]', ADMIN_EMAIL);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Entrar")');

    // Ir para cotação
    await page.goto(`${BASE_URL}/cotacao`);

    // Tentar calcular sem preencher dados
    await page.click('button:has-text("Calcular")');

    // Deve aparecer mensagem de erro
    await expect(page.locator('text=obrigatório, erro, inválido', {
      exact: false
    })).toBeVisible({ timeout: 5000 });
  });
});
