import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import FormField from '../components/FormField';
import { getUsers } from '../utils/users';
import type { FormMessage } from '../types';
import './Form.css';

interface LoginForm {
  email: string;
  password: string;
}

type LoginErrors = Partial<Record<keyof LoginForm, string>>;

function Login() {
  const [formData, setFormData] = useState<LoginForm>({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState<LoginErrors>({});
  const [message, setMessage] = useState<FormMessage | null>(null);

  const handleOnChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const validate = () => {
    const newErrors: LoginErrors = {};
    if (!formData.email) {
      newErrors.email = 'E-mail é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'E-mail inválido';
    }
    if (!formData.password) {
      newErrors.password = 'Senha é obrigatória';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validaEnvio = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);
    if (validate()) {
      const user = getUsers().find(
        (u) => u.email === formData.email && u.password === formData.password
      );

      if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        setMessage({ severity: 'success', text: 'Login bem-sucedido!' });
      } else {
        setMessage({ severity: 'error', text: 'E-mail ou senha inválidos.' });
      }
    }
  };

  return (
    <div className="form-container">
      <h2>Login</h2>
      <form onSubmit={validaEnvio}>
        <FormField id="email" label="E-mails:" type="email" value={formData.email} onChange={handleOnChange} error={errors.email} />
        <FormField id="password" label="Senha:" type="password" value={formData.password} onChange={handleOnChange} error={errors.password} />
        <Button type="submit" label="Entrar" className="w-full" />
      </form>
      {message && <Message className="form-message" severity={message.severity} text={message.text} />}
    </div>
  );
}

export default Login;
