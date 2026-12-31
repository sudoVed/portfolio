export const skills = [
  {
    group: "Robotics & Autonomous Systems",
    items: [
      "ROS2",
      "Autonomous Navigation",
      "SLAM",
      "Path Planning",
      "Sensor Fusion",
      "Embedded Systems",
    ],
  },
  {
    group: "AI & Machine Learning",
    items: [
      "Reinforcement Learning",
      "PyTorch",
      "Neural Networks",
      "Machine Learning",
      "Reward Modeling",
      "Self-Play",
    ],
  },
  {
    group: "Systems & Performance",
    items: [
      "WebAssembly",
      "SIMD / Vectorization",
      "Model Quantization",
      "Multithreading",
    ],
  },
  {
    group: "Software Development",
    items: [
      "Python",
      "C++",
      "React",
      "JavaScript",
      "WebSockets",
      "Database Management",
    ],
  },
  {
    group: "Tools & Infrastructure",
    items: [
      "Git",
      "Linux",
      "Docker",
      "VS Code",
    ],
  },
];

export const projects = [
  {
    title: "Football Game State Reconstruction",
    descriptor: "Broadcast footage to a player minimap",
    body:
      "Built a recorded-footage pipeline that combines pretrained vision models, pitch calibration, jersey recognition and learned identity recovery. The final system reached 52.04 GS-HOTA on 58 public SoccerNet validation clips, with 94.9% athlete detection recall, 0.52 m median pitch localisation error and 87.3% less high-frequency map jitter.",
    tags: ["Python", "PyTorch", "OpenCV", "YOLOX", "OSNet", "Computer Vision"],
    href: "https://github.com/sudoVed/football-game-state-reconstruction",
    visual: "football",
  },
  {
    title: "CNC Tool Wear Prediction",
    descriptor: "Forecasting incremental cutter wear",
    body:
      "Used public NASA / UC Berkeley milling data to predict wear growth, rather than the already-known cumulative wear. Benchmarked 63 configurations with nested grouped validation, combining an adaptive wear curve with Ridge residual learning. The model achieved 0.0296 mm MAE and 0.588 R² across 130 held-out-tool measurement transitions.",
    tags: ["Python", "scikit-learn", "SciPy", "pandas", "Regression"],
    href: "https://github.com/sudoVed/cnc-tool-wear-prediction",
    visual: "cnc",
  },
  {
    title: "STRIDE - RL Quadruped Locomotion",
    descriptor: "",
    body:
      "Trained a 15 kg Unitree Go2 quadruped to locomote from scratch with deep reinforcement learning (PPO in MuJoCo), developing a single neural locomotion policy for gait generation and disturbance recovery. The policy recovers from impulsive, unanticipated mid-gait pushes across 8 directions — 100% recovery at 90 N (~0.6× body weight) on flat ground, and 100% / 91.7% recovery at 75 N / 90 N on procedurally generated uneven terrain (0.15 m elevation).",
    tags: ["Python", "PyTorch", "MuJoCo", "PPO", "Reinforcement Learning"],
    href: "https://github.com/sudoVed/stride-v1",
    visual: "stride",
  },
  {
    title: "Chess Engine - Browser NNUE Engine",
    descriptor: "",
    body:
      "A complete chess engine written from scratch in C++ and compiled to WebAssembly, running entirely in the browser with no backend, Stockfish, or chess libraries. It pairs an alpha-beta search (transposition tables, move ordering, quiescence, null-move pruning, late-move reductions) with a HalfKP NNUE evaluator trained from scratch in PyTorch. Incremental accumulator updates, integer quantization, and WASM SIMD cut per-evaluation cost ~3-4x, verified bit-exact against full rebuilds — a depth-10 NNUE search runs in ~330 ms.",
    tags: ["C++", "WebAssembly", "SIMD", "PyTorch", "NNUE"],
    href: "https://github.com/sudoVed/chees",
    href2: "https://chess.vhades.dpdns.org",
    visual: "chess",
  },
  {
    title: "Chain Reaction with Reinforcement Learning",
    descriptor: "",
    body:
      "A reinforcement learning agent trained to play Chain Reaction from scratch using self-play and reward shaping. A fully-convolutional DQN trained over ~10,000 episodes across a four-stage curriculum, with a self-simulation risk filter that evaluates the opponent's best reply before committing to a move. The final agent reaches a 95% win rate vs random, 81.5% vs defensive, and 57% vs greedy opponents.",
    tags: ["Python", "PyTorch", "Self-Play", "Reward Modeling"],
    href: "https://github.com/sudoVed/chain-reaction",
    href2: "https://chain.vhades.dpdns.org",
    visual: "chain",
  },
  {
    title: "Autonomous Mobile Robot",
    descriptor: "",
    body:
      "A fully autonomous mobile robot capable of SLAM, real-time navigation, and goal-directed movement. It utilizes LIDAR to build a live map and plans paths dynamically without human intervention.",
    tags: ["ROS2", "LIDAR", "Sensor Fusion", "Path Planning"],
    href: "https://github.com/sudoVed/autonomous-mobile-robot",
    visual: "robot",
  },
];
