const frames = [
  [1, 2, 3, 4, 0, 6, 7, 5, 8],
  [1, 2, 3, 4, 5, 6, 7, 0, 8],
  [1, 2, 3, 4, 5, 6, 7, 8, 0],
];
const board = document.getElementById('board');
const moveStatus = document.getElementById('move-status');
const next = document.getElementById('next-move');
let move = 0;

function renderBoard() {
  const frame = frames[move];
  const solved = move === frames.length - 1;
  frame.forEach((tile, index) => {
    board.children[index].textContent = tile || '';
  });
  const rows = [0, 3, 6].map(start => frame.slice(start, start + 3).map(tile => tile || 'empty').join(', '));
  board.setAttribute('aria-label', 'Puzzle rows: ' + rows.join(' / '));
  moveStatus.textContent = solved ? 'Solved in 2 moves' : 'Move ' + move + ' of 2';
  next.textContent = solved ? 'Replay ↺' : 'Next move →';
}

next.addEventListener('click', () => {
  move = (move + 1) % frames.length;
  renderBoard();
});
renderBoard();
