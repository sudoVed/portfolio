export const skills = [
  {
    "group": "Machine Learning & Data",
    "items": [
      "Machine Learning",
      "Regression",
      "Model Evaluation",
      "scikit-learn",
      "NumPy",
      "pandas",
      "SciPy"
    ]
  },
  {
    "group": "Deep Learning & Reinforcement",
    "items": [
      "Deep Learning",
      "PyTorch",
      "Reinforcement Learning",
      "PPO",
      "DQN",
      "Reward Modeling",
      "Self-Play"
    ]
  },
  {
    "group": "Computer Vision",
    "items": [
      "Object Detection",
      "Multi-Object Tracking",
      "Re-identification",
      "Camera Calibration",
      "OpenCV",
      "YOLOX",
      "OSNet"
    ]
  },
  {
    "group": "Robotics & Autonomous Systems",
    "items": [
      "ROS2",
      "Autonomous Navigation",
      "SLAM",
      "Path Planning",
      "Sensor Fusion",
      "Embedded Systems",
      "MuJoCo"
    ]
  },
  {
    "group": "Programming & Software",
    "items": [
      "Python",
      "C++",
      "JavaScript",
      "Git"
    ]
  },
  {
    "group": "Systems & Performance",
    "items": [
      "WebAssembly",
      "SIMD / Vectorization",
      "Model Quantization",
      "Web Worker Concurrency"
    ]
  }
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
    evidence: {
      "Python": "Inference, offline evaluation and replay pipeline.",
      "PyTorch": "Pretrained detection and athlete recognition components.",
      "Deep Learning": "Integrated pretrained detector and re-identification networks.",
      "Machine Learning": "Regularised logistic identity-link verification.",
      "Object Detection": "Integrated and evaluated pretrained YOLOX on broadcast athlete detections.",
      "Re-identification": "Compared pretrained OSNet appearance embeddings and combined identity evidence in offline track recovery.",
      "OpenCV": "Camera and image-space geometry operations.",
      "YOLOX": "Integrated pretrained athlete detector into broadcast inference.",
      "OSNet": "Integrated pretrained athlete re-identification embeddings.",
      "Camera Calibration": "Mapped image-space detections to a planar football pitch.",
      "Multi-Object Tracking": "Track linking, occlusion recovery and identity continuity.",
      "Model Evaluation": "58 public validation clips, strict tracking and component diagnostics.",
      "Git": "Versioned source and benchmark evidence."
    },
    details: {
      "problem": "Recover athlete positions and identities on a top-down football pitch from ordinary monocular broadcast footage.",
      "implementation": "Built a modular causal branch and an accuracy-first recorded branch. The latter combines published KIST detection, re-identification and camera models with independently tested team/jersey evidence, temporal smoothing and a 13-feature regularised logistic identity-link verifier. The large detector, OCR and other pretrained weights were reused, not trained from scratch.",
      "metrics": [
        [
          "52.04 GS-HOTA",
          "58 public validation clips"
        ],
        [
          "94.9% athlete recall",
          "Image-space detection diagnostic"
        ],
        [
          "0.52 m",
          "Median pitch localisation error"
        ],
        [
          "87.3% less jitter",
          "High-frequency map jitter vs prior unsmoothed hybrid"
        ]
      ],
      "evaluation": "The selected recorded pipeline improved from 51.19 to 52.04 GS-HOTA and 67.84 to 70.10 association accuracy after identity recovery; 111 fragmented track IDs were merged. GS-HOTA is a strict joint tracking, location and identity score, not percentage accuracy.",
      "limits": "This is a repeatedly used public development-validation benchmark, not the private challenge leaderboard or a live score. Jersey recognition and long gaps remain difficult; no full-match persistent identity result is claimed.",
      "caption": "Anonymised pitch-only output from a selected validation clip. No original broadcast footage."
    },
  },
  {
    title: "CNC Tool Wear Prediction",
    descriptor: "Forecasting incremental cutter wear",
    body:
      "Used public NASA / UC Berkeley milling data to predict wear growth, rather than the already-known cumulative wear. Benchmarked 63 configurations with nested grouped validation, combining an adaptive wear curve with Ridge residual learning. The model achieved 0.0296 mm MAE and 0.588 R² across 130 held-out-tool measurement transitions.",
    tags: ["Python", "scikit-learn", "SciPy", "pandas", "Regression"],
    href: "https://github.com/sudoVed/cnc-tool-wear-prediction",
    visual: "cnc",
    evidence: {
      "Python": "Dataset processing, grouped evaluation and evaluation plots.",
      "Machine Learning": "Benchmarked 63 regression and dimensionality-reduction configurations.",
      "scikit-learn": "Regularised regressors, PCA, and nested grouped cross-validation.",
      "NumPy": "Numerical arrays, feature processing and regression evaluation.",
      "pandas": "Run and transition feature tables from milling data.",
      "SciPy": "Bounded robust nonlinear least-squares fit of the wear curve.",
      "Regression": "Adaptive wear curve plus Ridge residual prediction.",
      "Model Evaluation": "Leave-physical-tool-out/leave-recipe-out evaluation.",
      "Git": "Versioned experiments and actual prediction plots."
    },
    details: {
      "problem": "Predict the additional flank wear that a cutter develops before the next inspection. Predicting total wear from the previous reading was misleading because adjacent cumulative measurements were already correlated at 0.977.",
      "implementation": "Compared 63 configurations on public NASA / UC Berkeley milling data. The final model combines a fitted empirical wear curve, the current cutter’s observed history and a Ridge regressor for remaining error. Each training fold selects its own configuration and fits preprocessing without seeing the held-out tool.",
      "metrics": [
        [
          "0.0296 mm MAE",
          "Held-out-tool wear growth"
        ],
        [
          "0.588 R²",
          "Growth, not cumulative wear"
        ],
        [
          "130 transitions",
          "Across 15 physical tool cases"
        ],
        [
          "0.0324 mm MAE",
          "Held-out machining recipe"
        ]
      ],
      "evaluation": "Used complete tool and recipe groups in nested validation, not random row splits. PCA compressed correlated sensor channels but an anomalous reference damaged generalisation. The simpler history-plus-curve residual model outperformed the tested PCA variants.",
      "limits": "Historical data from one milling setup and small independent tool groups. Requires the last measured wear and planned exposure; not a tool-failure, remaining-life, or deployed monitoring system. No NASA affiliation is claimed.",
      "caption": "Actual held-out measurement transitions and corresponding growth predictions."
    },
  },
  {
    title: "STRIDE - RL Quadruped Locomotion",
    descriptor: "",
    body:
      "Trained a 15 kg Unitree Go2 quadruped to locomote from scratch with deep reinforcement learning (PPO in MuJoCo), developing a single neural locomotion policy for gait generation and disturbance recovery. The policy recovers from impulsive, unanticipated mid-gait pushes across 8 directions — 100% recovery at 90 N (~0.6× body weight) on flat ground, and 100% / 91.7% recovery at 75 N / 90 N on procedurally generated uneven terrain (0.15 m elevation).",
    tags: ["Python", "PyTorch", "MuJoCo", "PPO", "Reinforcement Learning"],
    href: "https://github.com/sudoVed/stride-v1",
    visual: "stride",
    evidence: {
      "Python": "MuJoCo training and simulation workflow.",
      "Reinforcement Learning": "Single PPO policy for gait and disturbance recovery.",
      "PPO": "Trained a proximal policy optimisation locomotion policy.",
      "MuJoCo": "Simulated quadruped locomotion and disturbance recovery.",
      "PyTorch": "Neural locomotion policy.",
      "Deep Learning": "One learned policy rather than independent gaits.",
      "Machine Learning": "Trained reinforcement learning locomotion policy.",
      "Model Evaluation": "Disturbance recovery over flat and uneven simulated terrain.",
      "Git": "Versioned simulation and training code."
    },
    details: {
      "problem": "Train a quadruped locomotion policy that keeps walking and recovers after unexpected disturbances.",
      "implementation": "A single PPO policy for a simulated 15 kg Unitree Go2 in MuJoCo combines parameterised gait generation and residual PD control. Recovery is tested against impulsive mid-gait pushes from eight directions.",
      "metrics": [
        [
          "100%",
          "90 N recovery on flat terrain"
        ],
        [
          "91.7%",
          "90 N recovery on 0.15 m uneven terrain"
        ],
        [
          "100%",
          "75 N recovery on uneven terrain"
        ]
      ],
      "evaluation": "Recovery is reported under the simulated disturbance conditions above; the policy was trained for locomotion and tested on procedurally generated terrain.",
      "limits": "Simulation only. These results are not evidence of deployment or recovery on a physical Unitree robot.",
      "caption": "Quadruped locomotion project visual; all reported recovery tests are in simulation."
    },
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
    evidence: {
      "Python": "PyTorch NNUE evaluator training.",
      "C++": "Alpha-beta search and incremental NNUE evaluation.",
      "JavaScript": "Browser board UI, engine bridge, asynchronous search and controls.",
      "Web Worker Concurrency": "Runs a separate WASM engine in a Web Worker, keeping search off the UI thread; the search itself is single-threaded.",
      "PyTorch": "Training the HalfKP NNUE evaluator.",
      "Deep Learning": "HalfKP NNUE position evaluation.",
      "Machine Learning": "Trained learned position evaluator.",
      "WebAssembly": "Runs the complete engine in the browser.",
      "SIMD / Vectorization": "WASM SIMD inference.",
      "Model Quantization": "Integer-quantised evaluator.",
      "Model Evaluation": "Incremental accumulator checks against full rebuilds.",
      "Git": "Versioned search engine, NNUE code and web demo."
    },
    details: {
      "problem": "Create a complete chess engine that runs locally in a browser, rather than querying a backend or wrapping an existing engine.",
      "implementation": "C++ alpha-beta search with a transposition table, move ordering, quiescence, null-move pruning and late-move reductions. Trained a HalfKP NNUE evaluator in PyTorch; incremental accumulator updates, integer quantisation and WASM SIMD reduce evaluation cost.",
      "metrics": [
        [
          "3–4×",
          "Lower per-evaluation cost"
        ],
        [
          "~330 ms",
          "Reported depth-10 NNUE search"
        ]
      ],
      "evaluation": "Incremental updates were checked bit-exact against full accumulator rebuilds. The browser demo runs the engine without a server-side chess library.",
      "limits": "Search time is hardware, browser and position dependent; depth and timing are not an Elo rating or a guarantee across devices.",
      "caption": "The browser chess engine interface."
    },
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
    evidence: {
      "Python": "Training, simulations and evaluation.",
      "Reinforcement Learning": "Fully convolutional deep Q-network.",
      "DQN": "Fully convolutional Q-value policy with action masking.",
      "PyTorch": "DQN implementation.",
      "Deep Learning": "Spatial convolutional value function.",
      "Machine Learning": "Curriculum learning and action masking.",
      "Reward Modeling": "Reward shaping for discrete gameplay.",
      "Self-Play": "Agent training through self-play.",
      "Model Evaluation": "Win rates against random, defensive and greedy opponents.",
      "Git": "Versioned agent and playable web demo."
    },
    details: {
      "problem": "Learn meaningful tactics in Chain Reaction, where a move can trigger large cascades and an opponent may exploit apparently safe placements.",
      "implementation": "A fully convolutional DQN with spatial board encoding, reward shaping, action masking and self-play; trained over approximately 10,000 episodes in a four-stage curriculum. Before committing to a move, a self-simulation risk filter considers the opponent’s best reply.",
      "metrics": [
        [
          "95%",
          "Win rate vs random"
        ],
        [
          "81.5%",
          "Vs defensive"
        ],
        [
          "57%",
          "Vs greedy"
        ]
      ],
      "evaluation": "Compared the resulting policy against three different heuristic opponents to distinguish basic game competence from tougher tactical play.",
      "limits": "The greedy opponent is still difficult; these reported win rates are against the specified opponent types, not an optimal-play or human-rating claim.",
      "caption": "The playable Chain Reaction project."
    },
  },
  {
    title: "Autonomous Mobile Robot",
    descriptor: "",
    body:
      "A fully autonomous mobile robot capable of SLAM, real-time navigation, and goal-directed movement. It utilizes LIDAR to build a live map and plans paths dynamically without human intervention.",
    tags: ["ROS2", "LIDAR", "Sensor Fusion", "Path Planning"],
    href: "https://github.com/sudoVed/autonomous-mobile-robot",
    visual: "robot",
    evidence: {
      "ROS2": "ROS2 software integration and motor bridge.",
      "Autonomous Navigation": "Nav2 goal-directed navigation.",
      "SLAM": "LiDAR-based mapping and localisation.",
      "Path Planning": "Nav2 path planning on the map.",
      "Sensor Fusion": "LiDAR odometry and robotics sensor integration.",
      "Embedded Systems": "Raspberry Pi 5 and Arduino motor bridge.",
      "Git": "Versioned autonomous navigation project."
    },
    details: {
      "problem": "Build a goal-directed differential-drive mobile robot that can map its surroundings and navigate autonomously.",
      "implementation": "Integrated LiDAR odometry/SLAM, Nav2 navigation and a custom ROS2-to-Arduino motor bridge on a Raspberry Pi 5. The bridge connects high-level motion commands with the lower-level differential-drive motor controller.",
      "metrics": [],
      "evaluation": "The project focuses on practical ROS2, sensing and embedded-control integration, supported by the project repository.",
      "limits": "No quantitative navigation accuracy, battery-runtime or deployment-scale benchmark is claimed.",
      "caption": "Autonomous mobile robot project visual."
    },
  },
];

// Only chips with a concrete, published project mapping are interactive.
export function getSkillProjects(skill) {
  return projects
    .filter(project => Object.hasOwn(project.evidence, skill))
    .map(project => ({ project, note: project.evidence[skill] }));
}
