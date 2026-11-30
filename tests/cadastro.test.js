const test = require('node:test');
const assert = require('node:assert/strict');
const validateRegistration = require('../modules/user/registrationValidation');

const dadosValidos = {
  username: 'joaosilva',
  email: 'joao@example.com',
  password: 'senha123',
  confirmPassword: 'senha123'
};

test('aceita dados válidos de cadastro', () => {
  assert.equal(validateRegistration(dadosValidos), null);
});

test('rejeita campos obrigatórios vazios', () => {
  assert.equal(
    validateRegistration({ ...dadosValidos, username: ' ' }),
    'Preencha todos os campos obrigatórios.'
  );
});

test('rejeita e-mail em formato inválido', () => {
  assert.equal(
    validateRegistration({ ...dadosValidos, email: 'email-invalido' }),
    'Informe um e-mail válido.'
  );
});

test('rejeita senha com menos de 8 caracteres', () => {
  assert.equal(
    validateRegistration({ ...dadosValidos, password: '1234567', confirmPassword: '1234567' }),
    'A senha deve ter no mínimo 8 caracteres.'
  );
});

test('rejeita confirmação de senha diferente', () => {
  assert.equal(
    validateRegistration({ ...dadosValidos, confirmPassword: 'senha456' }),
    'As senhas não coincidem.'
  );
});
