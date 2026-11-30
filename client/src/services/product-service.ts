import type { IResponse } from "@/commons/types";
import { api } from "@/lib/axios";

const productURL = "/products";

const findAll = async (): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.get(productURL);
    response = { status: 200, success: true, message: "Produtos carregados", data: data.data };
  } catch (err: any) {
    response = { status: err.response?.status, success: false,
      message: "Falha ao carregar produtos", data: err.response?.data };
  }
  return response;
};

const findById = async (id: number): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.get(`${productURL}/${id}`);
    response = { status: 200, success: true, message: "Produto carregado", data: data.data };
  } catch (err: any) {
    response = { status: err.response?.status, success: false,
      message: "Falha ao carregar produto", data: err.response?.data };
  }
  return response;
};

const ProductService = { findAll, findById };
export default ProductService;