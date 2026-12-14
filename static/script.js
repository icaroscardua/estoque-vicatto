const inputUsuario = document.getElementById("usuario");
const inputSenha = document.getElementById("senha");
const btnLogin = document.getElementById("btn-login");
const btnSair = document.getElementById("btn-sair");
const mensagemErro = document.getElementById("mensagem-erro");
const telaLogin = document.getElementById("tela-login");
const painelEstoque = document.getElementById("painel-estoque");

const badgePerfil = document.getElementById("badge-perfil");
const blocoCadastroProduto = document.getElementById("bloco-cadastro-produto");

const inputNomeProduto = document.getElementById("nome-produto");
const inputQtdInicial = document.getElementById("qtd-inicial");
const selectUnidadeProduto = document.getElementById("unidade-produto");
const btnCadastrarProduto = document.getElementById("btn-cadastrar-produto");
const mensagemCadastro = document.getElementById("mensagem-cadastro");
const listaProdutos = document.getElementById("lista-produtos");

const selectProdutoMov = document.getElementById("produto-movimentacao");
const selectTipoMov = document.getElementById("tipo-movimentacao");
const inputQtdMov = document.getElementById("qtd-movimentacao");
const btnRegistrarMov = document.getElementById("btn-registrar-mov");
const mensagemMov = document.getElementById("mensagem-mov");
const listaMovimentacoes = document.getElementById("lista-movimentacoes");

let perfilAtual = null;

function aplicarPermissoesPorPerfil() {
    const ehGerente = perfilAtual === "gerente";

    if (badgePerfil) {
        badgePerfil.textContent = perfilAtual || "";
    }

    if (blocoCadastroProduto) {
        blocoCadastroProduto.hidden = !ehGerente;
    }

    if (selectTipoMov) {
        const opcaoEntrada = selectTipoMov.querySelector('option[value="entrada"]');
        if (opcaoEntrada) {
            opcaoEntrada.disabled = !ehGerente;
            opcaoEntrada.hidden = !ehGerente;
        }
        if (!ehGerente) {
            selectTipoMov.value = "saida";
        }
    }
}

async function carregarProdutos() {
    const resposta = await fetch("/api/produtos");
    const produtos = await resposta.json();

    if (!resposta.ok || !Array.isArray(produtos)) {
        return;
    }

    listaProdutos.innerHTML = "";
    selectProdutoMov.innerHTML = "";

    if (produtos.length === 0) {
        const vazio = document.createElement("li");
        vazio.className = "item-vazio";
        vazio.textContent = "Nenhum produto cadastrado ainda.";
        listaProdutos.appendChild(vazio);

        const opcaoVazia = document.createElement("option");
        opcaoVazia.value = "";
        opcaoVazia.textContent = "Cadastre um produto primeiro";
        selectProdutoMov.appendChild(opcaoVazia);
        return;
    }

    for (const produto of produtos) {
        const item = document.createElement("li");

        const spanNome = document.createElement("span");
        spanNome.textContent = produto.nome;

        const spanSaldo = document.createElement("strong");
        spanSaldo.textContent = `${produto.quantidade_atual} ${produto.unidade}`;

        item.appendChild(spanNome);
        item.appendChild(spanSaldo);
        listaProdutos.appendChild(item);

        const opcao = document.createElement("option");
        opcao.value = produto.id_produto;
        opcao.textContent = `${produto.nome} (${produto.quantidade_atual} ${produto.unidade})`;
        selectProdutoMov.appendChild(opcao);
    }
}

async function carregarMovimentacoes() {
    const resposta = await fetch("/api/movimentacoes");
    const dados = await resposta.json();

    if (!resposta.ok || !Array.isArray(dados)) {
        return;
    }

    listaMovimentacoes.innerHTML = "";

    if (dados.length === 0) {
        const vazio = document.createElement("li");
        vazio.className = "item-vazio";
        vazio.textContent = "Nenhuma movimentação registrada.";
        listaMovimentacoes.appendChild(vazio);
        return;
    }

    for (const mov of dados) {
        const item = document.createElement("li");
        const blocoTexto = document.createElement("div");

        const tag = document.createElement("span");
        const ehEntrada = mov.tipo === "entrada";
        tag.className = `tag-mov ${ehEntrada ? "tag-entrada" : "tag-saida"}`;
        tag.textContent = ehEntrada ? "ENTRADA" : "SAÍDA";

        const textoPrincipal = document.createElement("span");
        textoPrincipal.textContent = `${mov.produto_nome} — ${mov.quantidade} ${mov.unidade}`;

        const detalhe = document.createElement("span");
        detalhe.className = "detalhe-mov";
        detalhe.textContent = `Por ${mov.username} • ${mov.data_hora}`;

        blocoTexto.appendChild(tag);
        blocoTexto.appendChild(textoPrincipal);
        blocoTexto.appendChild(detalhe);

        item.appendChild(blocoTexto);
        listaMovimentacoes.appendChild(item);
    }
}

async function realizarLogin() {
    const username = inputUsuario.value.trim();
    const senha = inputSenha.value;
    mensagemErro.textContent = "";

    if (!username || !senha) {
        mensagemErro.textContent = "Preencha usuário e senha.";
        return;
    }

    try {
        const resposta = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, senha })
        });

        const data = await resposta.json();

        if (resposta.ok && data.ok) {
            perfilAtual = data.usuario ? data.usuario.perfil : null;
            telaLogin.hidden = true;
            painelEstoque.hidden = false;
            inputSenha.value = "";
            mensagemMov.textContent = "";
            if (mensagemCadastro) mensagemCadastro.textContent = "";

            aplicarPermissoesPorPerfil();
            await carregarProdutos();
            await carregarMovimentacoes();
        } else {
            mensagemErro.textContent = data.erro || "Usuário ou senha inválidos.";
        }
    } catch (err) {
        mensagemErro.textContent = "Erro de conexão com o servidor.";
    }
}

btnLogin.addEventListener("click", realizarLogin);

inputSenha.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
        realizarLogin();
    }
});

if (btnSair) {
    btnSair.addEventListener("click", () => {
        perfilAtual = null;
        painelEstoque.hidden = true;
        telaLogin.hidden = false;
        inputUsuario.value = "";
        inputSenha.value = "";
        mensagemErro.textContent = "";
    });
}

btnCadastrarProduto.addEventListener("click", async () => {
    const nome = inputNomeProduto.value.trim();
    const quantidade = inputQtdInicial.value === "" ? 0 : parseFloat(inputQtdInicial.value);
    const unidade = selectUnidadeProduto.value;

    if (mensagemCadastro) mensagemCadastro.textContent = "";

    if (!nome) {
        if (mensagemCadastro) mensagemCadastro.textContent = "Informe o nome do produto.";
        return;
    }

    try {
        const resposta = await fetch("/api/produtos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nome: nome,
                quantidade_atual: isNaN(quantidade) ? 0 : quantidade,
                unidade: unidade
            })
        });

        const data = await resposta.json();

        if (resposta.ok && data.ok) {
            inputNomeProduto.value = "";
            inputQtdInicial.value = "";
            if (mensagemCadastro) mensagemCadastro.textContent = "Produto adicionado com sucesso!";
            await carregarProdutos();
        } else {
            if (mensagemCadastro) mensagemCadastro.textContent = data.erro || "Não foi possível cadastrar o produto.";
        }
    } catch (err) {
        if (mensagemCadastro) mensagemCadastro.textContent = "Erro de conexão ao cadastrar produto.";
    }
});

btnRegistrarMov.addEventListener("click", async () => {
    const produtoId = selectProdutoMov.value;
    const tipo = selectTipoMov.value;
    const quantidade = parseFloat(inputQtdMov.value);
    mensagemMov.textContent = "";

    if (!produtoId) {
        mensagemMov.textContent = "Selecione um produto válido.";
        return;
    }

    if (isNaN(quantidade) || quantidade <= 0) {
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
            aplicarPermissoesPorPerfil();
            await carregarProdutos();
            await carregarMovimentacoes();
        } else {
            mensagemMov.textContent = data.erro || "Erro ao registrar movimentação.";
        }
    } catch (err) {
        mensagemMov.textContent = "Erro de conexão ao registrar movimentação.";
    }
});