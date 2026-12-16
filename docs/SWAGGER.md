# 🔌 API Documentation - Swagger/OpenAPI

## 📖 Visão Geral

A API do LIGA Quotation está completamente documentada usando **OpenAPI 3.0** (Swagger).

Existem 2 formas de acessar a documentação:

### 1. **Swagger UI (Recomendado)** 🎨
Acesse: `docs/swagger-ui.html`
- Interface interativa
- Teste endpoints diretamente
- Visualização de modelos
- Autenticação com JWT

### 2. **OpenAPI YAML** 📄
Arquivo: `docs/openapi.yaml`
- Especificação completa em YAML
- Compatível com ferramentas (Postman, Insomnia, etc.)
- Importável em qualquer cliente REST

---

## 🚀 Como Usar

### Localmente
```bash
# 1. Abra o arquivo HTML em um navegador
open docs/swagger-ui.html

# Ou use um servidor local
python -m http.server 8000
# Acesse: http://localhost:8000/docs/swagger-ui.html
```

### Em Produção
```
https://seu-dominio.com/api/docs/swagger-ui.html
```

---

## 🔐 Autenticação

### Obter JWT Token
```bash
POST /api/auth/login

{
  "email": "admin@liga.test",
  "password": "admin123"
}
```

### Usar Token
No Swagger UI:
1. Clique em "Authorize" (cadeado)
2. Cole o token JWT retornado
3. Use normalmente

Ou em cURL:
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/cotacoes/list
```

---

## 📋 Endpoints Principais

### Autenticação
- `POST /auth/login` - Login e obter JWT

### Cálculo
- `POST /calculate` - Calcula cotação com 26 regras

### Cotações
- `GET /cotacoes/list` - Lista cotações do usuário
- `POST /cotacoes/save` - Salva nova cotação
- `POST /cotacoes/archive` - Arquiva cotação
- `GET /cotacoes/vencendo` - Próximas a vencer

### FIPE
- `GET /fipe/marcas` - Lista marcas
- `GET /fipe/modelos` - Lista modelos por marca
- `GET /fipe/anos` - Lista anos
- `GET /fipe/valor` - Valor FIPE

### Admin (requer admin)
- `GET/POST /admin/usuarios` - CRUD usuários
- `GET/POST /admin/tabelas` - CRUD tabelas
- `GET/POST /admin/planos` - CRUD planos

### Notificações
- `GET /notificacoes` - Lista notificações
- `PUT /notificacoes` - Marca como lida
- `DELETE /notificacoes` - Deleta

---

## 💡 Exemplos de Uso

### 1. Fazer Login
```json
POST /api/auth/login
{
  "email": "vendedor@liga.test",
  "password": "vendedor123"
}

Response:
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "id": "uuid",
    "email": "vendedor@liga.test",
    "role": "vendedor"
  }
}
```

### 2. Calcular Cotação
```json
POST /api/calculate
Headers: Authorization: Bearer TOKEN

{
  "data": "2026-12-16",
  "uf": "SP",
  "tipo": "carro",
  "marca": "Hyundai",
  "modelo": "Creta Attitude 1.6",
  "ano_modelo": 2018,
  "valor_fipe_centavos": 7782900,
  "plano": "principal"
}

Response:
{
  "success": true,
  "resultado": {
    "planos": [
      {
        "plano": "principal",
        "mensalidade": 32905,
        "adesao": 24999,
        "participacao": 544803,
        "servicos": [...]
      }
    ],
    "valida_ate": "2026-12-23"
  }
}
```

### 3. Salvar Cotação
```json
POST /api/cotacoes/save
Headers: Authorization: Bearer TOKEN

{
  "marca": "Hyundai",
  "modelo": "Creta Attitude 1.6",
  "ano_modelo": 2018,
  "valor_fipe": 77829,
  "resultado": {...}
}

Response:
{
  "success": true,
  "cotacao_id": "uuid",
  "numero": 42
}
```

---

## 📊 Modelos de Dados

### User
```json
{
  "id": "uuid",
  "email": "usuario@liga.test",
  "role": "admin|gerente|vendedor",
  "nome": "Nome do Usuário",
  "telefone": "11999999999",
  "created_at": "2026-12-16T10:00:00Z"
}
```

### Cotacao
```json
{
  "id": "uuid",
  "numero": 42,
  "user_id": "uuid",
  "marca": "Hyundai",
  "modelo": "Creta Attitude 1.6",
  "ano_modelo": 2018,
  "valor_fipe": 77829,
  "entrada": {...},
  "resultado": {...},
  "data_calculo": "2026-12-16T10:00:00Z",
  "valida_ate": "2026-12-23",
  "arquivada": false,
  "criado_em": "2026-12-16T10:00:00Z"
}
```

### Plano
```json
{
  "plano": "essencial|principal|motocicleta",
  "mensalidade": 27505,
  "adesao": 24999,
  "participacao": 544803,
  "servicos": ["Reboque", "Guincho", "Assistência 24h", ...]
}
```

---

## 🔧 Integração com Ferramentas

### Postman
1. Abra Postman
2. `File` → `Import`
3. Escolha `Link`
4. Cole: `docs/openapi.yaml` (camininho local)
5. Import

### Insomnia
1. Abra Insomnia
2. `Create` → `Import`
3. Escolha a opção para OpenAPI/Swagger
4. Selecione `docs/openapi.yaml`
5. Import

### VSCode REST Client
```
@token = eyJhbGc...

GET http://localhost:3000/api/cotacoes/list
Authorization: Bearer @token

###

POST http://localhost:3000/api/calculate
Authorization: Bearer @token
Content-Type: application/json

{
  "data": "2026-12-16",
  ...
}
```

---

## ✅ Validações & Erros

### Status Codes
- `200` - OK
- `201` - Created
- `400` - Bad Request (dados inválidos)
- `401` - Unauthorized (não autenticado)
- `403` - Forbidden (sem permissão)
- `404` - Not Found
- `500` - Server Error

### Resposta de Erro
```json
{
  "success": false,
  "error": "Descrição do erro",
  "code": "ERROR_CODE"
}
```

---

## 🔄 Rate Limiting

Vercel implementa rate limiting automático:
- 60 requests/minute por IP
- 10 requests/second por IP

---

## 📚 Referências

- [OpenAPI 3.0 Spec](https://spec.openapis.org/oas/v3.0.3)
- [Swagger UI Docs](https://swagger.io/tools/swagger-ui/)
- [JWT Auth](https://jwt.io/)

---

## 🤝 Suporte

Para problemas com a API:
1. Consulte a documentação Swagger
2. Verifique os logs no Vercel
3. Entre em contato: gabrielleandrosantiago9@gmail.com

---

**Last Updated**: 2026-12-16  
**API Version**: 1.0.0  
**Status**: Production Ready ✅
