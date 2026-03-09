# NITRO PAGAMENTOS HUB - Integração Completa PIX API

Este documento contém toda a estrutura necessária para integrar a API de PIX da Nitro Pagamentos em qualquer sistema. Ele foi projetado para ser "lido" por IAs ou desenvolvedores para uma implementação rápida.

---

## 1. Dependências (HTML)
Para exibir o QR Code visualmente, utilize a biblioteca `qrcode.js`:
```html
<script src="https://cdn.rawgit.com/davidshimjs/qrcodejs/gh-pages/qrcode.min.js"></script>
```

---

## 2. A Classe PixService (Core)
Copie e cole este código no seu arquivo `pix_service.js`:

```javascript
/**
 * PixService - Gerenciador de Integração Nitro Pagamentos Hub
 * Suporta: Geração de PIX, Consulta de Status e Formatação de Dados.
 */
class PixService {
    constructor(publicKey, privateKey) {
        this.publicKey = publicKey.trim();
        this.privateKey = privateKey.trim();
        this.baseUrl = 'https://api.nitropagamento.app';
    }

    getAuthHeader() {
        const credentials = btoa(`${this.publicKey}:${this.privateKey}`);
        return `Basic ${credentials}`;
    }

    /**
     * Formata CPF para o padrão XXX.XXX.XXX-XX (exigido/recomendado para PIX)
     */
    formatCPF(cpf) {
        cpf = cpf.replace(/\D/g, '');
        if (cpf.length !== 11) return cpf;
        return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }

    /**
     * Cria uma nova transação PIX
     * @param {Object} customerData - { name, email, cpf, phone }
     * @param {Object} productData - { title, price }
     */
    async createTransaction(customerData, productData) {
        // Parsing do valor (Aceita "40,00" ou 40.0)
        let amount;
        if (typeof productData.price === 'string') {
            const numericValue = productData.price.replace(/[^\d,]/g, '').replace(',', '.');
            amount = parseFloat(numericValue);
        } else {
            amount = productData.price;
        }

        const payload = {
            amount: amount,
            payment_method: "pix",
            description: productData.title || "Pagamento PIX",
            items: [
                {
                    title: productData.title || "Item PIX",
                    unitPrice: Math.round(amount * 100), // Centavos
                    quantity: 1,
                    tangible: false
                }
            ],
            customer: {
                name: customerData.name || customerData.NOME || "Cliente",
                email: customerData.email || customerData.EMAIL || "cliente@email.com",
                document: this.formatCPF(customerData.document || customerData.cpf || customerData.CPF || ""),
                phone: (customerData.phone || customerData.TELEFONE || "11999999999").replace(/\D/g, "")
            }
        };

        try {
            const response = await fetch(`${this.baseUrl}/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': this.getAuthHeader(),
                    'User-Agent': 'NitroHub/1.0'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || data.error || 'Erro na API');
            return data;
        } catch (error) {
            console.error('PixService Error:', error);
            throw error;
        }
    }

    /**
     * Consulta o status de uma transação pelo ID (PXB_...)
     */
    async getTransactionStatus(transactionId) {
        try {
            const response = await fetch(`${this.baseUrl}/transactions/${transactionId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': this.getAuthHeader()
                }
            });
            const data = await response.json();
            if (!response.ok) return null;
            return data;
        } catch (error) {
            console.error('PixService Status Error:', error);
            return null;
        }
    }
}
```

---

## 3. Exemplo de Implementação (Frontend)

### Passo A: Instanciar o Serviço
```javascript
const pixService = new PixService(
    'pk_live_P7tZi7H728K25f7nOh82UdkNkULmKIJO', 
    'sk_live_sN1OsqQgn4VqOtnJ9UTLKe49vPvXzxCS'
);
```

### Passo B: Gerar o PIX
```javascript
const customer = {
    name: "João Silva",
    cpf: "12345678900",
    email: "joao@email.com"
};

const product = {
    title: "Taxa de Inscrição Concurso 2026",
    price: "40,00" // Pode ser string ou número
};

pixService.createTransaction(customer, product)
    .then(response => {
        const pixCode = response.data.pix_code; // Código Copia e Cola
        const transactionId = response.data.id; // ID da transação (PXB_...)
        
        // Exibir na tela (exemplo)
        document.getElementById("pix-copia-cola").innerText = pixCode;
        
        // Gerar QR Code Visual
        new QRCode(document.getElementById("qrcode-container"), {
            text: pixCode,
            width: 200,
            height: 200
        });
        
        // Iniciar monitoramento de status
        iniciarMonitoramento(transactionId);
    });
```

### Passo C: Monitorar Pagamento (Polling)
```javascript
function iniciarMonitoramento(id) {
    const checkInterval = setInterval(async () => {
        const statusData = await pixService.getTransactionStatus(id);
        if (statusData && statusData.data.status === 'pago') {
            clearInterval(checkInterval);
            alert("Pagamento Confirmado!");
            window.location.href = "sucesso.html";
        }
    }, 5000); // Verifica a cada 5 segundos
}
```

---

## 4. Estrutura da Resposta da API (Referência)
A Nitro API retorna um objeto com esta estrutura básica:
```json
{
  "success": true,
  "data": {
    "id": "PXB_68E6C0A14DC3D_1759953057",
    "status": "pendente",
    "amount": 40.00,
    "pix_code": "00020126860014br.gov.bcb.pix25...",
    "customer": { "name": "João Silva", ... }
  }
}
```

---
**Backup Gerado em: 08/03/2026**
