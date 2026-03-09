/**
 * Sistema de Preservação de Parâmetros UTM
 * Preserva todos os parâmetros de query string (incluindo UTM) em redirecionamentos
 */

// Função global para preservar parâmetros UTM em todos os redirecionamentos
function preserveUtmParams(element) {
    const currentParams = new URLSearchParams(window.location.search);
    const targetUrl = element.href;
    
    if (currentParams.toString()) {
        const separator = targetUrl.includes('?') ? '&' : '?';
        element.href = targetUrl + separator + currentParams.toString();
    }
}

// Função para redirecionamento com preservação de parâmetros
function redirectWithUtmParams(targetUrl) {
    // Se o targetUrl já contém parâmetros, pegamos apenas a base
    const urlParts = targetUrl.split('?');
    const baseUrl = urlParts[0];
    
    const currentParams = new URLSearchParams(window.location.search);
    const finalUrl = currentParams.toString() ? 
        baseUrl + '?' + currentParams.toString() : 
        targetUrl;
        
    window.location.href = finalUrl;
}

// Função para adicionar parâmetros UTM a um URL
function addUtmParamsToUrl(url) {
    const currentParams = new URLSearchParams(window.location.search);
    if (currentParams.toString()) {
        const separator = url.includes('?') ? '&' : '?';
        return url + separator + currentParams.toString();
    }
    return url;
}

// Auto-aplicar preservação de UTM em todos os links do funil
document.addEventListener('DOMContentLoaded', function() {
    // Aplicar preservação automática em links específicos do funil
    const funnelLinks = document.querySelectorAll('a[href*="inscricao"], a[href*="validar-dados"], a[href*="endereco"], a[href*="questionario"], a[href*="polo"], a[href*="resumo"], a[href*="concluido"]');
    
    funnelLinks.forEach(link => {
        if (!link.onclick) {
            link.addEventListener('click', function(e) {
                preserveUtmParams(this);
            });
        }
    });
});

// Removido: bloco de rastreamento de visitas

