import ast
import datetime
import os
from pathlib import Path
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash

def carregar_env():
    caminho_env = Path(__file__).resolve().parent/ ".env"
    if not caminho_env.exists():
        return
    for linha in caminho_env.read_text(encoding="utf-8").splitlines():
        linha = linha.strip()
        if not linha or linha.startswith('#') or "=" not in linha:
            continue
        chave, valor = linha.split("=", 1)
        chave = chave.strip()
        valor = valor.strip().strip('"').strip("'")
        os.environ.setdefault(chave, valor)

def conectar_db():
    conn = sqlite3.connect("estoque.db")
    conn.row_factory = sqlite3.Row
    return conn 

def inicializar_db():
    conn = conectar_db()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS usuarios(
            id_usuario INTEGER PRIMARY KEY AUTOINCREMENT, 
            username TEXT UNIQUE NOT NULL, 
            senha_hash TEXT NOT NULL,
            perfil TEXT NOT NULL,
            setor TEXT NOT NULL DEFAULT "todos"
            )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS produtos(
            id_produto INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            categoria TEXT NOT NULL,
            quantidade_atual REAL NOT NULL DEFAULT 0,
            estoque_minimo REAL NOT NULL DEFAULT 0,
            unidade TEXT NOT NULL,
            ativo INTEGER NOT NULL DEFAULT 1,
            perecivel INTEGER NOT NULL DEFAULT 0
        )
    """)

    cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_produtos_nome_unico ON produtos (LOWER(TRIM(nome)))")

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS lotes(
            id_lote INTEGER PRIMARY KEY AUTOINCREMENT,
            id_produto INTEGER NOT NULL REFERENCES produtos(id_produto),
            quantidade_inicial REAL NOT NULL,
            quantidade_restante REAL NOT NULL,
            data_validade TEXT NOT NULL,
            data_cadastro TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'esgotado', 'vencido')),
            notificacao_retirada INTEGER NOT NULL DEFAULT 0
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS movimentacoes(
            id_movimentacao INTEGER PRIMARY KEY AUTOINCREMENT,
            id_usuario INTEGER NOT NULL,
            id_produto INTEGER NOT NULL,
            tipo TEXT NOT NULL,
            quantidade REAL NOT NULL,
            data_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    # Migração automática para guardar o rastro de correções no histórico
    try:
        cursor.execute("ALTER TABLE movimentacoes ADD COLUMN observacao TEXT DEFAULT ''")
    except sqlite3.OperationalError:
        pass

    conn.commit()
    conn.close()

def criar_usuarios_iniciais():
    carregar_env()
    raw_usuarios = os.environ.get("USUARIOS_INICIAIS", "").strip()

    if raw_usuarios:
        usuarios = ast.literal_eval(raw_usuarios)
    else:
        usuarios = [
            ("administrador", "1234", "gerente", "todos"),
        ]

    conn = conectar_db()
    cursor = conn.cursor()

    for username, senha, perfil, setor in usuarios:
        cursor.execute(
            "SELECT id_usuario FROM usuarios WHERE username = ?",
            (username,),
        )
        if cursor.fetchone() is None:
            cursor.execute(
                """
                INSERT INTO usuarios (username, senha_hash, perfil, setor)
                VALUES (?, ?, ?, ?)
                """,
                (username, generate_password_hash(senha), perfil, setor),
            )

    conn.commit()
    conn.close()

def verificar_login(username, senha):
    login_limpo = (username or "").strip().lower()

    conn = conectar_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM usuarios WHERE LOWER(username) = ?", (login_limpo,))
    usuario = cursor.fetchone()
    conn.close()

    if usuario is not None and check_password_hash(usuario["senha_hash"], senha):
        return {
            "id": usuario["id_usuario"],
            "username": usuario["username"],
            "perfil": usuario["perfil"],
            "setor": usuario["setor"],
        }
    else:
        return None

def listar_produtos(setor="todos"):
    processar_vencimentos()
    conn = conectar_db()
    cursor = conn.cursor()

    if setor and setor != "todos":
        cursor.execute(
            """
            SELECT id_produto, nome, categoria, quantidade_atual, estoque_minimo, unidade, perecivel
            FROM produtos
            WHERE ativo = 1 AND categoria IN (?, 'geral')
            ORDER BY categoria ASC, nome ASC
            """,
            (setor,),
        )
    else:
        cursor.execute(
            """
            SELECT id_produto, nome, categoria, quantidade_atual, estoque_minimo, unidade, perecivel
            FROM produtos
            WHERE ativo = 1
            ORDER BY categoria ASC, nome ASC
            """
        )

    linhas = cursor.fetchall()
    conn.close()

    return [dict(linha) for linha in linhas]

def cadastrar_produto(
    nome,
    categoria,
    estoque_minimo,
    unidade,
    perecivel=False,
    quantidade_inicial=0,
    data_validade=None,
):
    nome_limpo = (nome or "").strip()
    categoria_limpa = (categoria or "").strip().lower()
    unidade_limpa = (unidade or "").strip()
    eh_perecivel = 1 if perecivel else 0

    if not nome_limpo:
        raise ValueError("Informe o nome da mercadoria.")
    if categoria_limpa not in ("salao", "bar", "cozinha", "geral"):
        raise ValueError("Categoria inválida.")
    if not unidade_limpa:
        raise ValueError("Informe a unidade.")

    minimo = float(estoque_minimo or 0)
    if minimo < 0:
        raise ValueError("O estoque mínimo não pode ser negativo.")

    qtd_inicial = float(quantidade_inicial or 0)
    if qtd_inicial < 0:
        raise ValueError("A quantidade inicial não pode ser negativa.")

    if eh_perecivel and qtd_inicial > 0 and not _data_iso_valida(data_validade):
        raise ValueError("Informe uma data de validade válida (AAAA-MM-DD) para o lote inicial.")

    conn = conectar_db()
    cursor = conn.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO produtos (
                nome, categoria, quantidade_atual, estoque_minimo, unidade, ativo, perecivel
            )
            VALUES (?, ?, ?, ?, ?, 1, ?)
            """,
            (nome_limpo, categoria_limpa, qtd_inicial, minimo, unidade_limpa, eh_perecivel),
        )
        id_produto = cursor.lastrowid

        if eh_perecivel and qtd_inicial > 0:
            registrar_lote_entrada(
                id_produto=id_produto,
                quantidade=qtd_inicial,
                data_validade=data_validade,
                conn_existente=conn,
            )

        conn.commit()
        return id_produto
    except sqlite3.IntegrityError:
        conn.rollback()
        raise ValueError("Já existe uma mercadoria cadastrada com esse nome.")
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

def editar_produto(produto_id, nome, categoria, unidade, estoque_minimo=0):
    nome_limpo = (nome or "").strip()
    categoria_limpa = (categoria or "").strip().lower()

    if not nome_limpo:
        raise ValueError("Nome do produto é obrigatório")

    if categoria_limpa not in ("salao", "bar", "cozinha", "geral"):
        raise ValueError("Categoria inválida. Escolha entre salão, bar, cozinha ou geral")

    if float(estoque_minimo) < 0:
        raise ValueError("O estoque mínimo não pode ser negativo")

    conn = conectar_db()
    cursor = conn.cursor()

    # Verifica se outro produto diferente já usa esse mesmo nome
    cursor.execute(
        "SELECT id_produto FROM produtos WHERE LOWER(TRIM(nome)) = LOWER(?) AND id_produto != ?",
        (nome_limpo, produto_id),
    )
    if cursor.fetchone():
        conn.close()
        raise ValueError("Já existe outra mercadoria cadastrada com esse nome")

    try:
        cursor.execute(
            """
            UPDATE produtos
            SET nome = ?, categoria = ?, unidade = ?, estoque_minimo = ?
            WHERE id_produto = ? AND ativo = 1
            """,
            (nome_limpo, categoria_limpa, unidade, float(estoque_minimo), produto_id),
        )
        if cursor.rowcount == 0:
            raise ValueError("Mercadoria não encontrada")
        conn.commit()
    except sqlite3.IntegrityError:
        conn.rollback()
        conn.close()
        raise ValueError("Já existe outra mercadoria cadastrada com esse nome")

    conn.close()
    return True


def excluir_produto(produto_id):
    conn = conectar_db()
    cursor = conn.cursor()

    cursor.execute(
        "UPDATE produtos SET ativo = 0 WHERE id_produto = ? AND ativo = 1",
        (produto_id,),
    )
    alterados = cursor.rowcount
    conn.commit()
    conn.close()

    if alterados == 0:
        raise ValueError("Mercadoria não encontrada ou já excluída")

    return True

def registrar_movimentacao(
    id_usuario,
    id_produto,
    tipo,
    quantidade,
    data_validade=None,
    observacao="",
):
    tipo_limpo = (tipo or "").strip().lower()
    if tipo_limpo not in ("entrada", "saida"):
        raise ValueError("Tipo de movimentação inválido. Use 'entrada' ou 'saida'.")

    qtd = float(quantidade)
    if qtd <= 0:
        raise ValueError("A quantidade deve ser maior que zero.")

    eh_perecivel_entrada = False
    if tipo_limpo == "entrada" and data_validade is not None:
        if not _data_iso_valida(data_validade):
            raise ValueError("Informe uma data de validade válida (AAAA-MM-DD).")

    agora_str = datetime.datetime.now().strftime("%d/%m/%Y %H:%M")
    obs_limpa = (observacao or "").strip()

    conn = conectar_db()
    cursor = conn.cursor()

    try:
        cursor.execute(
            """
            SELECT id_produto, nome, quantidade_atual, ativo, perecivel
            FROM produtos
            WHERE id_produto = ?
            """,
            (id_produto,),
        )
        produto = cursor.fetchone()

        if produto is None or produto["ativo"] != 1:
            raise ValueError("Mercadoria não encontrada ou inativa.")

        saldo_atual = float(produto["quantidade_atual"])
        eh_perecivel = int(produto["perecivel"] or 0) == 1
        eh_perecivel_entrada = eh_perecivel

        if tipo_limpo == "entrada":
            if eh_perecivel and not _data_iso_valida(data_validade):
                raise ValueError(
                    "Informe a data de validade (AAAA-MM-DD) do lote para mercadoria perecível."
                )

            novo_saldo = saldo_atual + qtd
            if eh_perecivel:
                registrar_lote_entrada(
                    id_produto=id_produto,
                    quantidade=qtd,
                    data_validade=data_validade,
                    conn_existente=conn,
                )
        else:
            if saldo_atual < qtd:
                raise ValueError(
                    f"Saldo insuficiente para saída (disponível: {saldo_atual})."
                )

            novo_saldo = saldo_atual - qtd
            if eh_perecivel:
                consumir_lotes_saida(
                    id_produto=id_produto,
                    quantidade=qtd,
                    conn_existente=conn,
                )

        cursor.execute(
            "UPDATE produtos SET quantidade_atual = ? WHERE id_produto = ?",
            (novo_saldo, id_produto),
        )

        cursor.execute(
            """
            INSERT INTO movimentacoes (
                id_usuario, id_produto, tipo, quantidade, data_hora, observacao
            )
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (id_usuario, id_produto, tipo_limpo, qtd, agora_str, obs_limpa),
        )
        id_movimentacao = cursor.lastrowid

        conn.commit()
        return {
            "id_movimentacao": id_movimentacao,
            "id_produto": id_produto,
            "novo_saldo": novo_saldo,
            "perecivel": eh_perecivel_entrada if tipo_limpo == "entrada" else eh_perecivel,
        }
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

def _iso_para_br(data_iso):
    if not data_iso:
        return None
    try:
        dt = datetime.date.fromisoformat(data_iso.strip())
        return dt.strftime("%d/%m/%Y")
    except ValueError:
        return None


def listar_movimentacoes(
    usuario=None,
    data_inicio=None,
    data_fim=None,
    limite=30,
    setor="todos",
):
    processar_vencimentos()
    conn = conectar_db()
    cursor = conn.cursor()

    try:
        condicoes = []
        params = []

        if setor and setor != "todos":
            condicoes.append("p.categoria IN (?, 'geral')")
            params.append(setor.strip().lower())

        if usuario and str(usuario).strip() and str(usuario).strip().lower() != "todos":
            condicoes.append("LOWER(u.username) = LOWER(?)")
            params.append(str(usuario).strip())

        # Converte DD/MM/YYYY HH:MM em YYYY-MM-DD para filtrar intervalos com precisão
        data_iso_sql = (
            "(substr(m.data_hora, 7, 4) || '-' || "
            "substr(m.data_hora, 4, 2) || '-' || "
            "substr(m.data_hora, 1, 2))"
        )

        if data_inicio and _data_iso_valida(data_inicio):
            condicoes.append(f"{data_iso_sql} >= ?")
            params.append(data_inicio.strip())

        if data_fim and _data_iso_valida(data_fim):
            condicoes.append(f"{data_iso_sql} <= ?")
            params.append(data_fim.strip())

        where_sql = f"WHERE {' AND '.join(condicoes)}" if condicoes else ""

        sql = f"""
            SELECT
                m.id_movimentacao,
                p.nome AS produto_nome,
                p.categoria,
                p.unidade,
                u.username,
                m.tipo,
                m.quantidade,
                m.data_hora,
                m.observacao
            FROM movimentacoes m
            JOIN produtos p ON m.id_produto = p.id_produto
            JOIN usuarios u ON m.id_usuario = u.id_usuario
            {where_sql}
            ORDER BY m.id_movimentacao DESC
            LIMIT ?
        """
        params.append(int(limite or 30))

        cursor.execute(sql, params)
        rows = cursor.fetchall()

        return [
            {
                "id_movimentacao": r["id_movimentacao"],
                "produto_nome": r["produto_nome"],
                "categoria": r["categoria"],
                "unidade": r["unidade"],
                "username": r["username"],
                "tipo": r["tipo"],
                "quantidade": r["quantidade"],
                "data_hora": r["data_hora"],
                "observacao": r["observacao"] or "",
            }
            for r in rows
        ]
    finally:
        conn.close()

if __name__ == '__main__':
    inicializar_db()
    criar_usuarios_iniciais()
    print("O banco de dados está sendo inicializado!")

def autenticar_gerente(username, senha):
    dados = verificar_login(username, senha)
    if dados and dados["perfil"] == "gerente":
        return dados
    return None


def corrigir_movimentacao(movimentacao_id, nova_quantidade, gerente_username, setor_solicitante="todos"):
    nova_qtd = float(nova_quantidade)
    if nova_qtd < 0:
        raise ValueError("A nova quantidade não pode ser negativa")

    conn = conectar_db()
    cursor = conn.cursor()

    try:
        cursor.execute(
            """
            SELECT m.id_movimentacao, m.id_produto, m.tipo, m.quantidade,
                   p.quantidade_atual, p.categoria, p.unidade
            FROM movimentacoes m
            JOIN produtos p ON m.id_produto = p.id_produto
            WHERE m.id_movimentacao = ?
            """,
            (movimentacao_id,),
        )
        mov = cursor.fetchone()

        if mov is None:
            raise ValueError("Movimentação não encontrada")

        if setor_solicitante != "todos" and mov["categoria"] not in (setor_solicitante, "geral"):
            raise ValueError("Você só pode solicitar correção de itens do seu setor ou gerais")

        qtd_antiga = float(mov["quantidade"])
        if nova_qtd == qtd_antiga:
            raise ValueError("A nova quantidade é igual à quantidade atual do registro")

        saldo_atual = float(mov["quantidade_atual"])

        # Calcula como ficará o estoque desfazendo o valor antigo e aplicando o novo
        if mov["tipo"] == "entrada":
            novo_saldo = saldo_atual - qtd_antiga + nova_qtd
        else:  # saida
            novo_saldo = saldo_atual + qtd_antiga - nova_qtd

        if novo_saldo < 0:
            raise ValueError(
                f"Correção inválida: deixaria o estoque negativo (saldo atual: {saldo_atual} {mov['unidade']})"
            )

        # Atualiza o saldo real do produto
        cursor.execute(
            "UPDATE produtos SET quantidade_atual = ? WHERE id_produto = ?",
            (novo_saldo, mov["id_produto"]),
        )

        nome_gerente = gerente_username.capitalize()

        # Se nova_qtd == 0, estorna (remove) o lançamento errado; senão atualiza e anota a auditoria
        if nova_qtd == 0:
            cursor.execute(
                "DELETE FROM movimentacoes WHERE id_movimentacao = ?",
                (movimentacao_id,),
            )
        else:
            nota = f"Corrigido de {qtd_antiga:g} para {nova_qtd:g} (aut. {nome_gerente})"
            cursor.execute(
                """
                UPDATE movimentacoes
                SET quantidade = ?, observacao = ?
                WHERE id_movimentacao = ?
                """,
                (nova_qtd, nota, movimentacao_id),
            )

        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

    return True

def alterar_senha_usuario(usuario_id, senha_atual, nova_senha):
    if not senha_atual:
        raise ValueError("Informe a senha atual")

    if not nova_senha or len(nova_senha) < 4:
        raise ValueError("A nova senha deve ter pelo menos 4 caracteres")

    if nova_senha == senha_atual:
        raise ValueError("A nova senha deve ser diferente da senha atual")

    conn = conectar_db()
    cursor = conn.cursor()

    try:
        cursor.execute(
            "SELECT senha_hash FROM usuarios WHERE id_usuario = ?",
            (usuario_id,),
        )
        usuario = cursor.fetchone()

        if usuario is None:
            raise ValueError("Usuário não encontrado")

        if not check_password_hash(usuario["senha_hash"], senha_atual):
            raise ValueError("Senha atual incorreta")

        novo_hash = generate_password_hash(nova_senha)
        cursor.execute(
            "UPDATE usuarios SET senha_hash = ? WHERE id_usuario = ?",
            (novo_hash, usuario_id),
        )
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

    return True


def _hoje_iso():
    return datetime.date.today().isoformat()


def _data_iso_valida(data_str):
    if not data_str or not isinstance(data_str, str):
        return False
    try:
        datetime.date.fromisoformat(data_str.strip())
        return True
    except ValueError:
        return False


def processar_vencimentos():
    """
    Aplica baixa automática no DIA SEGUINTE ao vencimento (data_validade < hoje).
    Debita o saldo restante do lote, atualiza o produto, gera movimentação 'vencimento'
    e ativa o sinalizador de notificação de pedido de retirada.
    """
    hoje_str = _hoje_iso()
    agora_str = datetime.datetime.now().strftime("%d/%m/%Y %H:%M")

    conn = conectar_db()
    cursor = conn.cursor()

    try:
        cursor.execute(
            """
            SELECT
                l.id_lote,
                l.id_produto,
                l.quantidade_restante,
                l.data_validade,
                p.nome AS produto_nome,
                p.unidade,
                p.quantidade_atual
            FROM lotes l
            JOIN produtos p ON l.id_produto = p.id_produto
            WHERE l.status = 'ativo'
              AND l.quantidade_restante > 0
              AND l.data_validade < ?
            ORDER BY l.data_validade ASC, l.id_lote ASC
            """,
            (hoje_str,),
        )
        lotes_vencidos = cursor.fetchall()

        if not lotes_vencidos:
            conn.commit()
            return 0

        # Busca um usuário padrão (ex.: primeiro gerente/administrador) para vincular a baixa automática
        cursor.execute("SELECT id_usuario FROM usuarios ORDER BY id_usuario ASC LIMIT 1")
        user_row = cursor.fetchone()
        id_usuario_sistema = user_row["id_usuario"] if user_row else 1

        for lote in lotes_vencidos:
            qtd_baixar = float(lote["quantidade_restante"])
            saldo_atual = float(lote["quantidade_atual"])
            novo_saldo = max(0.0, saldo_atual - qtd_baixar)

            cursor.execute(
                "UPDATE produtos SET quantidade_atual = ? WHERE id_produto = ?",
                (novo_saldo, lote["id_produto"]),
            )

            cursor.execute(
                """
                UPDATE lotes
                SET quantidade_restante = 0,
                    status = 'vencido',
                    notificacao_retirada = 1
                WHERE id_lote = ?
                """,
                (lote["id_lote"],),
            )

            obs = (
                f"Baixa automática após vencimento (validade: {lote['data_validade']}) "
                f"— Pedido de retirada gerado"
            )
            cursor.execute(
                """
                INSERT INTO movimentacoes (id_usuario, id_produto, tipo, quantidade, data_hora, observacao)
                VALUES (?, ?, 'vencimento', ?, ?, ?)
                """,
                (id_usuario_sistema, lote["id_produto"], qtd_baixar, agora_str, obs),
            )

        conn.commit()
        return len(lotes_vencidos)
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def registrar_lote_entrada(id_produto, quantidade, data_validade, conn_existente=None):
    if not _data_iso_valida(data_validade):
        raise ValueError("Data de validade inválida. Use o formato AAAA-MM-DD.")

    qtd = float(quantidade)
    if qtd <= 0:
        raise ValueError("A quantidade do lote deve ser maior que zero.")

    hoje_str = _hoje_iso()
    propria_conexao = conn_existente is None
    conn = conn_existente or conectar_db()
    cursor = conn.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO lotes (
                id_produto, quantidade_inicial, quantidade_restante,
                data_validade, data_cadastro, status, notificacao_retirada
            )
            VALUES (?, ?, ?, ?, ?, 'ativo', 0)
            """,
            (id_produto, qtd, qtd, data_validade.strip(), hoje_str),
        )
        if propria_conexao:
            conn.commit()
    finally:
        if propria_conexao:
            conn.close()


def consumir_lotes_saida(id_produto, quantidade, conn_existente):
    """Consome lotes ativos do mais próximo a vencer para o mais distante (FEFO)."""
    qtd_restante_saida = float(quantidade)
    cursor = conn_existente.cursor()

    cursor.execute(
        """
        SELECT id_lote, quantidade_restante
        FROM lotes
        WHERE id_produto = ?
          AND status = 'ativo'
          AND quantidade_restante > 0
        ORDER BY data_validade ASC, id_lote ASC
        """,
        (id_produto,),
    )
    lotes = cursor.fetchall()

    for lote in lotes:
        if qtd_restante_saida <= 0:
            break
        disp = float(lote["quantidade_restante"])
        consumido = min(disp, qtd_restante_saida)
        novo_restante = disp - consumido
        qtd_restante_saida -= consumido

        novo_status = "esgotado" if novo_restante <= 0 else "ativo"
        cursor.execute(
            """
            UPDATE lotes
            SET quantidade_restante = ?, status = ?
            WHERE id_lote = ?
            """,
            (max(0.0, novo_restante), novo_status, lote["id_lote"]),
        )


def listar_alertas_vencimento(setor="todos"):
    """
    Retorna:
    - 'avisos': lotes ativos vencendo em 14, 7, 3 ou 0 dias (hoje)
    - 'pedidos_retirada': lotes baixados automaticamente no dia seguinte ao vencimento
    """
    processar_vencimentos()
    hoje = datetime.date.today()

    conn = conectar_db()
    cursor = conn.cursor()

    filtro_setor_sql = ""
    params_ativos = []
    params_retirada = []

    if setor and setor != "todos":
        filtro_setor_sql = " AND p.categoria IN (?, 'geral')"
        params_ativos.append(setor)
        params_retirada.append(setor)

    cursor.execute(
        f"""
        SELECT
            l.id_lote,
            l.id_produto,
            l.quantidade_restante,
            l.data_validade,
            p.nome AS produto_nome,
            p.categoria,
            p.unidade
        FROM lotes l
        JOIN produtos p ON l.id_produto = p.id_produto
        WHERE p.ativo = 1
          AND l.status = 'ativo'
          AND l.quantidade_restante > 0
          {filtro_setor_sql}
        ORDER BY l.data_validade ASC, l.id_lote ASC
        """,
        params_ativos,
    )
    ativos = cursor.fetchall()

    cursor.execute(
        f"""
        SELECT
            l.id_lote,
            l.id_produto,
            l.data_validade,
            p.nome AS produto_nome,
            p.categoria,
            p.unidade,
            m.quantidade AS quantidade_baixada
        FROM lotes l
        JOIN produtos p ON l.id_produto = p.id_produto
        LEFT JOIN movimentacoes m
            ON m.id_produto = l.id_produto
           AND m.tipo = 'vencimento'
           AND m.observacao LIKE ('%' || l.data_validade || '%')
        WHERE l.status = 'vencido'
          AND l.notificacao_retirada = 1
          {filtro_setor_sql}
        ORDER BY l.data_validade DESC, l.id_lote DESC
        """,
        params_retirada,
    )
    retiradas = cursor.fetchall()
    conn.close()

    avisos = []
    for row in ativos:
        val_date = datetime.date.fromisoformat(row["data_validade"])
        dias = (val_date - hoje).days

        faixa = None
        if dias == 0:
            faixa = "hoje"
        elif 1 <= dias <= 3:
            faixa = "3_dias"
        elif 4 <= dias <= 7:
            faixa = "7_dias"
        elif 8 <= dias <= 14:
            faixa = "14_dias"

        if faixa:
            avisos.append({
                "id_lote": row["id_lote"],
                "id_produto": row["id_produto"],
                "produto_nome": row["produto_nome"],
                "categoria": row["categoria"],
                "unidade": row["unidade"],
                "quantidade_restante": row["quantidade_restante"],
                "data_validade": row["data_validade"],
                "dias_restantes": dias,
                "faixa": faixa,
            })

    pedidos_retirada = [
        {
            "id_lote": r["id_lote"],
            "id_produto": r["id_produto"],
            "produto_nome": r["produto_nome"],
            "categoria": r["categoria"],
            "unidade": r["unidade"],
            "data_validade": r["data_validade"],
            "quantidade_baixada": r["quantidade_baixada"] or 0,
        }
        for r in retiradas
    ]

    return {
        "avisos": avisos,
        "pedidos_retirada": pedidos_retirada,
    }


def dispensar_pedido_retirada(id_lote):
    conn = conectar_db()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE lotes SET notificacao_retirada = 0 WHERE id_lote = ?",
        (id_lote,),
    )
    conn.commit()
    conn.close()
    return True