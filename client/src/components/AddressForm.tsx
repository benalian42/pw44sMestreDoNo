import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "primereact/button";
import { Message } from "primereact/message";
import FormField from "./FormField";
import AddressService from "@/services/address-service";
import ViaCepService from "@/services/viacep-service";
import type { IViaCep } from "@/services/viacep-service";
import type { FormMessage, IAddress } from "@/commons/types";
import { maskCep } from "@/utils/masks";
import "@/pages/Form.css";

const emptyAddress : IAddress = 
{
    street: '',
    number: '',
    zipCode: '',
    neighborhood: '',
    city:'',state:'',complement:''
}

interface AddressFormProps {
  onSaved?: (address: IAddress) => void;
}

function AddressForm({ onSaved }: AddressFormProps) {
  
  const [message, setMessage] = useState<FormMessage | null>(null);

  const [searching, setSearching] = useState<boolean>(false);

  const { control, handleSubmit, reset, setValue, setError, clearErrors,
          formState: { isSubmitting } } =
           useForm<IAddress>({ defaultValues: emptyAddress });

  const lookupCep = async (zip: string) => {
      if (zip.replace(/\D/g, "").length !== 8) return;
      setSearching(true);
      const response = await ViaCepService.lookup(zip);
      if (response.success === true) {
      const via = response.data as IViaCep;
      setValue("street", via.logradouro);
      setValue("neighborhood", via.bairro);
      setValue("city", via.localidade);
      setValue("state", via.uf);
      clearErrors("zipCode");
      } else {
      setError("zipCode", { message: response.message });
      }
      setSearching(false);
  };

  const onSubmit = async (data: IAddress) => {
      setMessage(null);
      const response = await AddressService.save(data);
      if (response.success === true) {
      setMessage({ severity: 'success', text: 'Endereço salvo!' });
      reset(emptyAddress);
      onSaved?.(response.data as IAddress);
      } else {
      setMessage({ severity: 'error', text: response.message ?? 'Erro ao salvar o endereço.' });
      }
  };

  return <div className="form-container">
            <form onSubmit={handleSubmit(onSubmit)}>
            <Controller name="zipCode" control={control}
            rules={{
                required: 'CEP é obrigatório',
                pattern: { value: /^\d{5}-\d{3}$/, message: 'CEP deve ter o formato 00000-000' },
            }}
            render={({ field, fieldState }) => (
                <FormField id="zipCode" label="CEP:" type="text"
                value={field.value} onChange={(e) => field.onChange(maskCep(e.target.value))}
                onBlur={() => { field.onBlur(); lookupCep(field.value); }}
                error={fieldState.error?.message} />
            )} />
            <Controller name="street" control={control}
            rules={{ required: 'Rua é obrigatória' }}
            render={({ field, fieldState }) => (
                <FormField id="street" label="Rua:" type="text"
                value={field.value} onChange={field.onChange}
                error={fieldState.error?.message} />
            )} />
            <Controller name="number" control={control}
            rules={{ required: 'Número é obrigatório' }}
            render={({ field, fieldState }) => (
                <FormField id="number" label="Número:" type="text"
                value={field.value} onChange={field.onChange}
                error={fieldState.error?.message} />
            )} />
            <Controller name="complement" control={control}
            render={({ field, fieldState }) => (
                <FormField id="complement" label="Complemento:" type="text"
                value={field.value ?? ''} onChange={field.onChange}
                error={fieldState.error?.message} />
            )} />
            <Controller name="neighborhood" control={control}
            rules={{ required: 'Bairro é obrigatório' }}
            render={({ field, fieldState }) => (
                <FormField id="neighborhood" label="Bairro:" type="text"
                value={field.value} onChange={field.onChange}
                error={fieldState.error?.message} />
            )} />
            <Controller name="city" control={control}
            rules={{ required: 'Cidade é obrigatória' }}
            render={({ field, fieldState }) => (
                <FormField id="city" label="Cidade:" type="text"
                value={field.value} onChange={field.onChange}
                error={fieldState.error?.message} />
            )} />
            <Controller name="state" control={control}
            rules={{
                required: 'UF é obrigatória',
                maxLength: { value: 2, message: 'Use a sigla com 2 letras' },
            }}
            render={({ field, fieldState }) => (
                <FormField id="state" label="UF:" type="text"
                value={field.value} onChange={field.onChange}
                error={fieldState.error?.message} />
            )} />
            <Button type="submit" label="Salvar endereço" className="w-full"
            loading={isSubmitting} disabled={searching} />
            </form>
            {message && <Message className="form-message" severity={message.severity} text={message.text} />}
        </div>   
        
    
}

export default AddressForm;