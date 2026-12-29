"use strict";

const formulario = document.querySelector("#batismoForm");
const botaoImprimir = document.querySelector("#printButton");
const botaoLimpar = document.querySelector("#clearButton");

function somenteNumeros(valor) {
  return valor.replace(/\D/g, "");
}

function formatarCPF(valor) {
  const numeros = somenteNumeros(valor).slice(0, 11);
  return numeros
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function formatarData(valor) {
  const numeros = somenteNumeros(valor).slice(0, 8);
  if (numeros.length <= 2) return numeros;
  if (numeros.length <= 4) return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
  return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
}

function cpfValido(valor) {
  const cpf = somenteNumeros(valor);
  if (cpf.length !== 11 || /^([0-9])\1{10}$/.test(cpf)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(cpf[i]) * (10 - i);
  let digito = (soma * 10) % 11;
  if (digito === 10) digito = 0;
  if (digito !== Number(cpf[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) soma += Number(cpf[i]) * (11 - i);
  digito = (soma * 10) % 11;
  if (digito === 10) digito = 0;
  return digito === Number(cpf[10]);
}

function dataValida(valor) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(valor)) return false;
  const [dia, mes, ano] = valor.split("/").map(Number);
  const data = new Date(ano, mes - 1, dia);
  return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
}

formulario.querySelectorAll("[data-mask]").forEach((campo) => {
  campo.addEventListener("input", () => {
    const posicaoAnterior = campo.selectionStart;
    campo.value = campo.dataset.mask === "cpf"
      ? formatarCPF(campo.value)
      : formatarData(campo.value);
    if (document.activeElement === campo) {
      const novaPosicao = Math.min(campo.value.length, posicaoAnterior + 1);
      campo.setSelectionRange(novaPosicao, novaPosicao);
    }
    campo.setCustomValidity("");
  });
});

function validarFormulario() {
  let primeiroCampoComErro = null;

  formulario.querySelectorAll("[data-mask]").forEach((campo) => {
    campo.setCustomValidity("");
    const valor = campo.value.trim();
    if (!valor) return; // Campo vazio é permitido: não foi definido como obrigatório.

    let valido = true;
    if (campo.dataset.mask === "cpf") valido = cpfValido(valor);
    if (campo.dataset.mask === "date") valido = dataValida(valor);

    if (!valido) {
      campo.setCustomValidity(campo.dataset.mask === "cpf"
        ? "Confira o CPF informado."
        : "Informe uma data válida no formato DD/MM/AAAA.");
      if (!primeiroCampoComErro) primeiroCampoComErro = campo;
    }
  });

  if (primeiroCampoComErro) {
    primeiroCampoComErro.reportValidity();
    primeiroCampoComErro.focus();
    return false;
  }
  return true;
}

botaoImprimir.addEventListener("click", () => {
  if (validarFormulario()) window.print();
});

botaoLimpar.addEventListener("click", () => {
  formulario.reset();
  formulario.querySelectorAll("input").forEach((campo) => campo.setCustomValidity(""));
});

window.addEventListener("pageshow", () => {
  formulario.reset();
  formulario.querySelectorAll("input").forEach((campo) => campo.setCustomValidity(""));
});


const canvas = document.getElementById('signature-pad');
const ctx = canvas.getContext('2d');
const clearBtn = document.getElementById('clear-btn');
const saveBtn = document.getElementById('save-btn');

let desenhando = false;

function ajustarTamanhoCanvas() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
  
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#000';
}

ajustarTamanhoCanvas();

function obterPosicao(evento) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: evento.clientX - rect.left,
    y: evento.clientY - rect.top
  };
}

canvas.addEventListener('pointerdown', (e) => {
  desenhando = true;
  const pos = obterPosicao(e);
  ctx.beginPath();
  ctx.moveTo(pos.x, pos.y);
});

canvas.addEventListener('pointermove', (e) => {
  if (!desenhando) return;
  const pos = obterPosicao(e);
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();
});

canvas.addEventListener('pointerup', () => {
  desenhando = false;
});

canvas.addEventListener('pointerleave', () => {
  desenhando = false;
});

clearBtn.addEventListener('click', () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});