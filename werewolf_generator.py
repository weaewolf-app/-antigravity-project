import random

class Statement:
    def __init__(self, speaker, template_type, target1=None, target2=None):
        self.speaker = speaker
        self.type = template_type
        self.target1 = target1
        self.target2 = target2

    def evaluate(self, state, n):
        # state is the index of the werewolf (0 to n-1)
        # role(x) == Werewolf if x == state else Villager
        w_idx = state
        
        if self.type == "is_werewolf":
            return self.target1 == w_idx
        elif self.type == "is_villager":
            return self.target1 != w_idx
        elif self.type == "at_least_one_werewolf":
            return (self.target1 == w_idx) or (self.target2 == w_idx)
        elif self.type == "both_villagers":
            return (self.target1 != w_idx) and (self.target2 != w_idx)
        elif self.type == "same_role":
            speaker_is_w = (self.speaker == w_idx)
            target1_is_w = (self.target1 == w_idx)
            return speaker_is_w == target1_is_w
        elif self.type == "diff_role":
            speaker_is_w = (self.speaker == w_idx)
            target1_is_w = (self.target1 == w_idx)
            return speaker_is_w != target1_is_w
        
        return True

    def to_text(self, names):
        s_name = names[self.speaker]
        t1_name = names[self.target1] if self.target1 is not None else ""
        t2_name = names[self.target2] if self.target2 is not None else ""
        
        if self.type == "is_werewolf":
            return f"{t1_name}は人狼である。"
        elif self.type == "is_villager":
            return f"{t1_name}は村人である。"
        elif self.type == "at_least_one_werewolf":
            return f"{t1_name}と{t2_name}のうち、少なくとも1人は人狼である。"
        elif self.type == "both_villagers":
            return f"{t1_name}と{t2_name}はどちらも村人である。"
        elif self.type == "same_role":
            return f"{t1_name}は私と同じ陣営である。"
        elif self.type == "diff_role":
            return f"{t1_name}は私と違う陣営である。"

def generate_random_statement(speaker, n):
    types = ["is_werewolf", "is_villager", "at_least_one_werewolf", "both_villagers", "same_role", "diff_role"]
    t = random.choice(types)
    
    others = [i for i in range(n) if i != speaker]
    
    if t in ["is_werewolf", "is_villager", "same_role", "diff_role"]:
        # choose 1 target, not themselves
        target1 = random.choice(others)
        return Statement(speaker, t, target1)
    else:
        # choose 2 distinct targets
        if len(others) < 2:
            targets = random.sample(range(n), 2)
        else:
            targets = random.sample(others, 2)
        return Statement(speaker, t, targets[0], targets[1])

def check_puzzle(statements, n):
    valid_states = []
    
    for state in range(n):
        is_consistent = True
        for stmt in statements:
            truth_value = stmt.evaluate(state, n)
            speaker_is_villager = (stmt.speaker != state)
            
            # If speaker is villager, statement must be True
            # If speaker is werewolf, statement must be False
            if truth_value != speaker_is_villager:
                is_consistent = False
                break
        
        if is_consistent:
            valid_states.append(state)
            
    return valid_states

def generate_puzzle(n):
    while True:
        statements = [generate_random_statement(i, n) for i in range(n)]
        valid_states = check_puzzle(statements, n)
        
        if len(valid_states) == 1:
            # Found a unique solution
            return statements, valid_states[0]

def format_puzzle(statements, solution_idx, n):
    names = [chr(ord('A') + i) + "さん" for i in range(n)]
    
    puzzle_text = f"【問題】\n{n}人のキャラクターの中に、1人だけ嘘つきの「人狼」がいます。残りの{n-1}人は常に真実を語る「村人」です。\n以下の発言から、人狼が誰かを当ててください。\n\n"
    
    for stmt in statements:
        puzzle_text += f"{names[stmt.speaker]}: 「{stmt.to_text(names)}」\n"
        
    puzzle_text += f"\n【解答】\n人狼は {names[solution_idx]} です。\n"
    
    # Adding a simple explanation to the answer
    puzzle_text += "【解説】\n"
    for state in range(n):
        if state == solution_idx:
            puzzle_text += f"・{names[state]}が人狼だと仮定すると、すべての発言の真偽が矛盾なく成立します。\n"
        else:
            puzzle_text += f"・{names[state]}が人狼だと仮定すると、矛盾が生じます。\n"
            
    return puzzle_text

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1:
        try:
            num = int(sys.argv[1])
            if 3 <= num <= 5:
                statements, solution = generate_puzzle(num)
                print(format_puzzle(statements, solution, num))
            else:
                print("Error: 3〜5人を指定してください。")
        except ValueError:
            print("Error: 数字を指定してください。")
    else:
        # Default run: generate 3, 4, 5
        for num_chars in range(3, 6):
            print(f"=== {num_chars}人のパズル ===")
            statements, solution = generate_puzzle(num_chars)
            print(format_puzzle(statements, solution, num_chars))
            print("-" * 40)
