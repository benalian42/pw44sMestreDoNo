package br.edu.utfpr.pb.pw44s.server.model;

/**
 * Formas de pagamento aceitas ao finalizar um pedido.
 * No JSON é enviada/recebida como texto, por exemplo: "PIX".
 */
public enum PaymentMethod {
    CREDIT_CARD,
    DEBIT_CARD,
    PIX,
    BOLETO
}
