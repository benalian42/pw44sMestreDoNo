import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import FormField from '@/components/FormField';
import AuthService from '@/services/auth-service';
import type { FormMessage, IApiError, IUserRegister } from '@/commons/types';
import './Form.css';

interface RegisterForm extends IUserRegister {
  confirmPassword: string;
}

const emptyForm: RegisterForm = {
  displayName: '',
  username: '',
  password: '',
  confirmPassword: '',
  email: ''
};

function Register() {
  const { control, handleSubmit, reset, formState: { isSubmitting } } =
    useForm<RegisterForm>({ defaultValues: emptyForm });
  const [message, setMessage] = useState<FormMessage | null>(null);
  const navigate = useNavigate();

  const onSubmit = async (data: RegisterForm) => {
    setMessage(null);
    const response = await AuthService.signup({
      displayName: data.displayName,
      username: data.username,
      password: data.password,
      email: data.email
    });
    if (response.success === true) {
      setMessage({ severity: 'success', text: 'Cadastro realizado! Redirecionando para o login...' });
      reset(emptyForm);
      setTimeout(() => navigate('/login'), 3100);
    } else {
      // o servidor devolve validationErrors (ex.: usuário ou e-mail já cadastrado)
      const apiError = response.data as IApiError | undefined;
      const details = apiError?.validationErrors
        ? Object.values(apiError.validationErrors).join(' | ')
        : '';
      const text = response.message ?? 'Erro ao cadastrar.';
      setMessage({ severity: 'error', text: details ? `${text}: ${details}` : text });
    }
  };

  return (
    <div className="form-container">
      <h2>Cadastro</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Controller name="displayName" control={control}
          rules={{
            required: 'Nome é obrigatório',
            minLength: { value: 4, message: 'Mínimo de 4 caracteres' },
            maxLength: { value: 50, message: 'Máximo de 50 caracteres' },
          }}
          render={({ field, fieldState }) => (
            <FormField id="displayName" label="Nome:" type="text"
              value={field.value} onChange={field.onChange}
              error={fieldState.error?.message} />
          )} />
        <Controller name="username" control={control}
          rules={{
            required: 'Usuário é obrigatório',
            minLength: { value: 4, message: 'Mínimo de 4 caracteres' },
            maxLength: { value: 50, message: 'Máximo de 50 caracteres' },
          }}
          render={({ field, fieldState }) => (
            <FormField id="username" label="Usuário:" type="text"
              value={field.value} onChange={field.onChange}
              error={fieldState.error?.message} />
          )} />
        <Controller name="email" control={control}
          rules={{
            required: 'E-mail é obrigatório',
            minLength: { value: 4, message: 'Mínimo de 4 caracteres' },
            maxLength: { value: 50, message: 'Máximo de 50 caracteres' },
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
              message: 'E-mail deve ter o formato seuemail@email',
            },
          }}
          render={({ field, fieldState }) => (
            <FormField id="email" label="E-mail:" type="text"
              value={field.value} onChange={field.onChange}
              error={fieldState.error?.message} />
          )} />
        <Controller name="password" control={control}
          rules={{
            required: 'Senha é obrigatória',
            minLength: { value: 6, message: 'Mínimo de 6 caracteres' },
            pattern: {
              value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*$/,
              message: 'A senha deve ter letra maiúscula, minúscula e número',
            },
          }}
          render={({ field, fieldState }) => (
            <FormField id="password" label="Senha:" type="password"
              value={field.value} onChange={field.onChange}
              error={fieldState.error?.message} />
          )} />
        <Controller name="confirmPassword" control={control}
          rules={{
            required: 'Confirmação de senha é obrigatória',
            validate: (value, formValues) =>
              value === formValues.password || 'As senhas não coincidem',
          }}
          render={({ field, fieldState }) => (
            <FormField id="confirmPassword" label="Confirmar Senha:" type="password"
              value={field.value} onChange={field.onChange}
              error={fieldState.error?.message} />
          )} />
        <Button type="submit" label="Cadastrar" className="w-full" loading={isSubmitting} />
      </form>
      {message && <Message className="form-message" severity={message.severity} text={message.text} />}
      <p>Já tem conta? <Link to="/login">Entrar</Link></p>
    </div>
  );
}

export default Register;