class PixService {
    constructor(authorization, storeCode) {
        this.authorization = authorization;
        this.storeCode = storeCode;
        this.baseUrl = 'https://checkout.mangofy.com.br/api/v1/payment';
    }

    /**
     * Cria uma nova transação PIX na MangoFy
     */
    async createTransaction(customerData, productData, postbackUrl = null) {
        const amount = typeof productData.price === 'string'
            ? parseInt(productData.price.replace(/\D/g, ''))
            : parseInt(productData.price);

        const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://concursoinss.sbs';
        const hostname = typeof window !== 'undefined' ? window.location.hostname.replace(/\./g, '_') : 'default';
        
        const payload = {
            store_code: this.storeCode,
            external_code: `${hostname}_${Date.now()}`,
            payment_method: "pix",
            payment_format: "regular",
            installments: 1, 
            payment_amount: amount,
            shipping_amount: 0,
            postback_url: postbackUrl || `${currentOrigin}/api/postback`, 
            items: [
                {
                    code: "inscricao",
                    name: productData.title,
                    amount: amount,
                    total: amount
                }
            ],
            customer: {
                email: customerData.email,
                name: customerData.name,
                document: customerData.cpf.replace(/\D/g, ''),
                phone: customerData.phone.replace(/\D/g, ''),
                ip: "127.0.0.1"
            },
            pix: {
                expires_in_days: 1
            },
            shipping: {
                street: customerData.address.street,
                street_number: customerData.address.number,
                complement: customerData.address.complement || '',
                neighborhood: customerData.address.neighborhood,
                city: customerData.address.city,
                state: customerData.address.state,
                zip_code: customerData.address.cep.replace(/\D/g, ''),
                country: "BR"
            }
        };

        try {
            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': this.authorization,
                    'Store-Code': this.storeCode
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Erro na API');
            return data;
        } catch (error) {
            console.error('PixService Error:', error);
            throw error;
        }
    }

    /**
     * Placeholder para consulta de status (Mangofy utiliza postback por padrão)
     */
    async getTransactionStatus(transactionId) {
        console.warn('getTransactionStatus não implementado para Mangofy. Use Webhooks/Postback.');
        return null;
    }

    /**
     * Placeholder para consulta de resumo (Mangofy utiliza postback por padrão)
     */
    async getTransactionSummary(transactionId) {
        console.warn('getTransactionSummary não implementado para Mangofy. Use Webhooks/Postback.');
        return null;
    }
}

// Export for module systems or attach to window for simple script tags
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PixService;
} else {
    window.PixService = PixService;
}
