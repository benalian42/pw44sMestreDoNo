import type { IApiError, IOrder, IOrderRequest, IResponse } from "@/commons/types";
import { api } from "@/lib/axios";

const orderURL = "/orders";

const save = async (order: IOrderRequest): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.post<IOrder>(orderURL, order);
    response = {
      status: data.status,
      success: true,
      message: "Pedido finalizado com sucesso!",
      data: data.data,
    };
  } catch (err: any) {
    response = {
      status: err.response?.status,
      success: false,
      message: "Falha ao finalizar o pedido",
      data: err.response?.data as IApiError | undefined,
    };
  }
  return response;
};

const findAll = async (): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.get<IOrder[]>(orderURL);
    response = { status: data.status, success: true, message: "Pedidos carregados", data: data.data };
  } catch (err: any) {
    response = { status: err.response?.status, success: false,
      message: "Falha ao carregar pedidos", data: err.response?.data };
  }
  return response;
};

const findById = async (id: number): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.get<IOrder>(`${orderURL}/${id}`);
    response = { status: data.status, success: true, message: "Pedido carregado", data: data.data };
  } catch (err: any) {
    response = { status: err.response?.status, success: false,
      message: "Falha ao carregar pedido", data: err.response?.data };
  }
  return response;
};

const OrderService = { save, findAll, findById };
export default OrderService;