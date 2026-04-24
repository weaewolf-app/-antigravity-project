const StatementTypes = {
  IS_WEREWOLF: 'is_werewolf',
  IS_VILLAGER: 'is_villager',
  AT_LEAST_ONE_WEREWOLF: 'at_least_one_werewolf',
  BOTH_VILLAGERS: 'both_villagers',
  SAME_ROLE: 'same_role',
  DIFF_ROLE: 'diff_role'
};

class Statement {
  constructor(speaker, type, target1 = null, target2 = null) {
    this.speaker = speaker;
    this.type = type;
    this.target1 = target1;
    this.target2 = target2;
  }

  evaluate(state, n) {
    const wIdx = state;
    switch (this.type) {
      case StatementTypes.IS_WEREWOLF: return this.target1 === wIdx;
      case StatementTypes.IS_VILLAGER: return this.target1 !== wIdx;
      case StatementTypes.AT_LEAST_ONE_WEREWOLF: return (this.target1 === wIdx) || (this.target2 === wIdx);
      case StatementTypes.BOTH_VILLAGERS: return (this.target1 !== wIdx) && (this.target2 !== wIdx);
      case StatementTypes.SAME_ROLE: return (this.speaker === wIdx) === (this.target1 === wIdx);
      case StatementTypes.DIFF_ROLE: return (this.speaker === wIdx) !== (this.target1 === wIdx);
      default: return true;
    }
  }
}

function getRandomInt(max) { return Math.floor(Math.random() * max); }

function shuffle(array) {
  let currentIndex = array.length, randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

function generateRandomStatement(speaker, n, difficulty) {
  let allowedTypes = [];
  if (difficulty === 'easy') {
    allowedTypes = [StatementTypes.IS_WEREWOLF, StatementTypes.IS_VILLAGER];
  } else if (difficulty === 'normal') {
    allowedTypes = [StatementTypes.IS_WEREWOLF, StatementTypes.IS_VILLAGER, StatementTypes.SAME_ROLE, StatementTypes.DIFF_ROLE];
  } else {
    // Hard: More complex statements
    allowedTypes = Object.values(StatementTypes);
  }

  const t = allowedTypes[getRandomInt(allowedTypes.length)];
  const others = [];
  for (let i = 0; i < n; i++) if (i !== speaker) others.push(i);

  if ([StatementTypes.IS_WEREWOLF, StatementTypes.IS_VILLAGER, StatementTypes.SAME_ROLE, StatementTypes.DIFF_ROLE].includes(t)) {
    const target1 = others[getRandomInt(others.length)];
    return new Statement(speaker, t, target1);
  } else {
    let targets = [];
    if (others.length < 2) {
      let all = Array.from({length: n}, (_, i) => i);
      shuffle(all);
      targets = all.slice(0, 2);
    } else {
      shuffle(others);
      targets = others.slice(0, 2);
    }
    return new Statement(speaker, t, targets[0], targets[1]);
  }
}

function checkPuzzle(statements, n) {
  const validStates = [];
  for (let state = 0; state < n; state++) {
    let isConsistent = true;
    for (const stmt of statements) {
      const truthValue = stmt.evaluate(state, n);
      const speakerIsVillager = (stmt.speaker !== state);
      if (truthValue !== speakerIsVillager) {
        isConsistent = false;
        break;
      }
    }
    if (isConsistent) validStates.push(state);
  }
  return validStates;
}

function generatePuzzle(n, difficulty) {
  let attempts = 0;
  while (true) {
    attempts++;
    const statements = [];
    for (let i = 0; i < n; i++) statements.push(generateRandomStatement(i, n, difficulty));
    const validStates = checkPuzzle(statements, n);
    if (validStates.length === 1) return { statements, solution: validStates[0] };
    
    // Fallback if infinite loop (rare but possible with very restrictive rules)
    if (attempts > 500 && difficulty === 'easy') {
      difficulty = 'normal'; // Relax constraints
    }
  }
}

const ALL_ROLES = [
  { id: 0, name: '騎士', icon: '/knight_icon.png' },
  { id: 1, name: '占い師', icon: '/fortune_teller_icon.png' },
  { id: 2, name: '村娘', icon: '/village_girl_icon.png' },
  { id: 3, name: '司祭', icon: '/priest_icon.png' },
  { id: 4, name: '長老', icon: '/elder_icon.png' }
];

export function generateMistyPuzzle(difficulty = 'normal') {
  let n = 4;
  if (difficulty === 'easy') n = 3;
  if (difficulty === 'hard') n = 5;

  const puzzleRoles = ALL_ROLES.slice(0, n);
  const puzzle = generatePuzzle(n, difficulty);
  
  const formattedStatements = puzzle.statements.map(stmt => {
    let text = "";
    const t1 = stmt.target1 !== null ? puzzleRoles[stmt.target1].name : "";
    const t2 = stmt.target2 !== null ? puzzleRoles[stmt.target2].name : "";
    
    switch(stmt.speaker) {
      case 0:
        switch(stmt.type) {
          case StatementTypes.IS_WEREWOLF: text = `${t1}は人狼であると断言しよう。`; break;
          case StatementTypes.IS_VILLAGER: text = `${t1}は村人である。疑う余地はない。`; break;
          case StatementTypes.AT_LEAST_ONE_WEREWOLF: text = `${t1}と${t2}のうち、少なくとも1人は人狼だ。`; break;
          case StatementTypes.BOTH_VILLAGERS: text = `${t1}と${t2}はどちらも村人である。私が保証する。`; break;
          case StatementTypes.SAME_ROLE: text = `${t1}は我と同じ陣営である。`; break;
          case StatementTypes.DIFF_ROLE: text = `${t1}は我と違う陣営だ。`; break;
        }
        break;
      case 1:
        switch(stmt.type) {
          case StatementTypes.IS_WEREWOLF: text = `星の導きによれば、${t1}は人狼のようです…。`; break;
          case StatementTypes.IS_VILLAGER: text = `水晶玉には、${t1}が村人だと映っていますわ。`; break;
          case StatementTypes.AT_LEAST_ONE_WEREWOLF: text = `${t1}と${t2}のどちらかから、邪悪な気配を感じます…。`; break;
          case StatementTypes.BOTH_VILLAGERS: text = `${t1}と${t2}の魂は、どちらも清らかですわ。`; break;
          case StatementTypes.SAME_ROLE: text = `${t1}の運命は、私と同じ線を辿っています。`; break;
          case StatementTypes.DIFF_ROLE: text = `${t1}の運命は、私とは交わりません。`; break;
        }
        break;
      case 2:
        switch(stmt.type) {
          case StatementTypes.IS_WEREWOLF: text = `あの…${t1}が人狼だと思います…。`; break;
          case StatementTypes.IS_VILLAGER: text = `${t1}は村人です。信じてください！`; break;
          case StatementTypes.AT_LEAST_ONE_WEREWOLF: text = `${t1}と${t2}のどちらかが嘘をついている気がします…。`; break;
          case StatementTypes.BOTH_VILLAGERS: text = `私、${t1}と${t2}は村人だと信じています。`; break;
          case StatementTypes.SAME_ROLE: text = `${t1}は私と同じ、普通の人です。`; break;
          case StatementTypes.DIFF_ROLE: text = `怖い…${t1}は私とは違うみたいです…。`; break;
        }
        break;
      case 3:
        switch(stmt.type) {
          case StatementTypes.IS_WEREWOLF: text = `神に誓って、${t1}が人狼です。`; break;
          case StatementTypes.IS_VILLAGER: text = `主の御名において、${t1}は善良な村人です。`; break;
          case StatementTypes.AT_LEAST_ONE_WEREWOLF: text = `${t1}と${t2}のいずれかに、悪魔が取り憑いています。`; break;
          case StatementTypes.BOTH_VILLAGERS: text = `${t1}と${t2}は、どちらも神の敬虔な子羊です。`; break;
          case StatementTypes.SAME_ROLE: text = `${t1}は私と同じく、光の道を歩んでいます。`; break;
          case StatementTypes.DIFF_ROLE: text = `${t1}は光の道を外れた者のようです。`; break;
        }
        break;
      case 4: // Elder
        switch(stmt.type) {
          case StatementTypes.IS_WEREWOLF: text = `ワシの長年の勘じゃ。${t1}が人狼に違いない。`; break;
          case StatementTypes.IS_VILLAGER: text = `${t1}はワシが子供の頃から知っておる。村人じゃよ。`; break;
          case StatementTypes.AT_LEAST_ONE_WEREWOLF: text = `嫌な風じゃ…${t1}と${t2}、どちらかが村を裏切っておる。`; break;
          case StatementTypes.BOTH_VILLAGERS: text = `${t1}も${t2}も、立派な村の若者じゃよ。`; break;
          case StatementTypes.SAME_ROLE: text = `${t1}の瞳の奥は、ワシと同じ色をしておる。`; break;
          case StatementTypes.DIFF_ROLE: text = `${t1}からは、ワシらとは違う、忌まわしい臭いがするのう…。`; break;
        }
        break;
    }
    return {
      role: puzzleRoles[stmt.speaker],
      statementText: text
    };
  });

  return {
    solutionId: puzzle.solution,
    dialogueList: formattedStatements,
    roles: puzzleRoles
  };
}
