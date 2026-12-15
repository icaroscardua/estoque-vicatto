from flask import Flask, render_template, request, jsonify, session
from database import (
    inicializar_db,
    criar_usuarios_iniciais,
    verificar_login,
    listar_produtos,
    cadastrar_produto,
    editar_produto,
    excluir_produto,
    registrar_movimentacao,
    listar_movimentacoes,
)

app = Flask(__name__)
app.secret_key = "chave-secreta-vicatto"

inicializar_db()
criar_usuarios_iniciais()


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/login", methods=["POST"])
def login():
    dados = request.get_json() or {}
    username = dados.get("username", "")
    senha = dados.get("senha", "")

    usuario = verificar_login(username, senha)
    if usuario:
        session["id_usuario"] = usuario["id"]
        session["username"] = usuario["username"]
        session["perfil"] = usuario["perfil"]
        session["setor"] = usuario["setor"]
        return jsonify({"ok": True, "usuario": usuario}), 200

    return jsonify({"ok": False, "erro": "Usuário ou senha inválidos"}), 401


@app.route("/api/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"ok": True}), 200


@app.route("/api/produtos", methods=["GET", "POST"])
def produtos():
    usuario_id = session.get("id_usuario")
    if not usuario_id:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401

    perfil = session.get("perfil")
    setor = session.get("setor", "todos")

    if request.method == "GET":
        # Gerente tem setor="todos" (vê tudo); equipe vê apenas o próprio setor
        lista = listar_produtos(setor=setor)
        return jsonify(lista), 200

    if request.method == "POST":
        if perfil != "gerente":
            return jsonify({
                "ok": False,
                "erro": "Apenas gerentes podem cadastrar novos produtos."
            }), 403

        dados = request.get_json() or {}
        nome = dados.get("nome", "")
        categoria = dados.get("categoria", "")
        unidade = dados.get("unidade", "un")

        try:
            quantidade_atual = float(dados.get("quantidade_atual", 0))
            estoque_minimo = float(dados.get("estoque_minimo", 0))
        except (TypeError, ValueError):
            return jsonify({"ok": False, "erro": "Valores numéricos inválidos."}), 400

        try:
            sucesso = cadastrar_produto(
                nome=nome,
                categoria=categoria,
                quantidade_atual=quantidade_atual,
                unidade=unidade,
                estoque_minimo=estoque_minimo,
            )
        except ValueError as e:
            return jsonify({"ok": False, "erro": str(e)}), 400

        if not sucesso:
            return jsonify({"ok": False, "erro": "Produto já cadastrado."}), 400

        return jsonify({"ok": True}), 201

@app.route("/api/produtos/<int:produto_id>", methods=["PUT", "DELETE"])
def gerenciar_produto_id(produto_id):
    usuario_id = session.get("id_usuario")
    if not usuario_id:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401

    if session.get("perfil") != "gerente":
        return jsonify({
            "ok": False,
            "erro": "Apenas gerentes podem editar ou excluir mercadorias."
        }), 403

    if request.method == "PUT":
        dados = request.get_json() or {}
        nome = dados.get("nome", "")
        categoria = dados.get("categoria", "")
        unidade = dados.get("unidade", "un")

        try:
            estoque_minimo = float(dados.get("estoque_minimo", 0))
        except (TypeError, ValueError):
            return jsonify({"ok": False, "erro": "Estoque mínimo inválido."}), 400

        try:
            editar_produto(
                produto_id=produto_id,
                nome=nome,
                categoria=categoria,
                unidade=unidade,
                estoque_minimo=estoque_minimo,
            )
        except ValueError as e:
            return jsonify({"ok": False, "erro": str(e)}), 400

        return jsonify({"ok": True}), 200

    if request.method == "DELETE":
        try:
            excluir_produto(produto_id)
        except ValueError as e:
            return jsonify({"ok": False, "erro": str(e)}), 404

        return jsonify({"ok": True}), 200

@app.route("/api/movimentacoes", methods=["GET", "POST"])
def movimentacoes():
    usuario_id = session.get("id_usuario")
    if not usuario_id:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401

    perfil = session.get("perfil")
    setor = session.get("setor", "todos")

    if request.method == "POST":
        dados = request.get_json() or {}
        produto_id = dados.get("produto_id")
        tipo = dados.get("tipo")

        if tipo == "entrada" and perfil != "gerente":
            return jsonify({
                "ok": False,
                "erro": "Apenas o perfil gerente pode registrar entradas."
            }), 403

        try:
            quantidade = float(dados.get("quantidade", 0))
        except (TypeError, ValueError):
            return jsonify({"ok": False, "erro": "Quantidade inválida."}), 400

        try:
            registrar_movimentacao(
                produto_id=produto_id,
                usuario_id=usuario_id,
                tipo=tipo,
                quantidade=quantidade,
                setor_usuario=setor,
            )
        except ValueError as e:
            return jsonify({"ok": False, "erro": str(e)}), 400

        return jsonify({"ok": True}), 201

    if request.method == "GET":
        historico = listar_movimentacoes(setor=setor)
        return jsonify(historico), 200


if __name__ == "__main__":
    app.run(debug=True)