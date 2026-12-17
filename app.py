import os
from flask import Flask, render_template, request, jsonify, session
from database import (
    carregar_env,
    inicializar_db,
    criar_usuarios_iniciais,
    verificar_login,
    autenticar_gerente,
    listar_produtos,
    cadastrar_produto,
    editar_produto,
    excluir_produto,
    registrar_movimentacao,
    listar_movimentacoes,
    corrigir_movimentacao,
    alterar_senha_usuario,
    listar_alertas_vencimento,
    dispensar_pedido_retirada,
)

carregar_env()

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "chave-padrao-dev-vicatto")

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


@app.route("/api/usuario/senha", methods=["PUT"])
def rota_alterar_senha():
    usuario_id = session.get("id_usuario")
    if not usuario_id:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401

    dados = request.get_json() or {}
    senha_atual = dados.get("senha_atual", "")
    nova_senha = dados.get("nova_senha", "")

    try:
        alterar_senha_usuario(
            usuario_id=usuario_id,
            senha_atual=senha_atual,
            nova_senha=nova_senha,
        )
    except ValueError as e:
        return jsonify({"ok": False, "erro": str(e)}), 400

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
        perecivel = bool(dados.get("perecivel", False))
        data_validade = dados.get("data_validade")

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
                perecivel=perecivel,
                data_validade=data_validade,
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
        data_validade = dados.get("data_validade")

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
                data_validade=data_validade,
            )
        except ValueError as e:
            return jsonify({"ok": False, "erro": str(e)}), 400

        return jsonify({"ok": True}), 201

    if request.method == "GET":
        setor_filtro = request.args.get("setor", "").strip().lower()
        if perfil == "gerente":
            setor_consulta = setor_filtro if setor_filtro else "todos"
        else:
            setor_consulta = setor

        usuario_filtro = request.args.get("usuario", "").strip() or None
        data_inicio = request.args.get("data_inicio", "").strip() or None
        data_fim = request.args.get("data_fim", "").strip() or None
        limite = request.args.get("limite", 50, type=int)

        historico = listar_movimentacoes(
            usuario=usuario_filtro,
            data_inicio=data_inicio,
            data_fim=data_fim,
            limite=limite,
            setor=setor_consulta,
        )
        return jsonify(historico), 200


@app.route("/api/movimentacoes/<int:mov_id>", methods=["PUT"])
def rota_corrigir_movimentacao(mov_id):
    usuario_id = session.get("id_usuario")
    if not usuario_id:
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401

    perfil = session.get("perfil")
    setor = session.get("setor", "todos")
    dados = request.get_json() or {}

    try:
        nova_quantidade = float(dados.get("nova_quantidade"))
    except (TypeError, ValueError):
        return jsonify({"ok": False, "erro": "Informe uma quantidade numérica válida."}), 400

    # Se já está logado como gerente, aprova direto; se for equipe, exige credenciais de um gerente
    if perfil == "gerente":
        gerente_autorizador = session.get("username", "gerente")
    else:
        gerente_user = dados.get("gerente_username", "")
        gerente_senha = dados.get("gerente_senha", "")
        gerente = autenticar_gerente(gerente_user, gerente_senha)

        if not gerente:
            return jsonify({
                "ok": False,
                "erro": "Autorização negada: usuário ou senha de gerente inválidos."
            }), 403

        gerente_autorizador = gerente["username"]

    try:
        corrigir_movimentacao(
            movimentacao_id=mov_id,
            nova_quantidade=nova_quantidade,
            gerente_username=gerente_autorizador,
            setor_solicitante=setor,
        )
    except ValueError as e:
        return jsonify({"ok": False, "erro": str(e)}), 400

    return jsonify({"ok": True}), 200


@app.route("/api/alertas-vencimento", methods=["GET"])
def rota_alertas_vencimento():
    if not session.get("id_usuario"):
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401

    perfil = session.get("perfil")
    setor_usuario = session.get("setor", "todos")
    setor_consulta = "todos" if perfil == "gerente" else setor_usuario

    alertas = listar_alertas_vencimento(setor=setor_consulta)
    return jsonify({"ok": True, **alertas}), 200


@app.route("/api/alertas-vencimento/retirada/<int:id_lote>/dispensar", methods=["PUT", "POST"])
def rota_dispensar_retirada(id_lote):
    if not session.get("id_usuario"):
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401

    dispensar_pedido_retirada(id_lote)
    return jsonify({"ok": True}), 200


if __name__ == "__main__":
    app.run(debug=True)