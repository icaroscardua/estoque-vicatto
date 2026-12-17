const inputUsuario = document.getElementById("usuario");
const inputSenha = document.getElementById("senha");
const btnLogin = document.getElementById("btn-login");
const btnSair = document.getElementById("btn-sair");
const mensagemErro = document.getElementById("mensagem-erro");
const telaLogin = document.getElementById("tela-login");
const painelEstoque = document.getElementById("painel-estoque");

const saudacaoUsuario = document.getElementById("saudacao-usuario");
const badgePerfil = document.getElementById("badge-perfil");

const btnMenuHamburguer = document.getElementById("btn-menu-hamburguer");
const btnFecharGaveta = document.getElementById("btn-fechar-gaveta");
const gavetaLateral = document.getElementById("gaveta-lateral");
const backdropGaveta = document.getElementById("backdrop-gaveta");

const btnTelaAvisos = document.getElementById("btn-tela-avisos");
const btnTelaEstoque = document.getElementById("btn-tela-estoque");
const btnTelaMovimentar = document.getElementById("btn-tela-movimentar");
const btnTelaMovimentacoes = document.getElementById("btn-tela-movimentacoes");
const btnTelaCadastro = document.getElementById("btn-tela-cadastro");

const abaAvisos = document.getElementById("aba-avisos");
const abaEstoque = document.getElementById("aba-estoque");
const abaMovimentar = document.getElementById("aba-movimentar");
const abaMovimentacoes = document.getElementById("aba-movimentacoes");
const abaCadastro = document.getElementById("aba-cadastro");

const inputNomeProduto = document.getElementById("nome-produto");
const selectCategoriaProduto = document.getElementById("categoria-produto");
const inputQtdInicial = document.getElementById("qtd-inicial");
const inputEstoqueMinimo = document.getElementById("estoque-minimo");
const selectUnidadeProduto = document.getElementById("unidade-produto");
const checkPerecivelProduto = document.getElementById("perecivel-produto");
const blocoValidadeCadastro = document.getElementById("bloco-validade-cadastro");
const inputValidadeCadastro = document.getElementById("validade-cadastro");
const btnCadastrarProduto = document.getElementById("btn-cadastrar-produto");
const mensagemCadastro = document.getElementById("mensagem-cadastro");

const filtroCategoria = document.getElementById("filtro-categoria");
const listaProdutos = document.getElementById("lista-produtos");

const selectProdutoMov = document.getElementById("produto-movimentacao");
const selectTipoMov = document.getElementById("tipo-movimentacao");
const inputQtdMov = document.getElementById("qtd-movimentacao");
const blocoValidadeMov = document.getElementById("bloco-validade-mov");
const inputValidadeMov = document.getElementById("validade-movimentacao");
const btnRegistrarMov = document.getElementById("btn-registrar-mov");
const mensagemMov = document.getElementById("mensagem-mov");
const listaMovimentacoes = document.getElementById("lista-movimentacoes");

const wrapFiltroMovSetor = document.getElementById("wrap-filtro-mov-setor");
const filtroMovSetor = document.getElementById("filtro-mov-setor");
const filtroMovUsuario = document.getElementById("filtro-mov-usuario");
const filtroMovInicio = document.getElementById("filtro-mov-inicio");
const filtroMovFim = document.getElementById("filtro-mov-fim");
const btnFiltrarMov = document.getElementById("btn-filtrar-mov");
const btnLimparFiltrosMov = document.getElementById("btn-limpar-filtros-mov");

const painelAlertas = document.getElementById("painel-alertas");
const tituloAlerta = document.getElementById("titulo-alerta");
const listaAlertas = document.getElementById("lista-alertas");

const painelRetiradas = document.getElementById("painel-retiradas");
const tituloRetiradas = document.getElementById("titulo-retiradas");
const listaRetiradas = document.getElementById("lista-retiradas");

const painelValidade = document.getElementById("painel-validade");
const listaValidade = document.getElementById("lista-validade");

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

const pdfTipoPeriodo = document.getElementById("pdf-tipo-periodo");
const blocoPdfMensal = document.getElementById("bloco-pdf-mensal");
const blocoPdfPeriodo = document.getElementById("bloco-pdf-periodo");
const pdfMes = document.getElementById("pdf-mes");
const pdfDataInicio = document.getElementById("pdf-data-inicio");
const pdfDataFim = document.getElementById("pdf-data-fim");
const btnBaixarPdf = document.getElementById("btn-baixar-pdf");
const mensagemPdf = document.getElementById("mensagem-pdf");

let usuarioAtual = null;
let todosProdutos = [];

const NOMES_SETOR = {
    salao: "Salão",
    bar: "Bar",
    cozinha: "Cozinha",
    geral: "Geral",
    todos: "Todos"
};

const ROTULOS_FAIXA_VALIDADE = {
    hoje: "VENCE HOJE",
    "3_dias": "ATÉ 3 DIAS",
    "7_dias": "ATÉ 1 SEMANA",
    "14_dias": "ATÉ 2 SEMANAS"
};

function formatarNome(nome) {
    if (!nome) return "";
    return nome.charAt(0).toUpperCase() + nome.slice(1);
}

function abrirGaveta() {
    if (gavetaLateral) gavetaLateral.hidden = false;
    if (backdropGaveta) backdropGaveta.hidden = false;
    if (btnMenuHamburguer) btnMenuHamburguer.setAttribute("aria-expanded", "true");
}

function fecharGaveta() {
    if (gavetaLateral) gavetaLateral.hidden = true;
    if (backdropGaveta) backdropGaveta.hidden = true;
    if (btnMenuHamburguer) btnMenuHamburguer.setAttribute("aria-expanded", "false");
}

function alternarTela(nomeTela) {
    const ehGerente = Boolean(usuarioAtual && usuarioAtual.perfil === "gerente");
    const telaValida = nomeTela === "cadastro" && !ehGerente ? "avisos" : nomeTela;

    if (abaAvisos) abaAvisos.hidden = telaValida !== "avisos";
    if (abaEstoque) abaEstoque.hidden = telaValida !== "estoque";
    if (abaMovimentar) abaMovimentar.hidden = telaValida !== "movimentar";
    if (abaMovimentacoes) abaMovimentacoes.hidden = telaValida !== "movimentacoes";
    if (abaCadastro) abaCadastro.hidden = telaValida !== "cadastro";

    if (btnTelaAvisos) btnTelaAvisos.classList.toggle("ativa", telaValida === "avisos");
    if (btnTelaEstoque) btnTelaEstoque.classList.toggle("ativa", telaValida === "estoque");
    if (btnTelaMovimentar) btnTelaMovimentar.classList.toggle("ativa", telaValida === "movimentar");
    if (btnTelaMovimentacoes) btnTelaMovimentacoes.classList.toggle("ativa", telaValida === "movimentacoes");
    if (btnTelaCadastro) btnTelaCadastro.classList.toggle("ativa", telaValida === "cadastro");

    if (mensagemCadastro) mensagemCadastro.textContent = "";
    if (mensagemMov) mensagemMov.textContent = "";
    if (mensagemPdf) mensagemPdf.textContent = "";

    fecharGaveta();
}

function atualizarCamposValidadeCadastro() {
    if (!checkPerecivelProduto || !blocoValidadeCadastro) return;

    const ehPerecivel = checkPerecivelProduto.checked;
    blocoValidadeCadastro.hidden = !ehPerecivel;

    if (!ehPerecivel && inputValidadeCadastro) {
        inputValidadeCadastro.value = "";
    }
}

function atualizarCamposValidadeMovimentacao() {
    if (!blocoValidadeMov || !selectProdutoMov || !selectTipoMov) return;
    const idSel = parseInt(selectProdutoMov.value, 10);
    const produto = todosProdutos.find((p) => parseInt(p.id_produto, 10) === idSel);
    const ehEntrada = selectTipoMov.value === "entrada";
    const temFlagPerecivel = produto && Object.prototype.hasOwnProperty.call(produto, "perecivel");
    const ehPerecivel = temFlagPerecivel ? parseInt(produto.perecivel || 0, 10) === 1 : true;

    const mostrar = ehEntrada && ehPerecivel;
    blocoValidadeMov.hidden = !mostrar;
    if (!mostrar && inputValidadeMov) {
        inputValidadeMov.value = "";
    }
}

function inicializarPadraoPdf() {
    if (pdfMes && !pdfMes.value) {
        const agora = new Date();
        const ano = agora.getFullYear();
        const mes = String(agora.getMonth() + 1).padStart(2, "0");
        pdfMes.value = `${ano}-${mes}`;
    }
    atualizarModoPdf();
}

function atualizarModoPdf() {
    if (!pdfTipoPeriodo || !blocoPdfMensal || !blocoPdfPeriodo) return;
    const ehMensal = pdfTipoPeriodo.value === "mensal";
    blocoPdfMensal.hidden = !ehMensal;
    blocoPdfPeriodo.hidden = ehMensal;
    if (mensagemPdf) mensagemPdf.textContent = "";
}

function aplicarPermissoesPorPerfil() {
    const perfil = usuarioAtual ? usuarioAtual.perfil : null;
    const setor = usuarioAtual ? usuarioAtual.setor : null;
    const ehGerente = perfil === "gerente";

    if (btnTelaCadastro) {
        btnTelaCadastro.hidden = !ehGerente;
    }

    if (saudacaoUsuario && usuarioAtual) {
        saudacaoUsuario.textContent = `Olá, ${formatarNome(usuarioAtual.username)}`;
    }

    if (badgePerfil) {
        badgePerfil.textContent = ehGerente ? "GERENTE" : (NOMES_SETOR[setor] || setor || "");
    }

    if (filtroCategoria) {
        filtroCategoria.hidden = !ehGerente;
        if (!ehGerente) {
            filtroCategoria.value = "todos";
        }
    }

    if (wrapFiltroMovSetor) {
        wrapFiltroMovSetor.hidden = !ehGerente;
        if (!ehGerente && filtroMovSetor) {
            filtroMovSetor.value = "todos";
        }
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

    alternarTela("avisos");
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

function renderizarAlertasValidade(dados) {
    const ehGerente = usuarioAtual && usuarioAtual.perfil === "gerente";
    const avisos = (dados && Array.isArray(dados.avisos)) ? dados.avisos : [];
    const retiradas = (dados && Array.isArray(dados.pedidos_retirada)) ? dados.pedidos_retirada : [];

    if (painelRetiradas && tituloRetiradas && listaRetiradas) {
        if (retiradas.length === 0) {
            painelRetiradas.hidden = true;
            listaRetiradas.innerHTML = "";
        } else {
            painelRetiradas.hidden = false;
            tituloRetiradas.textContent = retiradas.length === 1
                ? "Pedido de retirada: 1 lote vencido baixado automaticamente"
                : `Pedidos de retirada: ${retiradas.length} lotes vencidos baixados automaticamente`;
            listaRetiradas.innerHTML = "";

            for (const itemRet of retiradas) {
                const li = document.createElement("li");
                const setorTxt = ehGerente ? ` [${NOMES_SETOR[itemRet.categoria] || itemRet.categoria}]` : "";
                const span = document.createElement("span");
                span.textContent = `• Retirar ${itemRet.produto_nome}${setorTxt} — ${itemRet.quantidade_baixada} ${itemRet.unidade} (vencido em ${itemRet.data_validade})`;

                const btnDisp = document.createElement("button");
                btnDisp.type = "button";
                btnDisp.className = "btn-acao-mini";
                btnDisp.textContent = "Retirado";
                btnDisp.addEventListener("click", async () => {
                    await fetch(`/api/alertas-vencimento/retirada/${itemRet.id_lote}/dispensar`, {
                        method: "PUT"
                    });
                    await carregarAlertasValidade();
                });

                li.appendChild(span);
                li.appendChild(btnDisp);
                listaRetiradas.appendChild(li);
            }
        }
    }

    if (painelValidade && listaValidade) {
        if (avisos.length === 0) {
            painelValidade.hidden = true;
            listaValidade.innerHTML = "";
        } else {
            painelValidade.hidden = false;
            listaValidade.innerHTML = "";

            for (const av of avisos) {
                const li = document.createElement("li");
                const setorTxt = ehGerente ? ` (${NOMES_SETOR[av.categoria] || av.categoria})` : "";
                const rotulo = ROTULOS_FAIXA_VALIDADE[av.faixa] || `${av.dias_restantes}d`;
                li.textContent = `[${rotulo}] ${av.produto_nome}${setorTxt}: ${av.quantidade_restante} ${av.unidade} • Validade: ${av.data_validade}`;
                listaValidade.appendChild(li);
            }
        }
    }
}

async function carregarAlertasValidade() {
    try {
        const resposta = await fetch("/api/alertas-vencimento");
        const dados = await resposta.json();
        if (resposta.ok && dados && dados.ok) {
            renderizarAlertasValidade(dados);
        }
    } catch (err) {
        // Falha silenciosa para não travar o painel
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
        atualizarCamposValidadeMovimentacao();
        return;
    }

    for (const produto of produtosFiltrados) {
        const critico = estaComEstoqueBaixo(produto);
        const item = document.createElement("li");
        const blocoInfo = document.createElement("div");

        const spanNome = document.createElement("span");
        spanNome.textContent = produto.nome;
        blocoInfo.appendChild(spanNome);

        if (parseInt(produto.perecivel || 0, 10) === 1) {
            const tagPerec = document.createElement("span");
            tagPerec.className = "tag-setor";
            tagPerec.textContent = "Perecível";
            blocoInfo.appendChild(tagPerec);
        }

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

    atualizarCamposValidadeMovimentacao();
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

function montarUrlMovimentacoes() {
    const params = new URLSearchParams();
    const ehGerente = usuarioAtual && usuarioAtual.perfil === "gerente";

    if (ehGerente && filtroMovSetor && filtroMovSetor.value !== "todos") {
        params.set("setor", filtroMovSetor.value);
    }

    if (filtroMovUsuario && filtroMovUsuario.value.trim()) {
        params.set("usuario", filtroMovUsuario.value.trim());
    }

    if (filtroMovInicio && filtroMovInicio.value) {
        params.set("data_inicio", filtroMovInicio.value);
    }

    if (filtroMovFim && filtroMovFim.value) {
        params.set("data_fim", filtroMovFim.value);
    }

    const qs = params.toString();
    return qs ? `/api/movimentacoes?${qs}` : "/api/movimentacoes";
}

async function carregarMovimentacoes() {
    const resposta = await fetch(montarUrlMovimentacoes());
    const dados = await resposta.json();

    if (!resposta.ok || !Array.isArray(dados)) {
        return;
    }

    listaMovimentacoes.innerHTML = "";

    if (dados.length === 0) {
        const vazio = document.createElement("li");
        vazio.className = "item-vazio";
        vazio.textContent = "Nenhuma movimentação encontrada.";
        listaMovimentacoes.appendChild(vazio);
        return;
    }

    for (const mov of dados) {
        const item = document.createElement("li");
        const blocoTexto = document.createElement("div");

        const tag = document.createElement("span");
        if (mov.tipo === "entrada") {
            tag.className = "tag-mov tag-entrada";
            tag.textContent = "ENTRADA";
        } else if (mov.tipo === "vencimento") {
            tag.className = "tag-mov tag-baixo";
            tag.textContent = "VENCIMENTO";
        } else {
            tag.className = "tag-mov tag-saida";
            tag.textContent = "SAÍDA";
        }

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
            await carregarAlertasValidade();
            await carregarMovimentacoes();
            inicializarPadraoPdf();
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

if (btnMenuHamburguer) {
    btnMenuHamburguer.addEventListener("click", () => {
        const estaAberta = gavetaLateral && !gavetaLateral.hidden;
        if (estaAberta) fecharGaveta();
        else abrirGaveta();
    });
}
if (btnFecharGaveta) btnFecharGaveta.addEventListener("click", fecharGaveta);
if (backdropGaveta) backdropGaveta.addEventListener("click", fecharGaveta);

if (btnTelaAvisos) btnTelaAvisos.addEventListener("click", () => alternarTela("avisos"));
if (btnTelaEstoque) btnTelaEstoque.addEventListener("click", () => alternarTela("estoque"));
if (btnTelaMovimentar) btnTelaMovimentar.addEventListener("click", () => alternarTela("movimentar"));
if (btnTelaMovimentacoes) btnTelaMovimentacoes.addEventListener("click", () => alternarTela("movimentacoes"));
if (btnTelaCadastro) btnTelaCadastro.addEventListener("click", () => alternarTela("cadastro"));

if (pdfTipoPeriodo) {
    pdfTipoPeriodo.addEventListener("change", atualizarModoPdf);
}

if (btnBaixarPdf) {
    btnBaixarPdf.addEventListener("click", async () => {
        if (mensagemPdf) mensagemPdf.textContent = "";

        const ehGerente = usuarioAtual && usuarioAtual.perfil === "gerente";
        const params = new URLSearchParams();

        if (ehGerente && filtroMovSetor && filtroMovSetor.value !== "todos") {
            params.set("setor", filtroMovSetor.value);
        }

        const tipo = pdfTipoPeriodo ? pdfTipoPeriodo.value : "mensal";

        if (tipo === "mensal") {
            const mesVal = pdfMes ? pdfMes.value : "";
            if (!mesVal) {
                if (mensagemPdf) mensagemPdf.textContent = "Selecione o mês de referência.";
                return;
            }
            params.set("mes", mesVal);
        } else {
            const inicioVal = pdfDataInicio ? pdfDataInicio.value : "";
            const fimVal = pdfDataFim ? pdfDataFim.value : "";
            if (!inicioVal || !fimVal) {
                if (mensagemPdf) mensagemPdf.textContent = "Informe a data inicial e a data final.";
                return;
            }
            if (inicioVal > fimVal) {
                if (mensagemPdf) mensagemPdf.textContent = "A data inicial não pode ser maior que a final.";
                return;
            }
            params.set("data_inicio", inicioVal);
            params.set("data_fim", fimVal);
        }

        try {
            const resposta = await fetch(`/api/relatorio-pdf?${params.toString()}`);
            if (!resposta.ok) {
                let erroMsg = "Não foi possível gerar o PDF.";
                try {
                    const errJson = await resposta.json();
                    if (errJson && errJson.erro) erroMsg = errJson.erro;
                } catch (_) {
                    // Ignora se não for JSON
                }
                if (mensagemPdf) mensagemPdf.textContent = erroMsg;
                return;
            }

            const blob = await resposta.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");

            const disposition = resposta.headers.get("Content-Disposition") || "";
            const matchNome = disposition.match(/filename="?([^"]+)"?/i);
            link.href = url;
            link.download = matchNome ? matchNome[1] : "relatorio-vicatto.pdf";

            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            if (mensagemPdf) mensagemPdf.textContent = "Relatório PDF gerado com sucesso!";
        } catch (err) {
            if (mensagemPdf) mensagemPdf.textContent = "Erro de conexão ao baixar o PDF.";
        }
    });
}

if (filtroCategoria) {
    filtroCategoria.addEventListener("change", renderizarProdutos);
}

if (checkPerecivelProduto) {
    checkPerecivelProduto.addEventListener("change", atualizarCamposValidadeCadastro);
}

if (selectProdutoMov) {
    selectProdutoMov.addEventListener("change", atualizarCamposValidadeMovimentacao);
}

if (selectTipoMov) {
    selectTipoMov.addEventListener("change", atualizarCamposValidadeMovimentacao);
}

if (btnFiltrarMov) {
    btnFiltrarMov.addEventListener("click", carregarMovimentacoes);
}

if (btnLimparFiltrosMov) {
    btnLimparFiltrosMov.addEventListener("click", async () => {
        if (filtroMovSetor) filtroMovSetor.value = "todos";
        if (filtroMovUsuario) filtroMovUsuario.value = "";
        if (filtroMovInicio) filtroMovInicio.value = "";
        if (filtroMovFim) filtroMovFim.value = "";
        await carregarMovimentacoes();
    });
}

if (btnSair) {
    btnSair.addEventListener("click", async () => {
        try {
            await fetch("/api/logout", { method: "POST" });
        } catch (err) {
            // Segue limpando a tela mesmo se falhar rede
        }
        fecharGaveta();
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
    const perecivel = Boolean(checkPerecivelProduto && checkPerecivelProduto.checked);
    const dataValidade = (perecivel && inputValidadeCadastro && inputValidadeCadastro.value)
        ? inputValidadeCadastro.value
        : null;

    mensagemCadastro.textContent = "";

    if (!nome) {
        mensagemCadastro.textContent = "Informe o nome da mercadoria.";
        return;
    }

    if (perecivel && quantidade > 0 && !dataValidade) {
        mensagemCadastro.textContent = "Informe a data de validade do lote inicial.";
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
                unidade: unidade,
                perecivel: perecivel,
                data_validade: dataValidade
            })
        });

        const data = await resposta.json();

        if (resposta.ok && data.ok) {
            inputNomeProduto.value = "";
            inputQtdInicial.value = "";
            inputEstoqueMinimo.value = "";
            if (checkPerecivelProduto) checkPerecivelProduto.checked = false;
            atualizarCamposValidadeCadastro();
            mensagemCadastro.textContent = "Mercadoria cadastrada com sucesso!";
            await carregarProdutos();
            await carregarAlertasValidade();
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
    const dataValidade = (blocoValidadeMov && !blocoValidadeMov.hidden && inputValidadeMov)
        ? inputValidadeMov.value
        : null;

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
        const payload = {
            produto_id: produtoId,
            tipo: tipo,
            quantidade: quantidade
        };
        if (dataValidade) {
            payload.data_validade = dataValidade;
        }

        const resposta = await fetch("/api/movimentacoes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await resposta.json();

        if (resposta.ok && data.ok) {
            inputQtdMov.value = "";
            if (inputValidadeMov) inputValidadeMov.value = "";
            mensagemMov.textContent = "Movimentação registrada!";
            await carregarProdutos();
            await carregarAlertasValidade();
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
            await carregarAlertasValidade();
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
    const tipoLabel = mov.tipo === "entrada"
        ? "ENTRADA"
        : (mov.tipo === "vencimento" ? "VENCIMENTO" : "SAÍDA");

    corrIdMov.value = mov.id_movimentacao;
    corrResumo.textContent = `${tipoLabel} • ${mov.produto_nome} (registrado: ${mov.quantidade} ${mov.unidade})`;
    corrNovaQtd.value = mov.quantidade;
    corrGerenteUser.value = "";
    corrGerenteSenha.value = "";
    mensagemCorrecao.textContent = "";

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
                await carregarAlertasValidade();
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