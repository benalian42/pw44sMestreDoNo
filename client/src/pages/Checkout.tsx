import { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import { Message } from 'primereact/message';
import AddressForm from '@/components/AddressForm';
import AddressService from '@/services/address-service';
import OrderService from '@/services/order-service';
import ShippingService from '@/services/shipping-service';
import type { IShippingQuote } from '@/services/shipping-service';
import cart from '@/utils/cart';
import { paymentOptions } from '@/utils/payment';
import type { CartItem, FormMessage, IAddress, IApiError, IOrderRequest, PaymentMethod } from '@/commons/types';
import './CartPage.css';

function Checkout()
{
    const navigate = useNavigate();

    // "foto" do carrinho no momento em que a página abre (nesta tela ele não muda)
    const [cartItems] = useState<CartItem[]>( () => [...cart.get()] );

    const [addresses, setAddresses] = useState<IAddress[]>( [] );
    const [addressId, setAddressId] = useState<number | null>( null );
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>( null );
    const [shipping, setShipping] = useState<IShippingQuote | null>( null );
    const [shippingFailed, setShippingFailed] = useState<boolean>( false );
    const [dialogVisible, setDialogVisible] = useState<boolean>( false );
    const [loading, setLoading] = useState<boolean>( true );
    const [sending, setSending] = useState<boolean>( false );
    const [message, setMessage] = useState<FormMessage | null>( null );

    // busca os endereços do usuário; selectId escolhe um endereço (ex.: o recém-criado)
    const loadAddresses = async ( selectId?: number ) =>
    {
        const response = await AddressService.findAll();
        if ( response.success === true )
        {
            const list = response.data as IAddress[];
            setAddresses( list );
            if ( selectId !== undefined )
            {
                setAddressId( selectId );
            }
            else
            {
                // mantém a escolha atual; se não houver, seleciona o primeiro da lista
                setAddressId( ( current ) => current ?? list[0]?.id ?? null );
            }
        }
        else
        {
            setMessage( { severity: 'error', text: response.message ?? 'Erro ao carregar os endereços.' } );
        }
        setLoading( false );
    };

    useEffect( () =>
    {
        loadAddresses();
    }, [] );

    // pede ao servidor o frete do endereço escolhido sempre que ele muda
    useEffect( () =>
    {
        let cancelled = false;
        setShipping( null );
        setShippingFailed( false );
        if ( addressId !== null )
        {
            ShippingService.quote( addressId ).then( ( response ) =>
            {
                // ignora a resposta se o usuário já trocou de endereço
                if ( cancelled )
                {
                    return;
                }
                if ( response.success === true )
                {
                    setShipping( response.data as IShippingQuote );
                }
                else
                {
                    setShippingFailed( true );
                }
            } );
        }
        return () =>
        {
            cancelled = true;
        };
    }, [addressId] );

    const handleAddressSaved = async ( address: IAddress ) =>
    {
        setDialogVisible( false );
        await loadAddresses( address.id );
    };

    const handleConfirm = async () =>
    {
        if ( addressId === null || paymentMethod === null || shipping === null )
        {
            return;
        }
        setSending( true );
        setMessage( null );
        // preço dos itens e frete não são enviados: o servidor usa o preço do banco e calcula o frete
        const order : IOrderRequest =
        {
            addressId,
            paymentMethod,
            items: cartItems.map( ( item ) => ( { productId: item.id, quantity: item.quantity } ) )
        };
        const response = await OrderService.save( order );
        if ( response.success === true )
        {
            cart.clear();
            navigate( '/pedidos', { state: { justOrdered: true } } );
        }
        else
        {
            const apiError = response.data as IApiError | undefined;
            const details = apiError?.validationErrors
                ? Object.values( apiError.validationErrors ).join( ' | ' )
                : '';
            let text = response.message ?? 'Erro ao finalizar o pedido.';
            if ( response.status === 401 || response.status === 403 )
            {
                text = 'Sessão expirada. Faça login novamente.';
            }
            else if ( details )
            {
                text = `${text}: ${details}`;
            }
            setMessage( { severity: 'error', text } );
            setSending( false );
        }
    };

    // carrinho vazio: não há o que finalizar
    if ( cartItems.length === 0 )
    {
        return <Navigate to="/carrinho" replace />;
    }

    const subtotal = cartItems.reduce( ( total, item ) => total + item.price * item.quantity, 0 );
    const shippingValue = shipping ? shipping.value : 0;
    const total = subtotal + shippingValue;
    const canConfirm = addressId !== null && paymentMethod !== null && shipping !== null && !sending;

    const addressOptions = addresses.map( ( address ) => (
        {
            label: `${address.street}, ${address.number} - ${address.city}/${address.state} (CEP ${address.zipCode})`,
            value: address.id
        }
    ) );

    return (
        <div className="container my-5 cart-container">
            <h1 className="text-center mb-4 cart-title">Finalizar Compra</h1>
            <div className="grid">
                <div className="col-12 lg:col-8">
                    <Card title="1. Endereço de entrega" className="mb-3">
                        {loading && <p>Carregando endereços...</p>}
                        {!loading && addresses.length === 0 && (
                            <p>Você ainda não tem endereço cadastrado. Cadastre um para continuar.</p>
                        )}
                        {addresses.length > 0 && (
                            <Dropdown
                                value={addressId}
                                options={addressOptions}
                                onChange={( e ) => setAddressId( e.value )}
                                placeholder="Selecione o endereço"
                                className="w-full"
                            />
                        )}
                        <Button
                            label="Novo endereço"
                            icon="pi pi-plus"
                            className="mt-3"
                            onClick={() => setDialogVisible( true )}
                        />
                    </Card>

                    <Card title="2. Forma de pagamento" className="mb-3">
                        <Dropdown
                            value={paymentMethod}
                            options={paymentOptions}
                            onChange={( e ) => setPaymentMethod( e.value )}
                            placeholder="Selecione a forma de pagamento"
                            className="w-full"
                        />
                    </Card>

                    <Card title="3. Itens do pedido">
                        <ul className="summary-list">
                            {cartItems.map( ( item ) => (
                                <li key={item.id}>
                                    <span>{item.quantity}x {item.name}</span>
                                    <span>R$ {( item.price * item.quantity ).toFixed( 2 )}</span>
                                </li>
                            ) )}
                        </ul>
                    </Card>
                </div>

                <div className="col-12 lg:col-4">
                    <Card className="cart-summary" title="Resumo da Compra">
                        <ul className="summary-list">
                            <li>
                                <span>Subtotal:</span>
                                <span>R$ {subtotal.toFixed( 2 )}</span>
                            </li>
                            <li>
                                <span>Frete:</span>
                                <span>
                                    {addressId === null && 'Escolha um endereço'}
                                    {addressId !== null && shipping === null && !shippingFailed && 'Calculando...'}
                                    {shippingFailed && 'Indisponível'}
                                    {shipping !== null && `R$ ${shipping.value.toFixed( 2 )}`}
                                </span>
                            </li>
                            <li className="total">
                                <strong>Total:</strong>
                                <strong>R$ {total.toFixed( 2 )}</strong>
                            </li>
                        </ul>
                        {shippingFailed && (
                            <small className="block mt-2 p-error">Não foi possível calcular o frete. Tente escolher o endereço novamente.</small>
                        )}
                        {shipping !== null && (
                            <small className="block mt-2">
                                {shipping.estimated
                                    ? 'Valor estimado (não foi possível localizar o CEP na API).'
                                    : `Distância aproximada: ${shipping.distanceKm} km.`}
                            </small>
                        )}
                        <div className="flex flex-column gap-2 mt-4">
                            <Button
                                label="Confirmar pedido"
                                icon="pi pi-check"
                                onClick={handleConfirm}
                                disabled={!canConfirm}
                                loading={sending}
                                className="checkout-button"
                            />
                            <Button
                                label="Voltar ao carrinho"
                                onClick={() => navigate( '/carrinho' )}
                                className="continue-shopping-button"
                            />
                        </div>
                        {message && <Message className="mt-3 w-full" severity={message.severity} text={message.text} />}
                    </Card>
                </div>
            </div>

            <Dialog
                header="Novo endereço"
                visible={dialogVisible}
                onHide={() => setDialogVisible( false )}
                style={{ width: '30rem' }}
            >
                <AddressForm onSaved={handleAddressSaved} />
            </Dialog>
        </div>
    );
}

export default Checkout;
