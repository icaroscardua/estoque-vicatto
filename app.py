from flask import Flask, session, request, jsonify, render_template
from database import inicializar_db, verificar_login, criar_usuarios_iniciais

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
        return jsonify({"ok": True, "usuario": usuario}),200
    else:
        return jsonify({"ok": False, "erro": "Usuário ou senha inválidos"}),401

if __name__ == "__main__":
    app.run(debug=True)