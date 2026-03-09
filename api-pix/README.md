# Módulo de Integração PIX - Bynet

Este módulo facilita a criação de pagamentos via PIX utilizando a API da Bynet. Ele encapsula a lógica de formatação de dados e chamada à API.

## Como Usar

### 1. Incluir o Script

Adicione o arquivo `pix_service.js` ao seu projeto e importe-o no seu HTML antes do seu script principal.

```html
<script src="path/to/pix_service.js"></script>
<script src="path/to/seu_script.js"></script>
```

### 2. Inicializar o Serviço

No seu script JavaScript, instancie a classe `PixService` com sua chave de API.

```javascript
const pixService = new PixService('SUA_CHAVE_DE_API_AQUI');
// Ex: '9d4fca61-482d-49ca-85c0-36cb7842b144'
```

### 3. Criar uma Transação

Chame o método `createTransaction` passando os dados do cliente e do produto.

```javascript
async function gerarPix() {
    const customerData = {
        name: "João da Silva",
        email: "joao@email.com",
        cpf: "123.456.789-00",
        phone: "(11) 99999-9999",
        address: {
            street: "Rua Exemplo",
            number: "123",
            complement: "Apto 1",
            neighborhood: "Centro",
            city: "São Paulo",
            state: "SP",
            cep: "01001-000"
        }
    };

    const productData = {
        title: "Nome do Produto",
        price: 3990 // Em centavos (R$ 39,90) ou string "R$ 39,90"
    };

    try {
        const result = await pixService.createTransaction(customerData, productData);
        
        if (result.data && result.data.qrCode) {
            const pixCode = result.data.qrCode;
            console.log("Código PIX:", pixCode);
            
            // Aqui você pode:
            // 1. Gerar o QR Code visual (usando qrcode.js)
            // 2. Exibir o código "Copia e Cola"
        }
    } catch (error) {
        alert("Erro: " + error.message);
    }
}
```

## Dependências

Este módulo não possui dependências externas para funcionar (apenas `fetch` nativo do navegador).
Para gerar a imagem do QR Code visualmente, recomenda-se usar a biblioteca `qrcode.js`.

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
```

## Exemplo de Geração de QR Code

```javascript
// Após obter o pixCode do serviço:
new QRCode(document.getElementById("qrcode-container"), {
    text: pixCode,
    width: 200,
    height: 200
});
```
