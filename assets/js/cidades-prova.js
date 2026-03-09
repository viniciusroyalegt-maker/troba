window.CIDADES_PROVA = {
    "AM": ["Manaus"],
    "BA": ["Salvador"],
    "CE": ["Fortaleza"],
    "DF": ["Brasília"],
    "ES": ["Vila Velha"],
    "MA": ["São Luís"],
    "MS": ["Ladário"],
    "PA": ["Belém"],
    "PE": ["Olinda"],
    "RJ": ["Rio de Janeiro", "Angra dos Reis", "Nova Friburgo", "São Pedro da Aldeia"],
    "RN": ["Natal"],
    "RS": ["Rio Grande", "Porto Alegre"],
    "SC": ["Florianópolis"],
    "SP": ["São Paulo", "Santos"]
};

window.CIDADE_UTILS = {
    determinarCidadeProva: function(cidade, uf) {
        if (!window.CIDADES_PROVA || !window.CIDADES_PROVA[uf]) return null;
        const cidadesEstado = window.CIDADES_PROVA[uf];
        
        // Se a cidade do candidato for uma cidade de prova, retorna ela mesma
        const cidadeNormalizada = cidade.toUpperCase().trim();
        const cidadeProva = cidadesEstado.find(c => c.toUpperCase().trim() === cidadeNormalizada);
        
        if (cidadeProva) return cidadeProva;
        
        // Caso contrário, retorna a primeira cidade de prova do estado (simplificação)
        return cidadesEstado[0];
    }
};
