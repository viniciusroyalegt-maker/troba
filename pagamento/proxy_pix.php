<?php
header('Content-Type: application/json');

// Captura os parâmetros da URL
$nome = $_GET['nome'] ?? '';
$cpf = $_GET['cpf'] ?? '';

// Formata o payload
$payload = json_encode([
    "nome" => $nome,
    "cpf" => $cpf,
    "valor" => "54.97",
    "descricao" => "FRONT",
    "utm" => "P455"
]);

// Inicia a requisição para o gateway
$ch = curl_init("https://seupedidorastreado.site/api/v1/generate-pix5.php");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "Content-Type: application/json",
    "Apikey: tor_1807326100"
]);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);

$response = curl_exec($ch);
curl_close($ch);

// Retorna a resposta original da API
echo $response;
