function validateRegistration({ username, email, password, confirmPassword }) {
  if (
    typeof username !== 'string' ||
    !username.trim() ||
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string' ||
    typeof confirmPassword !== 'string'
  ) {
    return 'Preencha todos os campos obrigatórios.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email.trim())) {
    return 'Informe um e-mail válido.';
  }

  if (password.length < 8) {
    return 'A senha deve ter no mínimo 8 caracteres.';
  }

  if (password !== confirmPassword) {
    return 'As senhas não coincidem.';
  }

  return null;
}

module.exports = validateRegistration;
