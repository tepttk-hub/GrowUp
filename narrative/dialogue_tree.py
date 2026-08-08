"""
Dialogue Tree Simulator - GROWUP
"""

class DialogueNode:
    def __init__(self, node_id, speaker, text):
        self.node_id = node_id
        self.speaker = speaker
        self.text = text
        self.choices = []

    def add_choice(self, text, target_node, stat_effects=None):
        self.choices.append({
            "text": text,
            "target": target_node,
            "effects": stat_effects or {}
        })

if __name__ == "__main__":
    print("🌲 Sistema de Diálogo Ramificado GROWUP ativo.")
