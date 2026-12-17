import type { Project } from '@/types/content';

/**
 * Nine-Board Tic-Tac-Toe.
 *
 * The clearest algorithms piece in the portfolio, and the natural first
 * candidate for a WebAssembly demo — its own roadmap already lists an
 * Emscripten build, and the engine does no I/O, which is what makes that
 * feasible rather than aspirational.
 */
export const nineBoardTicTacToe: Project = {
  id: 'nine-board-tictactoe',
  displayName: 'Nine-Board Tic-Tac-Toe',
  executable: 'NBTicTacToe.exe',
  icon: 'nine-board',
  version: '1.0.0',
  status: 'stable',
  category: 'systems',
  featured: false,
  desktopShortcut: false,

  tagline:
    'A C++17 nine-board tic-tac-toe engine with four agents, including alpha-beta minimax and Monte Carlo tree search.',

  overview:
    'Nine tic-tac-toe boards sit in a 3×3 grid. Playing cell (r, c) sends your opponent to board (r, c); if that board is full they may play anywhere. The first three-in-a-row on any single board wins the whole game. That redirect rule makes the branching factor large and the position space awkward, which is what makes it a real search problem rather than a solved toy. Four agents play it: a human, a random baseline, an alpha-beta minimax and an MCTS agent, all behind one interface.',

  problem:
    'Standard tic-tac-toe is solved and uninteresting to search. The nine-board variant is not, but it has a property that quietly breaks the usual optimisation: the last cell played determines the active board, so two different move orders almost always leave you in different positions and genuine transpositions are rare.',

  solution:
    'The rules, the agents and the console output are kept strictly apart. The board and the game state do no I/O at all, which is what makes a position searchable and means a graphical front end would only need to replace the renderer. Adding a fifth agent is one class and one line in the menu; the game loop never changes.',

  role: 'Sole developer.',

  technologies: ['cpp', 'cmake', 'algorithms', 'testing', 'software-architecture', 'git'],

  features: [
    'Negamax with alpha-beta pruning, iterative deepening under a wall-clock budget so a usable move is always ready when time runs out',
    'Transposition table of one million entries keyed by Zobrist hash, with mate-score adjustment so depth-relative win scores survive storage',
    'Move ordering from the transposition table, which is where most of the pruning comes from',
    'Monte Carlo tree search: UCB1 selection, single-node expansion, light random playouts, backpropagation',
    'A tournament harness for AI-versus-AI matches and search benchmarks',
    'Board rendering that highlights the board the next move is forced into, and names the winning board in the result',
    '62 checks including apply/undo round-trips over 300 random games and Zobrist hash consistency, clean under AddressSanitizer and UndefinedBehaviorSanitizer',
  ],

  architecture:
    'One 3×3 board handles validation and win detection; the nine-board position layers the redirect rule, legal-move generation, apply and undo, and Zobrist hashing on top. Agents implement a single method that takes a position and returns a move, so the game loop is indifferent to which is playing. All console output lives in one renderer.',

  challenges: [
    {
      challenge:
        'The transposition table removed only about one percent of nodes at a fixed depth, which looked like the effort had been wasted.',
      solution:
        'Measuring it separately from iterative deepening showed where the value actually is: as a move-ordering source across deepening passes it buys a full extra ply for the same time budget. The right conclusion was that the table was being measured against the wrong baseline, not that it was useless. The gain is stated as a ply rather than as a depth, because the depth any budget reaches depends on the machine and the build. The harness prints depth 8 in one place in this repository and depth 10 on the laptop it was last run on.',
    },
    {
      challenge:
        'A subtly wrong transposition table is very hard to notice, because the search still returns plausible moves.',
      solution:
        'A test asserts that depth-5 scores match exactly with the table enabled and disabled. The table may change how fast a fixed-depth search runs; it must never change the result. That single invariant catches the entire class of bug.',
    },
  ],

  lessons: [
    'Keeping the rules free of input and output was not a style preference. It is the reason the position can be searched at all, and the reason a browser build is a realistic next step.',
    'An optimisation that appears to do nothing is often being measured against the wrong baseline.',
  ],

  /**
   * Three captures rather than a game log. The interesting thing about this
   * project is the search, and a sequence of boards does not show a search —
   * so these cover the agent choice, the redirect rule that makes the position
   * hard, and the win. The numbers that would show the search belong in the
   * tournament harness output, which is not here yet.
   */
  screenshots: [
    {
      src: '/projects/nine-board-tictactoe/tournament.png',
      alt: 'Tournament output over 12 games per pairing at 30ms per move: minimax beats random 12-0, MCTS beats random 12-0, and minimax beats MCTS 7 to 5 for a 58.3% score. Below it, search throughput from the opening position at a 150ms budget, with minimax reaching depth 10 at 3.8 million nodes per second, MCTS running 72,064 playouts.',
      caption:
        'Both searches beat random without dropping a game; against each other it is close, and 12 games is a small enough sample that the margin moves between runs. The throughput figures are build- and machine-specific, which is why the harness prints the budget and the conditions alongside them.',
      width: 1452,
      height: 316,
    },
    {
      src: '/projects/nine-board-tictactoe/agents.png',
      alt: 'The opening screen explaining the redirect rule, followed by a prompt to choose the X and O players from human, random, minimax with alpha-beta and iterative deepening, or Monte Carlo tree search.',
      caption:
        'Four agents behind one interface, chosen independently for each side, so human against the search, or either search against the other, is a menu choice rather than a code change.',
      width: 1246,
      height: 752,
    },
    {
      src: '/projects/nine-board-tictactoe/forced-board.png',
      alt: 'The nine boards in a three by three grid with board (3,1) outlined in asterisks as the active board, then after a move to cell (2,3) the outline has moved to board (2,3).',
      caption:
        'The rule the whole project turns on: playing cell (r, c) sends your opponent to board (r, c). The outline moves with it, because a player who has to work out where they are allowed to play is being asked the wrong question.',
      width: 1274,
      height: 1234,
    },
    {
      src: '/projects/nine-board-tictactoe/win.png',
      alt: 'The final position, with board (3,1) outlined and holding three X marks in a column, and the result line "Player X (Human) wins on board (3,1)!"',
      caption:
        'The result names the board, not just the winner. With nine boards in play, "X wins" on its own leaves the reader hunting for the line that ended it.',
      width: 1322,
      height: 1346,
    },
  ],
  links: {
    github: 'https://github.com/AdrahSeedorf/NBTicTacToe',
  },
  // Dates are taken from the repository history rather than from memory. For
  // the projects that began as coursework the real start is earlier, but an
  // approximate date nobody can check is worth less than a precise one that
  // anyone can.
  dateStarted: '2026-08',
  dateCompleted: '2026-09',
};
