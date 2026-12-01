import type { PaymentMethod } from "@/commons/types";

// opções exibidas no Dropdown do checkout (value = valor do enum do servidor)
export const paymentOptions : { label: string; value: PaymentMethod }[] =
[
    { label: 'Cartão de crédito', value: 'CREDIT_CARD' },
    { label: 'Cartão de débito', value: 'DEBIT_CARD' },
    { label: 'Pix', value: 'PIX' },
    { label: 'Boleto', value: 'BOLETO' }
];

// converte o valor do enum no texto exibido ao usuário (usado na lista de pedidos)
export const paymentLabel = ( method: PaymentMethod ): string =>
{
    const option = paymentOptions.find( ( item ) => item.value === method );
    return option ? option.label : method;
}
