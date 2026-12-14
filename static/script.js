const inputUsuario = document.getElementById("usuario");
const inputSenha = document.getElementById("senha");
const btnLogin = document.getElementById("btn-login");
const mensagemErro = document.getElementById("mensagem-erro");
const telaLogin = document.getElementById("tela-login");
const painelEstoque = document.getElementById("painel-estoque");

const inputNomeProduto = document.getElementById("nome-produto");
const inputQtdInicial = document.getElementById("qtd-inicial");
const selectUnidadeProduto = document.getElementById("unidade-produto");
const btnCadastrarProduto = document.getElementById("btn-cadastrar-produto");
const listaProdutos = document.getElementById("lista-produtos");

async function carregarProdutos(){
    const resposta = await fetch("/api/produtos");
    const produtos = await resposta.json();

    listaProdutos.innerHTML = "";

    for (const produto of produtos){
        const item = document.createElement("li");
        item.textContent = `${produto.nome} - ${produto.quantidade_atual} ${produto.unidade}`;
        listaProdutos.appendChild(item);
    }
};

btnLogin.addEventListener("click", async () => {
    const username = inputUsuario.value;
    const senha = inputSenha.value;
    mensagemErro.textContent = "";

    const resposta = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, senha })
    });
    const data = await resposta.json();

    if (data.ok){
        telaLogin.hidden = true
        painelEstoque.hidden = false
    } else{
        mensagemErro.textContent = data.erro
    }
});

btnCadastrarProduto.addEventListener("click", async () => {
    const nome = inputNomeProduto.value.trim();
    const quantidade = inputQtdInicial.value == "" ? 0 : parseFloat(inputQtdInicial.value);
    const unidade = selectUnidadeProduto.value;

    if (!nome){
        return;
    }

    const resposta = await fetch("/api/produtos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            nome: nome,
            quantidade_atual: quantidade,
            unidade: unidade
        })
    });

    const data = await resposta.json();

    if (data.ok) {
        inputNomeProduto.value = "";
        inputQtdInicial.value = "";
        await carregarProdutos();
    }
});