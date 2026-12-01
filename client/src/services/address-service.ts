import type { IApiError, IAddress, IResponse } from "@/commons/types";
import { api } from "@/lib/axios";

const addressURL = "/addresses";

const findAll = async (): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.get<IAddress[]>(addressURL);
    response = { status: data.status, success: true, message: "Endereços carregados", data: data.data };
  } catch (err: any) {
    response = { status: err.response?.status, success: false,
      message: "Falha ao carregar endereços", data: err.response?.data };
  }
  return response;
};

const save = async (address: IAddress): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.post<IAddress>(addressURL, address);
    response = { status: data.status, success: true, message: "Endereço salvo com sucesso!", data: data.data };
  } catch (err: any) {
    response = { status: err.response?.status, success: false,
      message: "Falha ao salvar endereço", data: err.response?.data as IApiError | undefined };
  }
  return response;
};

const AddressService = { findAll, save };
export default AddressService;