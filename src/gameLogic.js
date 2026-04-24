export const BOARD_SIZE = 4;

export const createEmptyBoard = () =>
  Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0));

export const getEmptyCoordinates = (board) => {
  const emptyCoords = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === 0) {
        emptyCoords.push({ r, c });
      }
    }
  }
  return emptyCoords;
};

export const getRandomEmptyCoordinate = (board) => {
  const emptyCoords = getEmptyCoordinates(board);
  if (emptyCoords.length === 0) return null;
  return emptyCoords[Math.floor(Math.random() * emptyCoords.length)];
};

export const addRandomTile = (board) => {
  const newBoard = JSON.parse(JSON.stringify(board));
  const coord = getRandomEmptyCoordinate(newBoard);
  if (coord) {
    newBoard[coord.r][coord.c] = Math.random() < 0.9 ? 2 : 4;
  }
  return newBoard;
};

export const checkWin = (board) => {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] >= 2048) return true;
    }
  }
  return false;
};

export const checkGameOver = (board) => {
  if (getEmptyCoordinates(board).length > 0) return false;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const current = board[r][c];
      if (
        (r < BOARD_SIZE - 1 && board[r + 1][c] === current) ||
        (c < BOARD_SIZE - 1 && board[r][c + 1] === current)
      ) {
        return false;
      }
    }
  }
  return true;
};

const slide = (row) => {
  const arr = row.filter((val) => val);
  const missing = BOARD_SIZE - arr.length;
  const zeros = Array(missing).fill(0);
  return arr.concat(zeros);
};

const merge = (row, scoreUpdater) => {
  for (let i = 0; i < BOARD_SIZE - 1; i++) {
    if (row[i] !== 0 && row[i] === row[i + 1]) {
      row[i] *= 2;
      row[i + 1] = 0;
      scoreUpdater(row[i]);
    }
  }
  return row;
};

export const moveLeft = (board, scoreUpdater) => {
  const newBoard = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    let row = board[r];
    row = slide(row);
    row = merge(row, scoreUpdater);
    row = slide(row);
    newBoard.push(row);
  }
  return newBoard;
};

export const moveRight = (board, scoreUpdater) => {
  const newBoard = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    let row = [...board[r]].reverse();
    row = slide(row);
    row = merge(row, scoreUpdater);
    row = slide(row);
    newBoard.push(row.reverse());
  }
  return newBoard;
};

export const moveUp = (board, scoreUpdater) => {
  const newBoard = createEmptyBoard();
  for (let c = 0; c < BOARD_SIZE; c++) {
    let col = [board[0][c], board[1][c], board[2][c], board[3][c]];
    col = slide(col);
    col = merge(col, scoreUpdater);
    col = slide(col);
    for (let r = 0; r < BOARD_SIZE; r++) {
      newBoard[r][c] = col[r];
    }
  }
  return newBoard;
};

export const moveDown = (board, scoreUpdater) => {
  const newBoard = createEmptyBoard();
  for (let c = 0; c < BOARD_SIZE; c++) {
    let col = [board[3][c], board[2][c], board[1][c], board[0][c]];
    col = slide(col);
    col = merge(col, scoreUpdater);
    col = slide(col);
    const reversed = col.reverse();
    for (let r = 0; r < BOARD_SIZE; r++) {
      newBoard[r][c] = reversed[r];
    }
  }
  return newBoard;
};
