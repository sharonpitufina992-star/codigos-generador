const loginScreen = document.getElementById('loginScreen');
const appShell = document.getElementById('appShell');
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('usernameInput');
const passwordInput = document.getElementById('passwordInput');
const loginError = document.getElementById('loginError');

const phoneInput = document.getElementById('phoneInput');
const identifierLabel = document.getElementById('identifierLabel');
const timerStatus = document.getElementById('timerStatus');
const autoStatus = document.getElementById('autoStatus');
const generateBtn = document.getElementById('generateBtn');
const messageDisplay = document.getElementById('messageDisplay');
const lastMessageEl = document.getElementById('lastMessage');

const validUsers = {
  Admin1: '1234',
  Admin2: '5678'
};
let generatedCodes = [];
let selectedBank = 'Bancolombia';

function isPhoneValid(phone) {
  return /^\+?\d{10}$/.test(phone.trim());
}

function isAccountValid(value) {
  const account = value.trim();
  if (selectedBank === 'Bancolombia') {
    return /^\d{11}$/.test(account);
  }
  return /^\d{10}$/.test(account);
}

function isIdentifierValid(value) {
  return selectedBank === 'Nequi' ? isPhoneValid(value) : isAccountValid(value);
}

function buildMessage(code, bank) {
  const baseMessage = `${bank}: Código para retiro en cajero ${code}.`;

  if (bank === 'Nequi') {
    return `${baseMessage}\nEste código es temporal y no debes compartirlo.`;
  }

  if (bank === 'Davivienda') {
    return `${baseMessage}\nRecuerda: solo tiene un uso para su cajero.`;
  }

  if (bank === 'Banco de Bogotá') {
    return `${baseMessage}\nRecuerda: solo tiene un uso para su cajero.`;
  }

  if (bank === 'Banco de Occidente') {
    return `${baseMessage}\nRecuerda: solo tiene un uso para su cajero.`;
  }

  if (bank === 'Banco Agrario de Colombia') {
    return `${baseMessage}\nRecuerda: solo tiene un uso para su cajero.`;
  }

  if (bank === 'BBVA Colombia') {
    return `${baseMessage}\nRecuerda: solo tiene un uso para su cajero.`;
  }

  return `${baseMessage}\nRecuerda: solo tiene un uso para su cajero.`;
}

function showMessage(message) {
  if (!messageDisplay || !lastMessageEl) return;
  lastMessageEl.textContent = message;
  messageDisplay.classList.remove('hidden');
}

function updateGenerateButtonState() {
  generateBtn.disabled = !isIdentifierValid(phoneInput.value.trim());
}

function randomCode(length) {
  const min = 10 ** (length - 1);
  const max = 10 ** length - 1;
  return String(Math.floor(Math.random() * (max - min + 1)) + min);
}

function generateCodes() {
  const identifier = phoneInput.value.trim();
  if (!isIdentifierValid(identifier)) {
    updateAutoStatus(selectedBank === 'Nequi'
      ? 'Introduce un número de teléfono válido para generar un código.'
      : selectedBank === 'Bancolombia'
        ? 'Introduce un número de cuenta de 11 dígitos para generar un código.'
        : 'Introduce un número de cuenta de 10 dígitos para generar un código.');
    return;
  }

  generateBtn.disabled = true;
  updateAutoStatus('Espera un momento, estamos recibiendo tu código OTP');
  timerStatus.textContent = 'Recibiendo tu código OTP...';

  setTimeout(() => {
    const length = 6;
    const code = randomCode(length);
    generatedCodes.unshift(code);
    if (generatedCodes.length > 100) {
      generatedCodes.pop();
    }
    updateAutoStatus(`Código generado para ${identifier}.`);
    timerStatus.textContent = '';
    const message = buildMessage(code, selectedBank);
    showMessage(message);
    generateBtn.disabled = false;
  }, 5000);
}

function showLoginError(message) {
  loginError.textContent = message;
}

function updateAutoStatus(message) {
  autoStatus.textContent = message;
}

function handlePhoneInput() {
  const identifier = phoneInput.value.trim();
  updateGenerateButtonState();

  if (identifier.length === 0) {
    updateAutoStatus(selectedBank === 'Nequi'
      ? 'Ingresa un teléfono para generar tu código OTP.'
      : 'Ingresa el número de cuenta para generar tu código OTP.');
    timerStatus.textContent = '';
    return;
  }

  if (!isIdentifierValid(identifier)) {
    updateAutoStatus(selectedBank === 'Nequi'
      ? 'Introduce un número de teléfono válido.'
      : selectedBank === 'Bancolombia'
        ? 'Introduce un número de cuenta de 11 dígitos.'
        : 'Introduce un número de cuenta de 10 dígitos.');
    timerStatus.textContent = '';
    return;
  }

  updateAutoStatus('Listo para generar código. Pulsa Generar código.');
  timerStatus.textContent = '';
}

function handleLogin(event) {
  event.preventDefault();
  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (validUsers[username] && validUsers[username] === password) {
    loginScreen.classList.add('hidden');
    appShell.classList.remove('hidden');
    usernameInput.value = '';
    passwordInput.value = '';
    showLoginError('');
  } else {
    showLoginError('Usuario o contraseña incorrectos.');
  }
}

loginForm.addEventListener('submit', handleLogin);
phoneInput.addEventListener('input', handlePhoneInput);
phoneInput.addEventListener('blur', handlePhoneInput);

generateBtn.addEventListener('click', generateCodes);

// Bank buttons wiring
const bankButtons = document.querySelectorAll('.bank-btn');
function updateFieldLabel() {
  if (!identifierLabel || !phoneInput) return;

  if (selectedBank === 'Nequi') {
    identifierLabel.textContent = 'Teléfono';
    phoneInput.placeholder = '+573000000000';
    phoneInput.autocomplete = 'tel';
  } else {
    identifierLabel.textContent = 'Número de cuenta';
    phoneInput.placeholder = selectedBank === 'Bancolombia' ? 'Ej: 12345678901' : 'Ej: 1234567890';
    phoneInput.autocomplete = 'off';
  }
}

function setSelectedBank(bank) {
  selectedBank = bank;
  bankButtons.forEach((b) => {
    if (b.dataset.bank === bank) b.classList.add('selected'); else b.classList.remove('selected');
  });
  updateFieldLabel();
  handlePhoneInput();
  updateGenerateButtonState();
}
bankButtons.forEach((b) => {
  b.addEventListener('click', () => {
    setSelectedBank(b.dataset.bank);
  });
});
setSelectedBank(selectedBank);

updateGenerateButtonState();
