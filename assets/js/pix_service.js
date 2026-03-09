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
        if (!cpf) return "";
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

// Export for module systems or attach to window for simple script tags
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PixService;
} else {
    window.PixService = PixService;
}
