import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Message } from 'primereact/message';
import AddressForm from '@/components/AddressForm';
import AddressService from '@/services/address-service';
import type { FormMessage, IAddress } from '@/commons/types';
import './CartPage.css';

function Addresses()
{
    const [addresses, setAddresses] = useState<IAddress[]>( [] );
    const [message, setMessage] = useState<FormMessage | null>( null );

    const loadAddresses = async () =>
    {
        const response = await AddressService.findAll();
        if ( response.success === true )
        {
            setAddresses( response.data as IAddress[] );
        }
        else
        {
            setMessage( { severity: 'error', text: response.message ?? 'Erro ao carregar os endereços.' } );
        }
    };

    useEffect( () =>
    {
        loadAddresses();
    }, [] );

    return (
        <div className="container my-5 cart-container">
            <h1 className="text-center mb-4 cart-title">Meus Endereços</h1>
            {message && <Message className="mb-3 w-full" severity={message.severity} text={message.text} />}
            <div className="grid">
                <div className="col-12 lg:col-7">
                    <h3>Endereços cadastrados</h3>
                    <DataTable value={addresses} dataKey="id" className="cart-items" emptyMessage="Nenhum endereço cadastrado.">
                        <Column header="Endereço" body={( address: IAddress ) => `${address.street}, ${address.number}${address.complement ? ' - ' + address.complement : ''}`} />
                        <Column header="Bairro" field="neighborhood" />
                        <Column header="Cidade/UF" body={( address: IAddress ) => `${address.city}/${address.state}`} />
                        <Column header="CEP" field="zipCode" />
                    </DataTable>
                </div>
                <div className="col-12 lg:col-5">
                    <h3>Novo endereço</h3>
                    <AddressForm onSaved={loadAddresses} />
                </div>
            </div>
        </div>
    );
}

export default Addresses;
