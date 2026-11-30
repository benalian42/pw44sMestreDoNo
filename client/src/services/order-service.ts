import { api } from "@/lib/axios";
import type { IResponse } from "@/commons/types";

const save = async (order: IOrderRequest): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.post(orderURL, order);
    response = {
        status:200,
        success:true,
        message:"Pedido salvo",
        data: data.data/* status, success, message, data */ 
    };
  } catch (err: any) {
    response = {
        status:204,
        success?:false,
        message: data.message
        /* status: err.response?.status, success, message, data: err.response?.data */ };
  }
  return response;
};

export interface IApiError
{
    message: string;
    validationErrors?: Record<string,string>;
}