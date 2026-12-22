import React from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';

import { cellIndex, COLS, findDropRow, ROWS, type CellValue } from '@/game/engine';

interface Connect4BoardProps {
  board: readonly number[];
  winningCells: readonly number[];
  canPlay: boolean;
  submitting: boolean;
  mySlot: 1 | 2 | null;
  onDropColumn: (col: number) => void;
}

export function Connect4Board({
  board,
  winningCells,
  canPlay,
  submitting,
  mySlot,
  onDropColumn,
}: Connect4BoardProps) {
  const { width } = useWindowDimensions();
  const maxBoardWidth = Math.min(width - 32, 460);
  const cellSize = Math.floor((maxBoardWidth - 24 - (COLS - 1) * 6) / COLS);
  const winSet = new Set(winningCells);
  const typedBoard = board as readonly CellValue[];

  return (
    <View className="items-center">
      {/* Column drop triggers */}
      <View className="flex-row gap-1.5 px-3 mb-2">
        {Array.from({ length: COLS }, (_, col) => {
          const isOpen = findDropRow(typedBoard, col) !== -1;
          const enabled = canPlay && !submitting && isOpen;
          return (
            <Pressable
              key={`trigger-${col}`}
              testID={`col-button-${col}`}
              accessibilityRole="button"
              accessibilityLabel={`Drop disc in column ${col + 1}`}
              disabled={!enabled}
              onPress={() => onDropColumn(col)}
              style={{ width: cellSize, height: 34 }}
              className={`items-center justify-center rounded-xl border ${
                enabled
                  ? mySlot === 1
                    ? 'bg-red-500/20 border-red-400 active:bg-red-500/40'
                    : 'bg-yellow-400/20 border-yellow-300 active:bg-yellow-400/40'
                  : 'bg-slate-800/40 border-slate-800 opacity-40'
              }`}
            >
              <Text className="text-xs font-bold text-slate-100">
                {isOpen ? '▼' : '×'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Main 6x7 Board Frame */}
      <View className="bg-blue-700 rounded-3xl p-3 border-2 border-blue-500/60 shadow-xl">
        <View className="flex-row gap-1.5">
          {Array.from({ length: COLS }, (_, col) => {
            const isOpen = findDropRow(typedBoard, col) !== -1;
            const enabled = canPlay && !submitting && isOpen;

            return (
              <Pressable
                key={`col-${col}`}
                disabled={!enabled}
                onPress={() => onDropColumn(col)}
                className="gap-1.5"
              >
                {Array.from({ length: ROWS }, (_, row) => {
                  const idx = cellIndex(row, col);
                  const value = board[idx] ?? 0;
                  const isWinning = winSet.has(idx);

                  const discColor =
                    value === 1
                      ? 'bg-red-500'
                      : value === 2
                        ? 'bg-yellow-400'
                        : 'bg-slate-950';

                  return (
                    <View
                      key={`cell-${idx}`}
                      testID={`cell-${row}-${col}`}
                      style={{
                        width: cellSize,
                        height: cellSize,
                        borderRadius: cellSize / 2,
                      }}
                      className={`items-center justify-center ${discColor} ${
                        isWinning
                          ? 'border-4 border-white'
                          : value === 0
                            ? 'border border-blue-900'
                            : 'border-2 border-black/20'
                      }`}
                    />
                  );
                })}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
