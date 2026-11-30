import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import FormField from '@/components/FormField';
import AuthService from '@/services/auth-service';
import { useAuth } from '@/context/hooks/use-auth';
import type { AuthenticationResponse, FormMessage, IUserLogin } from '@/commons/types';
import './Form.css';

function Login() {
  const { control, handleSubmit, formState: { isSubmitting } } =
    useForm<IUserLogin>({ defaultValues: { username: '', password: '' } });
  const [message, setMessage] = useState<FormMessage | null>(null);

  const { handleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname ?? '/';

  const onSubmit = async (credentials: IUserLogin) => {
    setMessage(null);
    const response = await AuthService.login(credentials);
    if (response.success === true) {
      handleLogin(response.data as AuthenticationResponse);
      navigate(from, { replace: true });
    } else {
      setMessage({ severity: 'error', text: response.message ?? 'Falha ao efetuar login.' });
    }
  };

  return (
    <div className="form-container">
      <h2>Login</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Controller
          name="username"
          control={control}
          rules={{ required: 'Usuário é obrigatório' }}
          render={({ field, fieldState }) => (
            <FormField id="username" label="Usuário:" type="text"
              value={field.value} onChange={field.onChange}
              error={fieldState.error?.message} />
          )}
        />
        <Controller
          name="password"
          control={control}
          rules={{ required: 'Senha é obrigatória' }}
          render={({ field, fieldState }) => (
            <FormField id="password" label="Senha:" type="password"
              value={field.value} onChange={field.onChange}
              error={fieldState.error?.message} />
          )}
        />
        <Button type="submit" label="Entrar" className="w-full"
          loading={isSubmitting} />
      </form>
      {message && <Message className="form-message" severity={message.severity} text={message.text} />}
      <p>Não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
    </div>
  );
}

export default Login;