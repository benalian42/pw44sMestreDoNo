// Aplica a máscara 00000-000 enquanto o usuário digita.
// Remove tudo que não é dígito, limita a 8 dígitos e insere o hífen depois do quinto.
export const maskCep = (value: string): string => {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) {
    return digits;
  }
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
};
