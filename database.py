import ast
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
    conn = conectar_db()
    cursor = conn.cursor()

    if setor and setor != "todos":
        cursor.execute("""
            SELECT id_produto, nome, categoria, quantidade_atual, estoque_minimo, unidade
            FROM produtos
            WHERE ativo = 1 AND categoria IN (?, 'geral')
            ORDER BY categoria ASC, nome ASC
        """,
            (setor,),
        )
    else:
        cursor.execute("""
                SELECT id_produto, nome, categoria, quantidade_atual, estoque_minimo, unidade
                FROM produtos
                WHERE ativo = 1
                ORDER BY categoria ASC, nome ASC
        """)

    linhas = cursor.fetchall()
    conn.close()

    return[dict(linha) for linha in linhas]

def cadastrar_produto(nome, categoria, quantidade_atual, unidade, estoque_minimo=0):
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

    cursor.execute(
        "SELECT id_produto, ativo FROM produtos WHERE LOWER(TRIM(nome)) = LOWER(?)",
        (nome_limpo,),
    )
    existente = cursor.fetchone()

    if existente is not None:
        if existente["ativo"] == 1:
            conn.close()
            return False
        else:
            cursor.execute(
                """
                UPDATE produtos
                SET nome = ?, categoria = ?, quantidade_atual = ?, estoque_minimo = ?, unidade = ?, ativo = 1
                WHERE id_produto = ?
                """,
                (
                    nome_limpo,
                    categoria_limpa,
                    float(quantidade_atual),
                    float(estoque_minimo),
                    unidade,
                    existente["id_produto"],
                ),
            )
            conn.commit()
            conn.close()
            return True

    try:
        cursor.execute(
            """
            INSERT INTO produtos (nome, categoria, quantidade_atual, estoque_minimo, unidade, ativo)
            VALUES (?, ?, ?, ?, ?, 1)
            """,
            (nome_limpo, categoria_limpa, float(quantidade_atual), float(estoque_minimo), unidade),
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.rollback()
        conn.close()
        return False

    conn.close()
    return True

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

def registrar_movimentacao(produto_id, usuario_id, tipo, quantidade, setor_usuario="todos"):
    if tipo not in ("entrada", "saida"):
        raise ValueError("Operação inválida")

    qtd = float(quantidade)
    if qtd <= 0:
        raise ValueError("Quantidade deve ser um valor positivo")

    if not produto_id:
        raise ValueError("Produto inválido")

    conn = conectar_db()
    cursor = conn.cursor()

    try:
        cursor.execute(
            "SELECT categoria, quantidade_atual FROM produtos WHERE id_produto = ? AND ativo = 1",
            (produto_id,),
        )
        produto = cursor.fetchone()

        if produto is None:
            raise ValueError("Produto não encontrado")

        if setor_usuario != "todos" and produto["categoria"] not in (setor_usuario, "geral"):
            raise ValueError("Você só pode movimentar produtos do seu próprio setor ou de uso geral!")

        if tipo == "entrada":
            cursor.execute(
                "UPDATE produtos SET quantidade_atual = quantidade_atual + ? WHERE id_produto = ?",
                (qtd, produto_id),
            )
        elif tipo == "saida":
            saldo = float(produto["quantidade_atual"])
            if qtd > saldo:
                raise ValueError(
                    f"Estoque insuficiente. Saldo atual: {produto['quantidade_atual']}"
                )

            cursor.execute(
                "UPDATE produtos SET quantidade_atual = quantidade_atual - ? WHERE id_produto = ?",
                (qtd, produto_id),
            )

        cursor.execute(
            """
            INSERT INTO movimentacoes (id_produto, id_usuario, tipo, quantidade, data_hora)
            VALUES (?, ?, ?, ?, datetime('now', 'localtime'))
            """,
            (produto_id, usuario_id, tipo, qtd),
        )
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

    return True

def listar_movimentacoes(limite=30, setor="todos"):
    conn = conectar_db()
    cursor = conn.cursor()

    if setor and setor != "todos":
        cursor.execute(
            """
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
            WHERE p.categoria IN (?, 'geral')
            ORDER BY m.id_movimentacao DESC
            LIMIT ?
            """,
            (setor, limite),
        )
    else:
        cursor.execute(
            """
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
            ORDER BY m.id_movimentacao DESC
            LIMIT ?
            """,
            (limite,),
        )

    linhas = cursor.fetchall()
    conn.close()

    return [dict(linha) for linha in linhas]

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