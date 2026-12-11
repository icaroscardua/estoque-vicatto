const inputUsuario = document.getElementById("usuario");
const inputSenha = document.getElementById("senha");
const btnLogin = document.getElementById("btn-login");
const mensagemErro = document.getElementById("mensagem-erro");
const telaLogin = document.getElementById("tela-login");
const painelEstoque = document.getElementById("painel-estoque");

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