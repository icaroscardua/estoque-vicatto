from flask import Flask, session, request, jsonify, render_template
from database import inicializar_db, verificar_login, criar_usuarios_iniciais, listar_produtos, cadastrar_produto, registrar_movimentacao

app = Flask(__name__)
app.secret_key = "chave-temporaria-pizzaria"
inicializar_db()
criar_usuarios_iniciais()

@app.route("/")
def mensagem():
    return render_template("index.html")

@app.route("/api/login", methods=["POST"])
def login():
    dados = request.get_json() or {}
    username = dados.get("username")
    senha = dados.get("senha")

    usuario = verificar_login(username, senha)

    if usuario:
        session["id_usuario"] = usuario["id"]
        session["perfil"] = usuario["perfil"]
        return jsonify({"ok": True, "usuario": usuario}), 200
    else:
        return jsonify({"ok": False, "erro": "Usuário ou senha inválidos"}), 401

@app.route("/api/produtos", methods=["GET", "POST"])
def produtos():
    if request.method == "GET":
        lista = listar_produtos()
        return jsonify(lista), 200

    if request.method == "POST":
        dados = request.get_json() or {}
        nome = dados.get("nome")
        unidade = dados.get("unidade")
        quantidade = float(dados.get("quantidade_atual", 0))
        cadastrar_produto(nome, quantidade, unidade)
        return jsonify({"ok": True}), 201

@app.route("/api/movimentacoes", methods=["POST"])
def movimentacoes():
    usuario_id = session.get("id_usuario")
    dados = request.get_json() or {}
    
    if not usuario_id:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401

    produto_id = dados.get("produto_id")
    tipo = dados.get("tipo")
    quantidade = float(dados.get("quantidade", 0))

    registrar_movimentacao(produto_id, usuario_id, tipo, quantidade)
    return jsonify({"ok": True}), 201


if __name__ == "__main__":
    app.run(debug=True)