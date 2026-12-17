from collections import defaultdict
import datetime
import io
import os
from flask import Flask, render_template, request, jsonify, session, send_file
from fpdf import FPDF 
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
                quantidade_inicial=quantidade_atual,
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
                id_usuario=usuario_id,
                id_produto=produto_id,
                tipo=tipo,
                quantidade=quantidade,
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

def _sanitizar_texto_pdf(texto):
    if texto is None:
        return ""
    mapa = {
        "–": "-",
        "—": "-",
        "•": "-",
        "✎": "",
        "“": '"',
        "”": '"',
        "’": "'",
        "|": "/",
    }
    s = str(texto)
    for orig, subst in mapa.items():
        s = s.replace(orig, subst)
    return s.encode("latin-1", errors="replace").decode("latin-1")


def _gerar_pdf_movimentacoes(movimentacoes, titulo_periodo, setor_label, gerado_por):
    pdf = FPDF(orientation="L", unit="mm", format="A4")
    pdf.set_margins(left=10, top=10, right=10)
    pdf.set_auto_page_break(auto=False)
    pdf.add_page()

    limite_y = pdf.h - 12

    def _garantir_espaco(altura_necessaria, setor_nome, continuar=False):
        if pdf.get_y() + altura_necessaria > limite_y:
            pdf.add_page()
            _desenhar_faixa_setor(setor_nome, continuacao=True)
        elif continuar:
            _desenhar_faixa_setor(setor_nome, continuacao=False)

    # Larguras totais = 277 mm (297 mm da folha A4 paisagem - 20 mm de margens laterais)
    w_prod = 48
    w_data = 25
    w_qtd = 24
    w_tipo = 26
    w_user = 28
    w_tot_saida = 63
    w_tot_entrada = 63
    largura_total = w_prod + w_data + w_qtd + w_tipo + w_user + w_tot_saida + w_tot_entrada
    alt_linha = 7.0

    def _desenhar_faixa_setor(setor_nome, continuacao=False):
        rotulo = f"{setor_nome.upper()} (CONTINUACAO)" if continuacao else setor_nome.upper()
        pdf.set_fill_color(139, 0, 0)
        pdf.set_text_color(255, 255, 255)
        pdf.set_font("Helvetica", "B", 13)
        pdf.set_x(10)
        pdf.cell(largura_total, 9.5, _sanitizar_texto_pdf(rotulo), border=1, fill=True, ln=True)

    # Cabeçalho superior do relatório
    pdf.set_font("Helvetica", "B", 15)
    pdf.set_text_color(20, 20, 20)
    pdf.set_x(10)
    pdf.cell(0, 8, _sanitizar_texto_pdf("VICATTO PIZZERIA - RELATORIO DE MOVIMENTACOES"), ln=True)

    pdf.set_font("Helvetica", "", 10)
    agora = datetime.datetime.now().strftime("%d/%m/%Y %H:%M")
    pdf.set_x(10)
    pdf.cell(0, 5.5, _sanitizar_texto_pdf(f"Periodo: {titulo_periodo}  |  Setor: {setor_label}"), ln=True)
    pdf.set_x(10)
    pdf.cell(0, 5.5, _sanitizar_texto_pdf(f"Emitido por: {gerado_por}  |  Gerado em: {agora}"), ln=True)
    pdf.ln(3)

    if not movimentacoes:
        pdf.set_font("Helvetica", "", 10)
        pdf.set_x(10)
        pdf.cell(largura_total, 8, _sanitizar_texto_pdf("Nenhuma movimentacao encontrada no periodo."), border=1, ln=True)
        raw_pdf = pdf.output()
        buffer = io.BytesIO(bytes(raw_pdf))
        buffer.seek(0)
        return buffer

    por_setor = defaultdict(lambda: defaultdict(list))
    for m in movimentacoes:
        setor_key = (m.get("categoria") or "geral").strip().lower()
        prod_key = (m.get("produto_nome") or "Mercadoria").strip()
        por_setor[setor_key][prod_key].append(m)

    def _chave_data(item):
        dh = str(item.get("data_hora") or "")
        partes = dh.split(" ")
        d_partes = partes[0].split("/")
        if len(d_partes) == 3:
            iso_d = f"{d_partes[2]}-{d_partes[1]}-{d_partes[0]}"
        else:
            iso_d = dh
        hora = partes[1] if len(partes) > 1 else "00:00"
        return f"{iso_d} {hora}"

    for setor_key, produtos_dict in por_setor.items():
        _garantir_espaco(9.5 + alt_linha, setor_key, continuar=True)

        for idx_prod, (prod_nome, movs_prod) in enumerate(produtos_dict.items()):
            movs_ord = sorted(movs_prod, key=_chave_data)
            unidade = str(movs_ord[0].get("unidade") or "").strip()

            total_entrada = sum(float(x.get("quantidade") or 0) for x in movs_ord if x.get("tipo") == "entrada")
            total_saida = sum(float(x.get("quantidade") or 0) for x in movs_ord if x.get("tipo") == "saida")
            total_venc = sum(float(x.get("quantidade") or 0) for x in movs_ord if x.get("tipo") == "vencimento")
            saida_exibida = total_saida + total_venc

            qtd_linhas = len(movs_ord)
            altura_bloco = alt_linha * qtd_linhas

            _garantir_espaco(altura_bloco, setor_key, continuar=False)

            cor_fundo = (228, 228, 228) if (idx_prod % 2) == 1 else (255, 255, 255)
            x_inicio = 10
            y_inicio = pdf.get_y()

            # Coluna esquerda: nome da mercadoria centrado no bloco
            pdf.set_fill_color(*cor_fundo)
            pdf.set_draw_color(120, 120, 120)
            pdf.set_text_color(20, 20, 20)
            pdf.set_font("Helvetica", "", 9.5)
            pdf.rect(x_inicio, y_inicio, w_prod, altura_bloco, style="DF")
            pdf.set_xy(x_inicio + 1, y_inicio + (altura_bloco - 5) / 2)
            pdf.cell(w_prod - 2, 5, _sanitizar_texto_pdf(prod_nome[:26]), align="C")

            # Linhas de movimentação da mercadoria
            for idx, m in enumerate(movs_ord):
                y_row = y_inicio + idx * alt_linha
                x_row = x_inicio + w_prod

                dh_raw = str(m.get("data_hora") or "")
                data_curta = dh_raw.split(" ")[0] if dh_raw else "-"
                qtd_fmt = f"{float(m.get('quantidade') or 0):g} {unidade}".strip()

                tipo_raw = (m.get("tipo") or "").strip().lower()
                if tipo_raw == "entrada":
                    tipo_lbl = "Entrada"
                elif tipo_raw == "vencimento":
                    tipo_lbl = "Vencimento"
                else:
                    tipo_lbl = "Saida"

                user_raw = (m.get("username") or "").strip()
                user_lbl = "-" if tipo_raw == "vencimento" and not user_raw else (user_raw.capitalize() if user_raw else "-")

                pdf.set_fill_color(*cor_fundo)
                pdf.set_text_color(20, 20, 20)
                pdf.set_font("Helvetica", "", 9)

                pdf.set_xy(x_row, y_row)
                pdf.cell(w_data, alt_linha, _sanitizar_texto_pdf(data_curta), border=1, fill=True, align="C")

                pdf.set_xy(x_row + w_data, y_row)
                pdf.cell(w_qtd, alt_linha, _sanitizar_texto_pdf(qtd_fmt), border=1, fill=True, align="C")

                pdf.set_xy(x_row + w_data + w_qtd, y_row)
                if tipo_raw == "vencimento":
                    pdf.set_text_color(200, 20, 20)
                else:
                    pdf.set_text_color(20, 20, 20)
                pdf.cell(w_tipo, alt_linha, _sanitizar_texto_pdf(tipo_lbl), border=1, fill=True, align="L")

                pdf.set_xy(x_row + w_data + w_qtd + w_tipo, y_row)
                pdf.set_text_color(20, 20, 20)
                pdf.cell(w_user, alt_linha, _sanitizar_texto_pdf(user_lbl), border=1, fill=True, align="L")

                eh_ultima = idx == qtd_linhas - 1
                txt_saida_tot = f"Saida Total: {saida_exibida:g}" if eh_ultima else ""
                txt_entrada_tot = f"Entrada total: {total_entrada:g}" if eh_ultima else ""

                x_tot = x_row + w_data + w_qtd + w_tipo + w_user
                pdf.set_xy(x_tot, y_row)
                pdf.cell(w_tot_saida, alt_linha, _sanitizar_texto_pdf(txt_saida_tot), border=1, fill=True, align="L")

                pdf.set_xy(x_tot + w_tot_saida, y_row)
                pdf.cell(w_tot_entrada, alt_linha, _sanitizar_texto_pdf(txt_entrada_tot), border=1, fill=True, align="L")

            pdf.set_xy(x_inicio, y_inicio + altura_bloco)

        pdf.set_y(pdf.get_y() + 2)

    raw_pdf = pdf.output()
    buffer = io.BytesIO(bytes(raw_pdf))
    buffer.seek(0)
    return buffer

@app.route("/api/relatorio-pdf", methods=["GET"])
def rota_relatorio_pdf():
    if not session.get("id_usuario"):
        return jsonify({"ok": False, "erro": "Não autenticado"}), 401

    perfil = session.get("perfil")
    setor_usuario = session.get("setor", "todos")
    setor_param = request.args.get("setor", "todos").strip().lower()
    setor_consulta = (setor_param if setor_param else "todos") if perfil == "gerente" else setor_usuario

    mes = request.args.get("mes", "").strip()
    data_inicio = request.args.get("data_inicio", "").strip() or None
    data_fim = request.args.get("data_fim", "").strip() or None

    if mes and not data_inicio and not data_fim:
        try:
            ano, mes_num = [int(p) for p in mes.split("-")]
            primeiro_dia = datetime.date(ano, mes_num, 1)
            proximo_mes = datetime.date(ano + 1, 1, 1) if mes_num == 12 else datetime.date(ano, mes_num + 1, 1)
            ultimo_dia = proximo_mes - datetime.timedelta(days=1)
            data_inicio = primeiro_dia.isoformat()
            data_fim = ultimo_dia.isoformat()
            titulo_periodo = f"Mes {mes}"
        except ValueError:
            return jsonify({"ok": False, "erro": "Mês inválido. Use AAAA-MM."}), 400
    else:
        titulo_periodo = f"{data_inicio or 'inicio'} a {data_fim or 'hoje'}"

    movimentacoes = listar_movimentacoes(
        usuario=None,
        data_inicio=data_inicio,
        data_fim=data_fim,
        limite=5000,
        setor=setor_consulta,
    )

    buffer_pdf = _gerar_pdf_movimentacoes(
        movimentacoes=movimentacoes,
        titulo_periodo=titulo_periodo,
        setor_label=setor_consulta,
        gerado_por=session.get("username", "usuario"),
    )

    nome_arquivo = f"relatorio-vicatto-{data_inicio or 'geral'}-{data_fim or 'atual'}.pdf"
    return send_file(
        buffer_pdf,
        mimetype="application/pdf",
        as_attachment=True,
        download_name=nome_arquivo,
    )


if __name__ == "__main__":
    app.run(debug=True)