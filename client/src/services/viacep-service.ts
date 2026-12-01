import type { IResponse } from "@/commons/types";

export interface IViaCep {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

const lookup = async (zipCode: string): Promise<IResponse> => {
  const cleanZip = zipCode.replace(/\D/g, "");
  if (cleanZip.length !== 8)
    return { success: false, message: "O CEP deve ter 8 dígitos" };
  try {
    const response =
             await fetch(`https://viacep.com.br/ws/${cleanZip}/json/`);
    if (!response.ok) {
      return { success: false,
         status: response.status, message: "Falha ao consultar o CEP" };
    }
    const data: IViaCep = await response.json();
    if (Boolean(data.erro)) {
      return { success: false, 
        status: response.status, message: "CEP não encontrado" };
    }
    return { success: true, status: response.status, data };
  } catch {
    return { success: false, message: "Não foi possível consultar o CEP" };
  }
};

const ViaCepService = { lookup };
export default ViaCepService;