"""
Narrative Event Generator & Validator - GROWUP
Gera e valida eventos narrativos em formato de Cards JSON.
"""

import json
import os

def validate_events(file_path):
    if not os.path.exists(file_path):
        print(f"❌ Arquivo não encontrado: {file_path}")
        return False

    with open(file_path, 'r', encoding='utf-8') as f:
        events = json.load(f)

    required_keys = {"id", "era", "title", "description", "options"}
    for idx, evt in enumerate(events):
        missing = required_keys - set(evt.keys())
        if missing:
            print(f"❌ Evento #{idx} ({evt.get('id', 'sem id')}) faltando campos: {missing}")
            return False
    print(f"✅ {len(events)} eventos narrativos em cards validados com sucesso!")
    return True

if __name__ == "__main__":
    data_path = os.path.join(os.path.dirname(__file__), "..", "data", "events.json")
    validate_events(data_path)
