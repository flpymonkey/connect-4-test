export const ROWS = 6;
export const COLS = 7;
export const BOARD_SIZE = ROWS * COLS;

export type CellValue = 0 | 1 | 2;
export type PlayerSlot = 1 | 2;
export type Board = CellValue[];

export interface MoveResult {
  board: Board;
  row: number;
  col: number;
  index: number;
  winner: PlayerSlot | null;
  winningCells: number[];
  isDraw: boolean;
  nextTurn: PlayerSlot;
}

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () => 0 as CellValue);
}

export function cellIndex(row: number, col: number): number {
  return row * COLS + col;
}

export function getCell(board: readonly CellValue[], row: number, col: number): CellValue {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
    throw new RangeError(`Out of bounds cell (${row}, ${col})`);
  }
  return board[cellIndex(row, col)];
}

export function isValidBoard(board: readonly number[]): board is Board {
  return (
    board.length === BOARD_SIZE &&
    board.every((cell) => cell === 0 || cell === 1 || cell === 2)
  );
}

export function findDropRow(board: readonly CellValue[], col: number): number {
  if (!Number.isInteger(col) || col < 0 || col >= COLS) {
    return -1;
  }
  for (let row = ROWS - 1; row >= 0; row -= 1) {
    if (board[cellIndex(row, col)] === 0) {
      return row;
    }
  }
  return -1;
}

export function getValidColumns(board: readonly CellValue[]): number[] {
  const valid: number[] = [];
  for (let col = 0; col < COLS; col += 1) {
    if (board[col] === 0) {
      valid.push(col);
    }
  }
  return valid;
}

export function isBoardFull(board: readonly CellValue[]): boolean {
  for (let col = 0; col < COLS; col += 1) {
    if (board[col] === 0) {
      return false;
    }
  }
  return true;
}

const DIRECTIONS: readonly [number, number][] = [
  [0, 1], // horizontal
  [1, 0], // vertical
  [1, 1], // diagonal down-right
  [1, -1], // diagonal down-left
];

/**
 * Checks if `player` has 4 or more connected discs anywhere on the board.
 * Returns the 0-based cell indices of the winning line, or an empty array.
 */
export function findWinningCells(
  board: readonly CellValue[],
  player: PlayerSlot,
): number[] {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      if (board[cellIndex(row, col)] !== player) continue;

      for (const [dr, dc] of DIRECTIONS) {
        const line: number[] = [cellIndex(row, col)];
        let r = row + dr;
        let c = col + dc;

        while (
          r >= 0 &&
          r < ROWS &&
          c >= 0 &&
          c < COLS &&
          board[cellIndex(r, c)] === player
        ) {
          line.push(cellIndex(r, c));
          r += dr;
          c += dc;
        }

        if (line.length >= 4) {
          return line;
        }
      }
    }
  }

  return [];
}

/**
 * Pure move application mirroring the authoritative Postgres `make_move` RPC.
 */
export function applyMove(
  board: readonly CellValue[],
  col: number,
  player: PlayerSlot,
): MoveResult {
  if (!isValidBoard(board)) {
    throw new Error('Invalid board state');
  }
  const row = findDropRow(board, col);
  if (row === -1) {
    throw new Error(`Column ${col} is full or out of range`);
  }

  const nextBoard = [...board] as Board;
  const index = cellIndex(row, col);
  nextBoard[index] = player;

  const winningCells = findWinningCells(nextBoard, player);
  const winner = winningCells.length >= 4 ? player : null;
  const isDraw = winner === null && isBoardFull(nextBoard);
  const nextTurn: PlayerSlot = player === 1 ? 2 : 1;

  return {
    board: nextBoard,
    row,
    col,
    index,
    winner,
    winningCells,
    isDraw,
    nextTurn,
  };
}

export function normalizeJoinCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}
