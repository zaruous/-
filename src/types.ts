/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum EdgeType {
  FLAT = 'flat',
  TAB = 'tab', // protrudes out
  BLANK = 'blank', // indents in
}

export interface Piece {
  id: number;
  correctIndex: number;
  currentIndex: number;
  edges: {
    top: EdgeType;
    right: EdgeType;
    bottom: EdgeType;
    left: EdgeType;
  };
}

export interface GameState {
  pieces: Piece[];
  image: string;
  rows: number;
  cols: number;
  isCompleted: boolean;
  moves: number;
  startTime: number | null;
  elapsedTime: number;
}
