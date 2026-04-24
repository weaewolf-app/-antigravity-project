import { useState, useEffect, useCallback } from 'react';
import {
  createEmptyBoard,
  addRandomTile,
  moveLeft,
  moveRight,
  moveUp,
  moveDown,
  checkGameOver,
  checkWin,
} from './gameLogic';

export const useGameLogic = () => {
  const [board, setBoard] = useState(createEmptyBoard());
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(
    parseInt(localStorage.getItem('2048-best-score')) || 0
  );
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [hasContinued, setHasContinued] = useState(false);

  // Initialize game
  useEffect(() => {
    resetGame();
  }, []);

  const resetGame = () => {
    let newBoard = createEmptyBoard();
    newBoard = addRandomTile(newBoard);
    newBoard = addRandomTile(newBoard);
    setBoard(newBoard);
    setScore(0);
    setGameOver(false);
    setGameWon(false);
    setHasContinued(false);
  };

  const continueGame = () => {
    setGameWon(false);
    setHasContinued(true);
  };

  const updateScore = useCallback((points) => {
    setScore((prevScore) => {
      const newScore = prevScore + points;
      if (newScore > bestScore) {
        setBestScore(newScore);
        localStorage.setItem('2048-best-score', newScore);
      }
      return newScore;
    });
  }, [bestScore]);

  const handleKeyDown = useCallback((e) => {
    if (gameOver || (gameWon && !hasContinued)) return;

    let newBoard;
    let scoreGained = 0;
    const scoreUpdater = (points) => { scoreGained += points; };

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        newBoard = moveUp(board, scoreUpdater);
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        newBoard = moveDown(board, scoreUpdater);
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        newBoard = moveLeft(board, scoreUpdater);
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        newBoard = moveRight(board, scoreUpdater);
        break;
      default:
        return;
    }

    // Check if board changed
    if (JSON.stringify(board) !== JSON.stringify(newBoard)) {
      e.preventDefault();
      const nextBoard = addRandomTile(newBoard);
      setBoard(nextBoard);
      updateScore(scoreGained);

      if (!hasContinued && checkWin(nextBoard)) {
        setGameWon(true);
      } else if (checkGameOver(nextBoard)) {
        setGameOver(true);
      }
    }
  }, [board, gameOver, gameWon, hasContinued, updateScore]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Touch handlers for mobile
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY
    });
  };

  const onTouchMove = (e) => setTouchEnd({
    x: e.targetTouches[0].clientX,
    y: e.targetTouches[0].clientY
  });

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distanceX = touchStart.x - touchEnd.x;
    const distanceY = touchStart.y - touchEnd.y;
    const isLeftSwipe = distanceX > minSwipeDistance;
    const isRightSwipe = distanceX < -minSwipeDistance;
    const isUpSwipe = distanceY > minSwipeDistance;
    const isDownSwipe = distanceY < -minSwipeDistance;

    let key = null;
    if (Math.abs(distanceX) > Math.abs(distanceY)) {
      if (isLeftSwipe) key = 'ArrowLeft';
      if (isRightSwipe) key = 'ArrowRight';
    } else {
      if (isUpSwipe) key = 'ArrowUp';
      if (isDownSwipe) key = 'ArrowDown';
    }

    if (key) {
      handleKeyDown({ key, preventDefault: () => {} });
    }
  };

  return {
    board,
    score,
    bestScore,
    gameOver,
    gameWon,
    resetGame,
    continueGame,
    onTouchStart,
    onTouchMove,
    onTouchEnd
  };
};
