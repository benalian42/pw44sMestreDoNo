import type { IApiError, IResponse } from "@/commons/types";
import { api } from "@/lib/axios";

// resposta do servidor: valor do frete e se ele é uma estimativa (API de CEP sem coordenadas)
export interface IShippingQuote
{
    value: number;
    distanceKm?: number | null;
    estimated: boolean;
}

const shippingURL = "/shipping/quote";

// o cálculo é feito pelo servidor; o mesmo cálculo é refeito ao criar o pedido
const quote = async ( addressId: number ): Promise<IResponse> =>
{
    let response = {} as IResponse;
    try
    {
        const data = await api.get<IShippingQuote>( shippingURL, { params: { addressId } } );
        response = {
            status: data.status,
            success: true,
            message: "Frete calculado",
            data: data.data
        };
    }
    catch ( err: any )
    {
        response = {
            status: err.response?.status,
            success: false,
            message: "Não foi possível calcular o frete",
            data: err.response?.data as IApiError | undefined
        };
    }
    return response;
}

const ShippingService = { quote };
export default ShippingService;
