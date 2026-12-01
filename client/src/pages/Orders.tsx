import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Message } from 'primereact/message';
import OrderService from '@/services/order-service';
import AddressService from '@/services/address-service';
import { paymentLabel } from '@/utils/payment';
import type { FormMessage, IAddress, IOrder } from '@/commons/types';
import './CartPage.css';

type OrderItem = IOrder['items'][number];

function Orders()
{
    const location = useLocation();
    // o checkout navega para cá com { justOrdered: true } para exibir a confirmação
    const justOrdered = Boolean( location.state?.justOrdered );

    const [orders, setOrders] = useState<IOrder[]>( [] );
    const [addresses, setAddresses] = useState<IAddress[]>( [] );
    const [loading, setLoading] = useState<boolean>( true );
    const [message, setMessage] = useState<FormMessage | null>( null );

    useEffect( () =>
    {
        const load = async () =>
        {
            const [ordersResponse, addressesResponse] = await Promise.all( [
                OrderService.findAll(),
                AddressService.findAll()
            ] );
            if ( ordersResponse.success === true )
            {
                setOrders( ordersResponse.data as IOrder[] );
            }
            else
            {
                setMessage( { severity: 'error', text: ordersResponse.message ?? 'Erro ao carregar os pedidos.' } );
            }
            if ( addressesResponse.success === true )
            {
                setAddresses( addressesResponse.data as IAddress[] );
            }
            setLoading( false );
        };
        load();
    }, [] );

    const addressText = ( addressId: number ): string =>
    {
        const address = addresses.find( ( item ) => item.id === addressId );
        if ( !address )
        {
            return `Endereço #${addressId}`;
        }
        return `${address.street}, ${address.number} - ${address.city}/${address.state}`;
    };

    return (
        <div className="container my-5 cart-container">
            <h1 className="text-center mb-4 cart-title">Meus Pedidos</h1>

            {justOrdered && (
                <Message className="mb-3 w-full" severity="success" text="Pedido realizado com sucesso!" />
            )}
            {message && <Message className="mb-3 w-full" severity={message.severity} text={message.text} />}

            {loading && <p className="text-center">Carregando pedidos...</p>}
            {!loading && orders.length === 0 && (
                <div className="text-center">
                    <p>Você ainda não fez nenhum pedido. <Link to="/">Ver produtos</Link>.</p>
                </div>
            )}

            {orders.map( ( order ) => (
                <Card
                    key={order.id}
                    title={`Pedido #${order.id}`}
                    subTitle={new Date( order.data ).toLocaleString( 'pt-BR' )}
                    className="mb-3"
                >
                    <DataTable value={order.items} dataKey="productId" className="cart-items">
                        <Column header="Produto" field="productName" />
                        <Column header="Qtd." field="quantity" align="center" />
                        <Column header="Preço" align="right" body={( item: OrderItem ) => `R$ ${item.price.toFixed( 2 )}`} />
                        <Column header="Total" align="right" body={( item: OrderItem ) => `R$ ${( item.price * item.quantity ).toFixed( 2 )}`} />
                    </DataTable>
                    <ul className="summary-list mt-3">
                        <li>
                            <span>Pagamento:</span>
                            <span>{paymentLabel( order.paymentMethod )}</span>
                        </li>
                        <li>
                            <span>Entrega em:</span>
                            <span>{addressText( order.addressId )}</span>
                        </li>
                        <li>
                            <span>Subtotal:</span>
                            <span>R$ {order.subtotal.toFixed( 2 )}</span>
                        </li>
                        <li>
                            <span>Frete:</span>
                            <span>R$ {order.shipping.toFixed( 2 )}</span>
                        </li>
                        <li className="total">
                            <strong>Total:</strong>
                            <strong>R$ {order.total.toFixed( 2 )}</strong>
                        </li>
                    </ul>
                </Card>
            ) )}
        </div>
    );
}

export default Orders;
