// Credenciais públicas. Nunca coloque aqui a chave secret / service_role.
const SUPABASE_URL = "https://vurkypyeswbcnbdlplae.supabase.co"; // sem /rest/v1
const SUPABASE_KEY = "sb_publishable_tB2d5nGcufPR4cnGVZi30Q_WzrRUWDp";
const MAX_ACOMPANHANTES = 3; // se mudar, ajuste também o banco.sql

const $ = (id) => document.getElementById(id);
const form = $("form"), botao = $("enviar"), erro = $("erro");

for (let i = 0; i <= MAX_ACOMPANHANTES; i++) $("acompanhantes").add(new Option(i, i));

form.addEventListener("change", () => {
  $("campo-acompanhantes").hidden = form.elements.comparece.value !== "sim";
});

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  if (botao.disabled) return;
  erro.textContent = "";

  const nome = $("nome").value.trim().replace(/\s+/g, " ");
  const resposta = form.elements.comparece.value;
  if (nome.split(" ").length < 2) {
    erro.textContent = "Digite seu nome e sobrenome.";
    $("nome").focus();
    return;
  }
  if (!resposta) {
    erro.textContent = "Escolha se você vai ou não.";
    return;
  }

  const comparece = resposta === "sim";
  const dados = {
    nome,
    comparece,
    acompanhantes: comparece ? Number($("acompanhantes").value) : 0,
    mensagem: $("mensagem").value.trim() || null
  };

  botao.disabled = true;
  botao.textContent = "Enviando...";
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), 15000);

  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/confirmacoes`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(dados),
      signal: controle.signal
    });
    if (r.status === 409) {
      erro.textContent = "Esse nome já respondeu. Para mudar a resposta, fale com a Isa.";
    } else if (!r.ok) {
      console.error(r.status, await r.text());
      erro.textContent = `Não foi possível salvar (erro ${r.status}). Tente de novo em instantes ou avise a Isa.`;
    } else {
      form.hidden = true;
      $("sucesso").hidden = false;
      $("sucesso-titulo").textContent = comparece ? "Presença confirmada!" : "Resposta enviada";
      $("sucesso-texto").textContent = comparece
        ? `${nome}, te espero no dia 26 de Dezembro, às 13h, no LeL Eventos.`
        : `${nome}, que pena! Obrigada por avisar.`;
      $("sucesso").focus();
    }
  } catch (e) {
    console.error(e);
    erro.textContent = "Sem conexão com o servidor. Confira sua internet e toque em Enviar de novo.";
  } finally {
    clearTimeout(limite);
    botao.disabled = false;
    botao.textContent = "Enviar resposta";
  }
});
