const inputUsuario = document.getElementById("usuario");
const inputSenha = document.getElementById("senha");
const btnLogin = document.getElementById("btn-login");
const btnSair = document.getElementById("btn-sair");
const mensagemErro = document.getElementById("mensagem-erro");
const telaLogin = document.getElementById("tela-login");
const painelEstoque = document.getElementById("painel-estoque");

const saudacaoUsuario = document.getElementById("saudacao-usuario");
const badgePerfil = document.getElementById("badge-perfil");

const menuAbas = document.getElementById("menu-abas");
const btnAbaOperacao = document.getElementById("btn-aba-operacao");
const btnAbaCadastro = document.getElementById("btn-aba-cadastro");
const abaOperacao = document.getElementById("aba-operacao");
const abaCadastro = document.getElementById("aba-cadastro");

const inputNomeProduto = document.getElementById("nome-produto");
const selectCategoriaProduto = document.getElementById("categoria-produto");
const inputQtdInicial = document.getElementById("qtd-inicial");
const inputEstoqueMinimo = document.getElementById("estoque-minimo");
const selectUnidadeProduto = document.getElementById("unidade-produto");
const btnCadastrarProduto = document.getElementById("btn-cadastrar-produto");
const mensagemCadastro = document.getElementById("mensagem-cadastro");

const filtroCategoria = document.getElementById("filtro-categoria");
const listaProdutos = document.getElementById("lista-produtos");

const selectProdutoMov = document.getElementById("produto-movimentacao");
const selectTipoMov = document.getElementById("tipo-movimentacao");
const inputQtdMov = document.getElementById("qtd-movimentacao");
const btnRegistrarMov = document.getElementById("btn-registrar-mov");
const mensagemMov = document.getElementById("mensagem-mov");
const listaMovimentacoes = document.getElementById("lista-movimentacoes");

const painelAlertas = document.getElementById("painel-alertas");
const tituloAlerta = document.getElementById("titulo-alerta");
const listaAlertas = document.getElementById("lista-alertas");

const modalEdicao = document.getElementById("modal-edicao");
const editIdProduto = document.getElementById("edit-id-produto");
const editNome = document.getElementById("edit-nome");
const editCategoria = document.getElementById("edit-categoria");
const editUnidade = document.getElementById("edit-unidade");
const editEstoqueMinimo = document.getElementById("edit-estoque-minimo");
const mensagemEdicao = document.getElementById("mensagem-edicao");
const btnCancelarEdicao = document.getElementById("btn-cancelar-edicao");
const btnSalvarEdicao = document.getElementById("btn-salvar-edicao");

const modalCorrecao = document.getElementById("modal-correcao");
const corrIdMov = document.getElementById("corr-id-mov");
const corrResumo = document.getElementById("corr-resumo");
const corrNovaQtd = document.getElementById("corr-nova-qtd");
const blocoAutGerente = document.getElementById("bloco-aut-gerente");
const corrGerenteUser = document.getElementById("corr-gerente-user");
const corrGerenteSenha = document.getElementById("corr-gerente-senha");
const mensagemCorrecao = document.getElementById("mensagem-correcao");
const btnCancelarCorrecao = document.getElementById("btn-cancelar-correcao");
const btnSalvarCorrecao = document.getElementById("btn-salvar-correcao");

const btnAbrirSenha = document.getElementById("btn-abrir-senha");
const modalSenha = document.getElementById("modal-senha");
const inputSenhaAtual = document.getElementById("senha-atual");
const inputNovaSenha = document.getElementById("nova-senha");
const inputConfirmarNovaSenha = document.getElementById("confirmar-nova-senha");
const mensagemSenha = document.getElementById("mensagem-senha");
const btnCancelarSenha = document.getElementById("btn-cancelar-senha");
const btnSalvarSenha = document.getElementById("btn-salvar-senha");

let usuarioAtual = null;
let todosProdutos = [];

const NOMES_SETOR = {
    salao: "Salão",
    bar: "Bar",
    cozinha: "Cozinha",
    geral: "Geral",
    todos: "Todos"
};

function formatarNome(nome) {
    if (!nome) return "";
    return nome.charAt(0).toUpperCase() + nome.slice(1);
}

function alternarAba(nomeAba) {
    const mostrarCadastro = nomeAba === "cadastro" && usuarioAtual && usuarioAtual.perfil === "gerente";

    abaOperacao.hidden = mostrarCadastro;
    abaCadastro.hidden = !mostrarCadastro;

    btnAbaOperacao.classList.toggle("ativa", !mostrarCadastro);
    btnAbaCadastro.classList.toggle("ativa", mostrarCadastro);

    if (mensagemCadastro) mensagemCadastro.textContent = "";
    if (mensagemMov) mensagemMov.textContent = "";
}

function aplicarPermissoesPorPerfil() {
    const perfil = usuarioAtual ? usuarioAtual.perfil : null;
    const setor = usuarioAtual ? usuarioAtual.setor : null;
    const ehGerente = perfil === "gerente";

    if (saudacaoUsuario && usuarioAtual) {
        saudacaoUsuario.textContent = `Olá, ${formatarNome(usuarioAtual.username)}`;
    }

    if (badgePerfil) {
        badgePerfil.textContent = ehGerente ? "GERENTE" : (NOMES_SETOR[setor] || setor || "");
    }

    if (menuAbas) {
        menuAbas.hidden = !ehGerente;
    }

    if (filtroCategoria) {
        filtroCategoria.hidden = !ehGerente;
        if (!ehGerente) {
            filtroCategoria.value = "todos";
        }
    }

    // Sempre inicia na tela de operação ao logar
    alternarAba("operacao");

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

function estaComEstoqueBaixo(produto) {
    const minimo = parseFloat(produto.estoque_minimo || 0);
    const atual = parseFloat(produto.quantidade_atual || 0);
    return minimo > 0 && atual <= minimo;
}

function atualizarPainelAlertas() {
    if (!painelAlertas || !tituloAlerta || !listaAlertas) {
        return;
    }

    const ehGerente = usuarioAtual && usuarioAtual.perfil === "gerente";
    const criticos = todosProdutos.filter(estaComEstoqueBaixo);

    if (criticos.length === 0) {
        painelAlertas.hidden = true;
        listaAlertas.innerHTML = "";
        return;
    }

    painelAlertas.hidden = false;
    tituloAlerta.textContent = criticos.length === 1
        ? "Atenção: 1 mercadoria com estoque baixo"
        : `Atenção: ${criticos.length} mercadorias com estoque baixo`;

    listaAlertas.innerHTML = "";

    for (const prod of criticos) {
        const li = document.createElement("li");
        const setorTxt = ehGerente ? ` [${NOMES_SETOR[prod.categoria] || prod.categoria}]` : "";
        li.textContent = `• ${prod.nome}${setorTxt}: restam ${prod.quantidade_atual} ${prod.unidade} (mín. ${prod.estoque_minimo} ${prod.unidade})`;
        listaAlertas.appendChild(li);
    }
}

function renderizarProdutos() {
    atualizarPainelAlertas();

    const ehGerente = usuarioAtual && usuarioAtual.perfil === "gerente";
    const categoriaSelecionada = (ehGerente && filtroCategoria) ? filtroCategoria.value : "todos";

    const produtosFiltrados = categoriaSelecionada === "todos"
        ? todosProdutos
        : todosProdutos.filter((p) => p.categoria === categoriaSelecionada);

    listaProdutos.innerHTML = "";
    selectProdutoMov.innerHTML = "";

    if (produtosFiltrados.length === 0) {
        const vazio = document.createElement("li");
        vazio.className = "item-vazio";
        vazio.textContent = "Nenhuma mercadoria encontrada neste setor.";
        listaProdutos.appendChild(vazio);

        const opcaoVazia = document.createElement("option");
        opcaoVazia.value = "";
        opcaoVazia.textContent = "Sem produtos disponíveis";
        selectProdutoMov.appendChild(opcaoVazia);
        return;
    }

    for (const produto of produtosFiltrados) {
        const critico = estaComEstoqueBaixo(produto);
        const item = document.createElement("li");
        const blocoInfo = document.createElement("div");

        const spanNome = document.createElement("span");
        spanNome.textContent = produto.nome;
        blocoInfo.appendChild(spanNome);

        if (ehGerente || produto.categoria === "geral") {
            const tagSetor = document.createElement("span");
            tagSetor.className = "tag-setor";
            tagSetor.textContent = NOMES_SETOR[produto.categoria] || produto.categoria;
            blocoInfo.appendChild(tagSetor);
        }

        if (critico) {
            const tagBaixo = document.createElement("span");
            tagBaixo.className = "tag-baixo";
            tagBaixo.textContent = "BAIXO";
            blocoInfo.appendChild(tagBaixo);
        }

        // ---> AQUI ENTRAM OS BOTÕES DE EDITAR E EXCLUIR (SÓ PARA GERENTES) <---
        if (ehGerente) {
            const barraAcoes = document.createElement("div");
            barraAcoes.className = "acoes-item";

            const btnEditar = document.createElement("button");
            btnEditar.type = "button";
            btnEditar.className = "btn-acao-mini";
            btnEditar.textContent = "Editar";
            btnEditar.addEventListener("click", () => abrirModalEdicao(produto));

            const btnExcluir = document.createElement("button");
            btnExcluir.type = "button";
            btnExcluir.className = "btn-acao-mini btn-acao-excluir";
            btnExcluir.textContent = "Excluir";
            btnExcluir.addEventListener("click", () => confirmarExclusaoProduto(produto));

            barraAcoes.appendChild(btnEditar);
            barraAcoes.appendChild(btnExcluir);
            blocoInfo.appendChild(barraAcoes);
        }
        // ---> FIM DO BLOCO DOS BOTÕES <---

        const blocoSaldo = document.createElement("div");
        const spanSaldo = document.createElement("strong");
        if (critico) {
            spanSaldo.className = "saldo-critico";
        }
        spanSaldo.textContent = `${produto.quantidade_atual} ${produto.unidade}`;
        blocoSaldo.appendChild(spanSaldo);

        if (parseFloat(produto.estoque_minimo || 0) > 0) {
            const subMinimo = document.createElement("span");
            subMinimo.className = "texto-minimo";
            subMinimo.textContent = `mín: ${produto.estoque_minimo} ${produto.unidade}`;
            blocoSaldo.appendChild(subMinimo);
        }

        item.appendChild(blocoInfo);
        item.appendChild(blocoSaldo);
        listaProdutos.appendChild(item);

        const opcao = document.createElement("option");
        opcao.value = produto.id_produto;
        const prefixoSetor = ehGerente ? `[${NOMES_SETOR[produto.categoria] || produto.categoria}] ` : "";
        opcao.textContent = `${prefixoSetor}${produto.nome} (${produto.quantidade_atual} ${produto.unidade})`;
        selectProdutoMov.appendChild(opcao);
    }
}

async function carregarProdutos() {
    const resposta = await fetch("/api/produtos");
    const produtos = await resposta.json();

    if (!resposta.ok || !Array.isArray(produtos)) {
        return;
    }

    todosProdutos = produtos;
    renderizarProdutos();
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
        const nomeSetor = NOMES_SETOR[mov.categoria] || mov.categoria || "";
        detalhe.textContent = `Por ${formatarNome(mov.username)} (${nomeSetor}) • ${mov.data_hora}`;

        blocoTexto.appendChild(tag);
        blocoTexto.appendChild(textoPrincipal);
        blocoTexto.appendChild(detalhe);

        if (mov.observacao) {
            const nota = document.createElement("span");
            nota.className = "nota-auditoria";
            nota.textContent = `✎ ${mov.observacao}`;
            blocoTexto.appendChild(nota);
        }

        const btnCorrigir = document.createElement("button");
        btnCorrigir.type = "button";
        btnCorrigir.className = "btn-acao-mini";
        btnCorrigir.textContent = "Corrigir";
        btnCorrigir.addEventListener("click", () => abrirModalCorrecao(mov));

        item.appendChild(blocoTexto);
        item.appendChild(btnCorrigir);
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
            usuarioAtual = data.usuario || null;
            telaLogin.hidden = true;
            painelEstoque.hidden = false;
            inputSenha.value = "";
            if (filtroCategoria) filtroCategoria.value = "todos";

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

if (btnAbaOperacao && btnAbaCadastro) {
    btnAbaOperacao.addEventListener("click", () => alternarAba("operacao"));
    btnAbaCadastro.addEventListener("click", () => alternarAba("cadastro"));
}

if (filtroCategoria) {
    filtroCategoria.addEventListener("change", renderizarProdutos);
}

if (btnSair) {
    btnSair.addEventListener("click", async () => {
        try {
            await fetch("/api/logout", { method: "POST" });
        } catch (err) {
            // Segue limpando a tela mesmo se falhar rede
        }
        usuarioAtual = null;
        todosProdutos = [];
        painelEstoque.hidden = true;
        telaLogin.hidden = false;
        inputUsuario.value = "";
        inputSenha.value = "";
        mensagemErro.textContent = "";
    });
}

btnCadastrarProduto.addEventListener("click", async () => {
    const nome = inputNomeProduto.value.trim();
    const categoria = selectCategoriaProduto.value;
    const unidade = selectUnidadeProduto.value;
    const quantidade = inputQtdInicial.value === "" ? 0 : parseFloat(inputQtdInicial.value);
    const estoqueMinimo = inputEstoqueMinimo.value === "" ? 0 : parseFloat(inputEstoqueMinimo.value);

    mensagemCadastro.textContent = "";

    if (!nome) {
        mensagemCadastro.textContent = "Informe o nome da mercadoria.";
        return;
    }

    try {
        const resposta = await fetch("/api/produtos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nome: nome,
                categoria: categoria,
                quantidade_atual: isNaN(quantidade) ? 0 : quantidade,
                estoque_minimo: isNaN(estoqueMinimo) ? 0 : estoqueMinimo,
                unidade: unidade
            })
        });

        const data = await resposta.json();

        if (resposta.ok && data.ok) {
            inputNomeProduto.value = "";
            inputQtdInicial.value = "";
            inputEstoqueMinimo.value = "";
            mensagemCadastro.textContent = "Mercadoria cadastrada com sucesso!";
            await carregarProdutos();
        } else {
            mensagemCadastro.textContent = data.erro || "Não foi possível cadastrar a mercadoria.";
        }
    } catch (err) {
        mensagemCadastro.textContent = "Erro de conexão ao cadastrar mercadoria.";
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
            await carregarProdutos();
            await carregarMovimentacoes();
        } else {
            mensagemMov.textContent = data.erro || "Erro ao registrar movimentação.";
        }
    } catch (err) {
        mensagemMov.textContent = "Erro de conexão ao registrar movimentação.";
    }
});

function abrirModalEdicao(produto) {
    if (!modalEdicao) return;

    editIdProduto.value = produto.id_produto;
    editNome.value = produto.nome;
    editCategoria.value = produto.categoria;
    editUnidade.value = produto.unidade;
    editEstoqueMinimo.value = produto.estoque_minimo || 0;
    mensagemEdicao.textContent = "";
    modalEdicao.hidden = false;
}

function fecharModalEdicao() {
    if (modalEdicao) {
        modalEdicao.hidden = true;
    }
}

if (btnCancelarEdicao) {
    btnCancelarEdicao.addEventListener("click", fecharModalEdicao);
}

if (btnSalvarEdicao) {
    btnSalvarEdicao.addEventListener("click", async () => {
        const id = editIdProduto.value;
        const nome = editNome.value.trim();
        const categoria = editCategoria.value;
        const unidade = editUnidade.value;
        const estoqueMinimo = editEstoqueMinimo.value === "" ? 0 : parseFloat(editEstoqueMinimo.value);

        mensagemEdicao.textContent = "";

        if (!nome) {
            mensagemEdicao.textContent = "O nome da mercadoria não pode ficar vazio.";
            return;
        }

        try {
            const resposta = await fetch(`/api/produtos/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    nome: nome,
                    categoria: categoria,
                    unidade: unidade,
                    estoque_minimo: isNaN(estoqueMinimo) ? 0 : estoqueMinimo
                })
            });

            const data = await resposta.json();

            if (resposta.ok && data.ok) {
                fecharModalEdicao();
                await carregarProdutos();
                await carregarMovimentacoes();
            } else {
                mensagemEdicao.textContent = data.erro || "Erro ao salvar alterações.";
            }
        } catch (err) {
            mensagemEdicao.textContent = "Erro de conexão ao editar mercadoria.";
        }
    });
}

async function confirmarExclusaoProduto(produto) {
    const confirmar = window.confirm(
        `Deseja realmente excluir "${produto.nome}" do estoque ativo?\n(O histórico antigo de movimentações será preservado.)`
    );

    if (!confirmar) return;

    try {
        const resposta = await fetch(`/api/produtos/${produto.id_produto}`, {
            method: "DELETE"
        });
        const data = await resposta.json();

        if (resposta.ok && data.ok) {
            await carregarProdutos();
        } else {
            alert(data.erro || "Não foi possível excluir a mercadoria.");
        }
    } catch (err) {
        alert("Erro de conexão ao excluir mercadoria.");
    }
}

function abrirModalCorrecao(mov) {
    if (!modalCorrecao) return;

    const ehGerente = usuarioAtual && usuarioAtual.perfil === "gerente";
    const tipoLabel = mov.tipo === "entrada" ? "ENTRADA" : "SAÍDA";

    corrIdMov.value = mov.id_movimentacao;
    corrResumo.textContent = `${tipoLabel} • ${mov.produto_nome} (registrado: ${mov.quantidade} ${mov.unidade})`;
    corrNovaQtd.value = mov.quantidade;
    corrGerenteUser.value = "";
    corrGerenteSenha.value = "";
    mensagemCorrecao.textContent = "";

    // Se quem está logado é da equipe, exige login e senha de um gerente
    blocoAutGerente.hidden = ehGerente;
    modalCorrecao.hidden = false;
}

function fecharModalCorrecao() {
    if (modalCorrecao) {
        modalCorrecao.hidden = true;
    }
}

if (btnCancelarCorrecao) {
    btnCancelarCorrecao.addEventListener("click", fecharModalCorrecao);
}

if (btnSalvarCorrecao) {
    btnSalvarCorrecao.addEventListener("click", async () => {
        const idMov = corrIdMov.value;
        const novaQtd = parseFloat(corrNovaQtd.value);
        const ehGerente = usuarioAtual && usuarioAtual.perfil === "gerente";

        mensagemCorrecao.textContent = "";

        if (isNaN(novaQtd) || novaQtd < 0) {
            mensagemCorrecao.textContent = "Informe uma quantidade válida (0 ou maior).";
            return;
        }

        const payload = { nova_quantidade: novaQtd };

        if (!ehGerente) {
            const gUser = corrGerenteUser.value.trim();
            const gSenha = corrGerenteSenha.value;

            if (!gUser || !gSenha) {
                mensagemCorrecao.textContent = "Peça ao gerente para preencher usuário e senha.";
                return;
            }

            payload.gerente_username = gUser;
            payload.gerente_senha = gSenha;
        }

        try {
            const resposta = await fetch(`/api/movimentacoes/${idMov}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await resposta.json();

            if (resposta.ok && data.ok) {
                fecharModalCorrecao();
                await carregarProdutos();
                await carregarMovimentacoes();
            } else {
                mensagemCorrecao.textContent = data.erro || "Não foi possível corrigir a movimentação.";
            }
        } catch (err) {
            mensagemCorrecao.textContent = "Erro de conexão ao corrigir movimentação.";
        }
    });
}

function abrirModalSenha() {
    if (!modalSenha) return;

    inputSenhaAtual.value = "";
    inputNovaSenha.value = "";
    inputConfirmarNovaSenha.value = "";
    mensagemSenha.textContent = "";
    modalSenha.hidden = false;
}

function fecharModalSenha() {
    if (modalSenha) {
        modalSenha.hidden = true;
    }
}

if (btnAbrirSenha) {
    btnAbrirSenha.addEventListener("click", abrirModalSenha);
}

if (btnCancelarSenha) {
    btnCancelarSenha.addEventListener("click", fecharModalSenha);
}

if (btnSalvarSenha) {
    btnSalvarSenha.addEventListener("click", async () => {
        const senhaAtual = inputSenhaAtual.value;
        const novaSenha = inputNovaSenha.value;
        const confirmar = inputConfirmarNovaSenha.value;

        mensagemSenha.textContent = "";

        if (!senhaAtual || !novaSenha || !confirmar) {
            mensagemSenha.textContent = "Preencha todos os campos.";
            return;
        }

        if (novaSenha.length < 4) {
            mensagemSenha.textContent = "A nova senha deve ter pelo menos 4 caracteres.";
            return;
        }

        if (novaSenha !== confirmar) {
            mensagemSenha.textContent = "A nova senha e a confirmação não coincidem.";
            return;
        }

        try {
            const resposta = await fetch("/api/usuario/senha", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    senha_atual: senhaAtual,
                    nova_senha: novaSenha
                })
            });

            const data = await resposta.json();

            if (resposta.ok && data.ok) {
                fecharModalSenha();
                alert("Senha atualizada com sucesso!");
            } else {
                mensagemSenha.textContent = data.erro || "Não foi possível alterar a senha.";
            }
        } catch (err) {
            mensagemSenha.textContent = "Erro de conexão ao alterar senha.";
        }
    });
}