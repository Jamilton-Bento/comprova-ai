import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PAGES_DIR = os.path.join(BASE_DIR, 'src', 'pages')

def corrigir_imports_api():
    print("🛠️ Corrigindo imports do serviço de API...")

    old_import = "from '../services/api'"
    new_import = "from '../../services/api'"

    # Percorre todas as subpastas dentro de src/pages/ (gestor, operador, auth)
    for root, _, files in os.walk(PAGES_DIR):
        if root == PAGES_DIR:
            continue  # Pula arquivos na raiz de pages, foca só nas subpastas

        for file in files:
            if file.endswith(('.tsx', '.ts')):
                file_path = os.path.join(root, file)
                
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()

                if old_import in content:
                    updated_content = content.replace(old_import, new_import)
                    with open(file_path, 'w', encoding='utf-8') as f:
                        f.write(updated_content)
                    print(f"✅ Import do 'api' corrigido em: {os.path.basename(root)}/{file}")

    print("\n✨ Prontinho! Todos os caminhos de API foram corrigidos.")

if __name__ == '__main__':
    corrigir_imports_api()