const amountInput = document.getElementById('amount');
const lengthTypeInput = document.getElementById('lengthType');
const generateBtn = document.getElementById('generateBtn');
const copyAllBtn = document.getElementById('copyAllBtn');
const clearBtn = document.getElementById('clearBtn');
const codesList = document.getElementById('codesList');
const statusText = document.getElementById('statusText');

let generatedCodes = [];

function randomCode(length) {
  const min = 10 ** (length - 1);
  const max = 10 ** length - 1;
  return String(Math.floor(Math.random() * (max - min + 1)) + min);
}

async function writeToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      console.warn('Clipboard API falló, usando método alternativo.', error);
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  const copied = document.execCommand('copy');
  document.body.removeChild(textarea);
  return copied;
}

function renderCodes() {
  codesList.innerHTML = '';

  if (generatedCodes.length === 0) {
    codesList.innerHTML = '<p class="empty-state">No hay códigos todavía. Genera algunos para empezar.</p>';
    statusText.textContent = 'Aún no hay códigos.';
    return;
  }

  generatedCodes.forEach((code) => {
    const item = document.createElement('div');
    item.className = 'code-item';

    const value = document.createElement('span');
    value.className = 'code-value';
    value.textContent = code;

    const btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.type = 'button';
    btn.textContent = 'Copiar';

    btn.addEventListener('click', async () => {
      const copied = await writeToClipboard(code);
      if (copied) {
        btn.textContent = 'Copiado';
        setTimeout(() => {
          btn.textContent = 'Copiar';
        }, 1400);
      } else {
        btn.textContent = 'Error';
      }
    });

    item.append(value, btn);
    codesList.appendChild(item);
  });

  statusText.textContent = `${generatedCodes.length} código(s) generado(s).`;
}

function generateCodes() {
  const amount = Math.max(1, Math.min(100, Number(amountInput.value) || 1));
  const length = Number(lengthTypeInput.value);

  generatedCodes = Array.from({ length: amount }, () => randomCode(length));
  renderCodes();
}

async function copyAllCodes() {
  if (generatedCodes.length === 0) {
    statusText.textContent = 'Primero genera un código para copiarlo.';
    return;
  }

  const copied = await writeToClipboard(generatedCodes.join('\n'));
  statusText.textContent = copied
    ? 'Todos los códigos copiados al portapapeles.'
    : 'No se pudo copiar al portapapeles.';
}

function clearCodes() {
  generatedCodes = [];
  renderCodes();
}

generateBtn.addEventListener('click', generateCodes);
copyAllBtn.addEventListener('click', copyAllCodes);
clearBtn.addEventListener('click', clearCodes);

renderCodes();
