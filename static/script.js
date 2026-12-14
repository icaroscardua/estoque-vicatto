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

const selectProdutoMov = document.getElementById("produto-movimentacao");
const selectTipoMov = document.getElementById("tipo-movimentacao");
const inputQtdMov = document.getElementById("qtd-movimentacao");
const btnRegistrarMov = document.getElementById("btn-registrar-mov");
const mensagemMov = document.getElementById("mensagem-mov");
const listaMovimentacoes = document.getElementById("lista-movimentacoes");

let perfilAtual = null;

function aplicarPermissoesPorPerfil() {
    const badgePerfil = document.getElementById("badge-perfil");
    const blocoCadastroProduto = document.getElementById("bloco-cadastro-produto");

    if (!selectTipoMov) {
        return;
    }

    const opcaoEntrada = selectTipoMov.querySelector('option[value="entrada"]');
    const ehGerente = perfilAtual === "gerente";

    if (badgePerfil && perfilAtual) {
        badgePerfil.textContent = perfilAtual;
    }

    if (blocoCadastroProduto) {
        blocoCadastroProduto.hidden = !ehGerente;
    }

    if (opcaoEntrada) {
        opcaoEntrada.disabled = !ehGerente;
        opcaoEntrada.hidden = !ehGerente;
    }

    if (!ehGerente) {
        selectTipoMov.value = "saida";
    }
}

async function carregarProdutos() {
    const resposta = await fetch("/api/produtos");
    const produtos = await resposta.json();

    listaProdutos.innerHTML = "";
    selectProdutoMov.innerHTML = "";

    for (const produto of produtos) {
        const item = document.createElement("li");
        item.textContent = `${produto.nome} — ${produto.quantidade_atual} ${produto.unidade}`;
        listaProdutos.appendChild(item);

        const opcao = document.createElement("option");
        opcao.value = produto.id_produto;
        opcao.textContent = `${produto.nome} (${produto.unidade})`;
        selectProdutoMov.appendChild(opcao);
    }
}

async function carregarMovimentacoes() {
    if (!listaMovimentacoes) {
        return;
    }

    const resposta = await fetch("/api/movimentacoes");
    const dados = await resposta.json();

    if (!resposta.ok || !Array.isArray(dados)) {
        return;
    }

    listaMovimentacoes.innerHTML = "";

    for (const mov of dados) {
        const item = document.createElement("li");
        const etiquetaTipo = mov.tipo === "entrada" ? "ENTRADA" : "SAÍDA";
        item.textContent = `[${etiquetaTipo}] ${mov.produto_nome} — ${mov.quantidade} ${mov.unidade} (${mov.username} • ${mov.data_hora})`;
        listaMovimentacoes.appendChild(item);
    }
}

btnLogin.addEventListener("click", async () => {
    const username = inputUsuario.value;
    const senha = inputSenha.value;
    mensagemErro.textContent = "";

    try {
        const resposta = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, senha })
        });

        const data = await resposta.json();

        if (resposta.ok && data.ok) {
            telaLogin.hidden = true;
            painelEstoque.hidden = false;
            perfilAtual = data.usuario ? data.usuario.perfil : null;
            aplicarPermissoesPorPerfil();
            await carregarProdutos();
            await carregarMovimentacoes();
        } else {
            mensagemErro.textContent = data.erro || "Falha no login.";
        }
    } catch (err) {
        mensagemErro.textContent = "Erro de conexão com o servidor.";
    }
});

btnCadastrarProduto.addEventListener("click", async () => {
    const nome = inputNomeProduto.value.trim();
    const quantidade = inputQtdInicial.value === "" ? 0 : parseFloat(inputQtdInicial.value);
    const unidade = selectUnidadeProduto.value;

    if (!nome) {
        return;
    }

    try {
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

        if (resposta.ok && data.ok) {
            inputNomeProduto.value = "";
            inputQtdInicial.value = "";
            await carregarProdutos();
        } else {
            alert(data.erro || "Não foi possível cadastrar o produto.");
        }
    } catch (err) {
        alert("Erro de conexão ao cadastrar produto.");
    }
});

btnRegistrarMov.addEventListener("click", async () => {
    const produtoId = selectProdutoMov.value;
    const tipo = selectTipoMov.value;
    const quantidade = parseFloat(inputQtdMov.value);
    mensagemMov.textContent = "";

    if (!produtoId || isNaN(quantidade) || quantidade <= 0) {
        mensagemMov.textContent = "Informe uma quantidade maior que zero.";
        return;
    }

    try {
        const resposta = await fetch("/api/movimentacoes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                produto_id: produtoId,
                tipo: tipo,
                quantidade: quantidade
            })
        });

        const data = await resposta.json();

        if (resposta.ok && data.ok) {
            inputQtdMov.value = "";
            mensagemMov.textContent = "Movimentação registrada!";
            await carregarProdutos();
            await carregarMovimentacoes();
        } else {
            mensagemMov.textContent = data.erro || "Erro ao registrar movimentação.";
        }
    } catch (err) {
        mensagemMov.textContent = "Erro de conexão ao registrar movimentação.";
    }
});