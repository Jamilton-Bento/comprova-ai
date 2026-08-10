import os

# O que a IA NÃO precisa ler (para não estourar o limite de texto e proteger dados)
PASTAS_IGNORADAS = {
    'node_modules', '.git', '.next', 'dist', 'build', 
    'coverage', '__pycache__', 'venv', '.vscode'
}

ARQUIVOS_IGNORADOS = {
    'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 
    '.env', '.env.local', 'leitor_projeto.py', 'codigo_para_ia.txt'
}

EXTENSOES_IGNORADAS = (
    '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', 
    '.mp4', '.pdf', '.zip', '.tar', '.sqlite', '.db'
)

ARQUIVO_SAIDA = "codigo_para_ia.txt"

def mapear_projeto(diretorio_raiz="."):
    print("Mapeando o projeto...")
    
    with open(ARQUIVO_SAIDA, "w", encoding="utf-8") as saida:
        saida.write("Olá IA, este é o contexto atual do meu projeto base. Analise os arquivos abaixo:\n\n")
        
        for raiz, diretorios, arquivos in os.walk(diretorio_raiz):
            # Filtra as pastas que não queremos ler
            diretorios[:] = [d for d in diretorios if d not in PASTAS_IGNORADAS]
            
            for arquivo in arquivos:
                if arquivo in ARQUIVOS_IGNORADOS or arquivo.endswith(EXTENSOES_IGNORADAS):
                    continue
                
                caminho_completo = os.path.join(raiz, arquivo)
                caminho_relativo = os.path.relpath(caminho_completo, diretorio_raiz)
                
                # Formatação clara para a IA entender onde o arquivo fica
                saida.write(f"================================================\n")
                saida.write(f"ARQUIVO: {caminho_relativo}\n")
                saida.write(f"================================================\n")
                
                try:
                    with open(caminho_completo, "r", encoding="utf-8") as f:
                        conteudo = f.read()
                        saida.write(conteudo + "\n\n")
                except Exception as e:
                    saida.write(f"[Não foi possível ler este arquivo: {str(e)}]\n\n")

    print(f"Sucesso! O arquivo '{ARQUIVO_SAIDA}' foi gerado.")
    print("Abra esse arquivo, copie o texto dele e cole no chat para a IA analisar.")

if __name__ == "__main__":
    mapear_projeto()