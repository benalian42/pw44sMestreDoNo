import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import FormField from '../components/FormField';
import { getUsers, saveUsers } from '../utils/users';
import type { FormMessage, StoredUser } from '@/commons/types';
import './Form.css';

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

type RegisterErrors = Partial<Record<keyof RegisterForm, string>>;

const emptyForm: RegisterForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

function Register() {
  const [formData, setFormData] = useState<RegisterForm>(emptyForm);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [message, setMessage] = useState<FormMessage | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const validate = () => {
    const newErrors: RegisterErrors = {};
    if (!formData.name) {
      newErrors.name = 'Nome é obrigatório';
    }
    if (!formData.email) {
      newErrors.email = 'E-mail é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'E-mail inválido';
    }
    if (!formData.password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (formData.password.length < 6) {
      newErrors.password = 'A senha deve ter pelo menos 6 caracteres';
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirmação de senha é obrigatória';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'As senhas não coincidem';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);
    if (validate()) {
      const users = getUsers();
      const newUser: StoredUser = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      };
      if (users.some(user => user.email === newUser.email)) {
        setMessage({ severity: 'error', text: 'E-mail já cadastrado.' });
        return;
      }
      users.push(newUser);
      saveUsers(users);
      setMessage({ severity: 'success', text: 'Cadastro realizado com sucesso!' });
      setFormData(emptyForm);
    }
  };

  return (
    <div className="form-container">
      <h2>Cadastro</h2>
      <form onSubmit={handleSubmit}>
        <FormField id="name" label="Nome:" type="text" value={formData.name} onChange={handleChange} error={errors.name} />
        <FormField id="email" label="E-mail:" type="email" value={formData.email} onChange={handleChange} error={errors.email} />
        <FormField id="password" label="Senha:" type="password" value={formData.password} onChange={handleChange} error={errors.password} />
        <FormField id="confirmPassword" label="Confirmar Senha:" type="password" value={formData.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />
        <Button type="submit" label="Cadastrar" className="w-full" />
      </form>
      {message && <Message className="form-message" severity={message.severity} text={message.text} />}
    </div>
  );
}

export default Register;
