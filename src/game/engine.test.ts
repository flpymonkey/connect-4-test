import { describe, expect, it } from 'vitest';

import {
  applyMove,
  BOARD_SIZE,
  cellIndex,
  COLS,
  createEmptyBoard,
  findDropRow,
  findWinningCells,
  getValidColumns,
  isBoardFull,
  normalizeJoinCode,
  ROWS,
} from './engine';

describe('Connect 4 pure game engine', () => {
  it('creates an empty 6x7 board', () => {
    const board = createEmptyBoard();
    expect(board).toHaveLength(BOARD_SIZE);
    expect(board.every((cell) => cell === 0)).toBe(true);
    expect(getValidColumns(board)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('drops discs to the lowest open row with gravity', () => {
    let board = createEmptyBoard();
    const first = applyMove(board, 3, 1);
    expect(first.row).toBe(ROWS - 1);
    expect(first.board[cellIndex(ROWS - 1, 3)]).toBe(1);
    expect(first.nextTurn).toBe(2);

    board = first.board;
    const second = applyMove(board, 3, 2);
    expect(second.row).toBe(ROWS - 2);
    expect(second.board[cellIndex(ROWS - 2, 3)]).toBe(2);
    expect(second.nextTurn).toBe(1);
  });

  it('rejects full or out-of-range columns', () => {
    let board = createEmptyBoard();
    for (let i = 0; i < ROWS; i += 1) {
      board = applyMove(board, 0, (i % 2 === 0 ? 1 : 2)).board;
    }

    expect(findDropRow(board, 0)).toBe(-1);
    expect(getValidColumns(board)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(() => applyMove(board, 0, 1)).toThrow(/full or out of range/i);
    expect(() => applyMove(board, -1, 1)).toThrow(/full or out of range/i);
    expect(() => applyMove(board, COLS, 1)).toThrow(/full or out of range/i);
  });

  it('detects a horizontal win', () => {
    let board = createEmptyBoard();
    for (let col = 1; col <= 3; col += 1) {
      board = applyMove(board, col, 1).board;
    }
    const win = applyMove(board, 4, 1);
    expect(win.winner).toBe(1);
    expect(win.isDraw).toBe(false);
    expect(win.winningCells).toEqual([
      cellIndex(5, 1),
      cellIndex(5, 2),
      cellIndex(5, 3),
      cellIndex(5, 4),
    ]);
  });

  it('detects a vertical win', () => {
    let board = createEmptyBoard();
    board = applyMove(board, 2, 2).board;
    board = applyMove(board, 2, 2).board;
    board = applyMove(board, 2, 2).board;
    const win = applyMove(board, 2, 2);

    expect(win.winner).toBe(2);
    expect(win.winningCells).toEqual([
      cellIndex(2, 2),
      cellIndex(3, 2),
      cellIndex(4, 2),
      cellIndex(5, 2),
    ]);
  });

  it('detects both diagonal wins', () => {
    // Down-right diagonal: (2,0), (3,1), (4,2), (5,3)
    const boardDR = createEmptyBoard();
    boardDR[cellIndex(2, 0)] = 1;
    boardDR[cellIndex(3, 1)] = 1;
    boardDR[cellIndex(4, 2)] = 1;
    boardDR[cellIndex(5, 3)] = 1;
    expect(findWinningCells(boardDR, 1)).toEqual([
      cellIndex(2, 0),
      cellIndex(3, 1),
      cellIndex(4, 2),
      cellIndex(5, 3),
    ]);

    // Down-left diagonal: (2,5), (3,4), (4,3), (5,2)
    const boardDL = createEmptyBoard();
    boardDL[cellIndex(2, 5)] = 2;
    boardDL[cellIndex(3, 4)] = 2;
    boardDL[cellIndex(4, 3)] = 2;
    boardDL[cellIndex(5, 2)] = 2;
    expect(findWinningCells(boardDL, 2)).toEqual([
      cellIndex(2, 5),
      cellIndex(3, 4),
      cellIndex(4, 3),
      cellIndex(5, 2),
    ]);
  });

  it('detects a draw on a full board with no 4-in-a-row', () => {
    // Construct a verified draw pattern (alternating pairs per column, shifted every 2 rows)
    const drawBoard = createEmptyBoard();
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const block = Math.floor(r / 2) + c;
        drawBoard[cellIndex(r, c)] = block % 2 === 0 ? 1 : 2;
      }
    }
    // Remove top-left cell and drop the final piece
    const lastPlayer = drawBoard[cellIndex(0, 0)] as 1 | 2;
    drawBoard[cellIndex(0, 0)] = 0;
    expect(isBoardFull(drawBoard)).toBe(false);

    const res = applyMove(drawBoard, 0, lastPlayer);
    expect(res.winner).toBeNull();
    expect(res.isDraw).toBe(true);
    expect(isBoardFull(res.board)).toBe(true);
  });

  it('normalizes room join codes', () => {
    expect(normalizeJoinCode(' ab-12c ')).toBe('AB12C');
  });
});
