import { useState, useEffect, useCallback } from 'react';
import './App.css';
import { generateMistyPuzzle } from './puzzleEngine';

const AdSlot = ({ height, text }) => (
  <div className="ad-placeholder" style={{ height, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', border: '1px dashed #475569', margin: '8px 0' }}>
    {text}
  </div>
);

function App() {
  const [screen, setScreen] = useState('start'); // start or game
  const [difficulty, setDifficulty] = useState('normal');
  const [puzzle, setPuzzle] = useState(null);
  const [memoStates, setMemoStates] = useState({});
  const [selectedVote, setSelectedVote] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [showHintDialog, setShowHintDialog] = useState(false);
  const [hintMessage, setHintMessage] = useState("");
  const [revealedRoles, setRevealedRoles] = useState({});
  
  // Streak tracking
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreaks, setBestStreaks] = useState({ easy: 0, normal: 0, hard: 0 });

  useEffect(() => {
    const saved = localStorage.getItem('werewolf_best_streaks');
    if (saved) {
      try {
        setBestStreaks(JSON.parse(saved));
      } catch(e) {}
    }
  }, []);

  const saveBestStreak = useCallback((streak, diff) => {
    setBestStreaks(prev => {
      if (streak > prev[diff]) {
        const next = { ...prev, [diff]: streak };
        localStorage.setItem('werewolf_best_streaks', JSON.stringify(next));
        return next;
      }
      return prev;
    });
  }, []);

  const initGame = useCallback((newDiff) => {
    const targetDiff = newDiff || difficulty;
    if (newDiff) setDifficulty(newDiff);

    const newPuzzle = generateMistyPuzzle(targetDiff);
    setPuzzle(newPuzzle);
    
    const initialMemos = {};
    for (let i = 0; i < newPuzzle.roles.length; i++) initialMemos[i] = 'unknown';
    setMemoStates(initialMemos);
    setSelectedVote(null);
    setShowResult(false);
    setRevealedRoles({});
  }, [difficulty]);

  const handleStartGame = (diff) => {
    setCurrentStreak(0);
    initGame(diff);
    setScreen('game');
  };

  const handleRetire = () => {
    setCurrentStreak(0);
    setScreen('start');
  };

  const handleMemoChange = useCallback((id, state) => {
    if (revealedRoles[id]) return;
    setMemoStates(prev => ({ ...prev, [id]: state }));
  }, [revealedRoles]);

  const handleVote = useCallback(() => {
    if (selectedVote === null) return;
    
    const correct = selectedVote === puzzle.solutionId;
    setIsCorrect(correct);
    setShowResult(true);

    if (correct) {
      const newStreak = currentStreak + 1;
      setCurrentStreak(newStreak);
      saveBestStreak(newStreak, difficulty);
    } else {
      setCurrentStreak(0);
    }
  }, [selectedVote, puzzle, currentStreak, difficulty, saveBestStreak]);

  const handleWatchAdForHint = useCallback(() => {
    setIsWatchingAd(true);
    setTimeout(() => {
      setIsWatchingAd(false);
      
      const unrevealedVillagers = puzzle.roles.filter(r => !revealedRoles[r.id] && r.id !== puzzle.solutionId);
      
      if (unrevealedVillagers.length === 0) {
        setHintMessage("これ以上教えられる村人はいないようです…\n（残る未判明の者は『人狼』のみです）");
      } else {
        const target = unrevealedVillagers[Math.floor(Math.random() * unrevealedVillagers.length)];
        setHintMessage(`【天啓】\n${target.name} は 村人 です。`);
        setRevealedRoles(prev => ({ ...prev, [target.id]: 'truth' }));
        setMemoStates(prev => ({ ...prev, [target.id]: 'truth' }));
      }
      setShowHintDialog(true);
    }, 3000);
  }, [puzzle, revealedRoles]);

  return (
    <div className="app-container" style={{ backgroundImage: "url('/misty_village_bg.png')" }}>
      <div className="app-overlay">
        
        {screen === 'start' && (
          <div className="start-screen">
            <h1 className="start-title">一人人狼<br/><span className="start-subtitle">霧の村の推理</span></h1>
            
            <div className="start-ranking">
              <h3>👑 過去の最高連勝記録</h3>
              <p>初級: {bestStreaks.easy} 連勝</p>
              <p>中級: {bestStreaks.normal} 連勝</p>
              <p>上級: {bestStreaks.hard} 連勝</p>
            </div>

            <div className="start-buttons">
              <button className="start-btn" onClick={() => handleStartGame('easy')}>初級で開始 (3人)</button>
              <button className="start-btn" onClick={() => handleStartGame('normal')}>中級で開始 (4人)</button>
              <button className="start-btn" onClick={() => handleStartGame('hard')}>上級で開始 (5人)</button>
            </div>
          </div>
        )}

        {screen === 'game' && puzzle && (
          <>
            <header className="header">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <button className="btn-retire" onClick={handleRetire}>リタイア</button>
                <span>霧の村のミステリー</span>
                <div style={{ width: '60px' }}></div> {/* Spacer for centering */}
              </div>
              <div className="streak-display">
                <span>🔥 連勝: {currentStreak}</span>
                <span className="best-streak">👑 {bestStreaks[difficulty]}</span>
              </div>
            </header>

            <div className="content-area">
              <div className="chat-container">
                {puzzle.dialogueList.map((dialogue, idx) => (
                  <div key={idx} className="chat-bubble-wrapper">
                    <img className="avatar" src={dialogue.role.icon} alt={dialogue.role.name} />
                    <div className="chat-content">
                      <div className="sender-name">{dialogue.role.name}</div>
                      <div className="chat-bubble">
                        {dialogue.statementText}
                      </div>
                    </div>
                  </div>
                ))}
                
                <div className="hint-section">
                  <AdSlot height="60px" text="Hint AdSense Banner" />
                  <button className="hint-btn" onClick={handleWatchAdForHint}>
                    🎥 動画を見てヒントを得る
                  </button>
                </div>
              </div>

              <div className="memo-section">
                <div className="memo-title">推理メモ</div>
                {puzzle.roles.map((role) => (
                  <div key={role.id} className="memo-row">
                    <img className="memo-avatar" src={role.icon} alt={role.name} />
                    <div className="memo-name">{role.name}</div>
                    <div className={`segment-control ${revealedRoles[role.id] ? 'locked' : ''}`}>
                      <button 
                        className={`segment-btn truth ${memoStates[role.id] === 'truth' ? 'active' : ''}`}
                        onClick={() => handleMemoChange(role.id, 'truth')}
                      >村人</button>
                      <button 
                        className={`segment-btn unknown ${memoStates[role.id] === 'unknown' ? 'active' : ''}`}
                        onClick={() => handleMemoChange(role.id, 'unknown')}
                      >不明</button>
                      <button 
                        className={`segment-btn lie ${memoStates[role.id] === 'lie' ? 'active' : ''}`}
                        onClick={() => handleMemoChange(role.id, 'lie')}
                      >人狼</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="voting-section">
                <div className="vote-title">誰が人狼か選んでください</div>
                <div className="vote-chips">
                  {puzzle.roles.map((role) => (
                    <button 
                      key={role.id}
                      className={`vote-chip ${selectedVote === role.id ? 'selected' : ''}`}
                      onClick={() => setSelectedVote(role.id)}
                    >
                      <img src={role.icon} alt="" className="vote-chip-icon" />
                      {role.name}
                    </button>
                  ))}
                </div>
                <button 
                  className="vote-btn" 
                  disabled={selectedVote === null}
                  onClick={handleVote}
                >
                  告発する
                </button>
              </div>
            </div>

            {/* Overlays */}
            <div className={`ad-video-overlay ${isWatchingAd ? 'show' : ''}`}>
              <div className="ad-video-content">
                <div className="spinner"></div>
                <div>動画広告を再生中... (ダミー)</div>
              </div>
            </div>

            <div className={`hint-dialog-overlay ${showHintDialog ? 'show' : ''}`}>
              <div className="hint-card">
                <h3 style={{color: '#818cf8'}}>💡 ヒント</h3>
                <p style={{whiteSpace: 'pre-wrap', lineHeight: '1.5'}}>{hintMessage}</p>
                <button className="next-btn" onClick={() => setShowHintDialog(false)}>閉じる</button>
              </div>
            </div>

            <div className={`result-overlay ${showResult ? 'show' : ''} ${showResult && isCorrect ? 'anim-correct' : ''} ${showResult && !isCorrect ? 'anim-incorrect' : ''}`}>
              <div className="result-card">
                <div className="result-icon">
                  {isCorrect ? '✨' : '💀'}
                </div>
                <div className={`result-title ${isCorrect ? 'correct' : 'incorrect'}`}>
                  {isCorrect ? '見事に見破った！' : '無実の者が犠牲になった...'}
                </div>
                <div className="result-desc">
                  人狼の正体は <strong>{puzzle.roles.find(r=>r.id===puzzle.solutionId)?.name}</strong> でした。
                </div>
                
                <AdSlot height="100px" text="Result AdSense Banner (300x100)" />
                
                <button className="next-btn" onClick={() => initGame(difficulty)} style={{marginTop: '16px'}}>
                  次の夜へ
                </button>
                <button className="btn-retire" onClick={handleRetire} style={{marginTop: '12px', width: '100%'}}>
                  開始画面に戻る
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
