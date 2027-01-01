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
      "Curriculum Learning"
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
      "LiDAR Odometry",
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
      "problem": "Recover player positions and identities on a top-down pitch from monocular football broadcasts.",
      "implementation": "Two branches: a causal YOLOX/ByteTrack baseline and a recorded system using the published KIST backbone, with independently evaluated attribute fusion, smoothing and identity recovery.",
      "flow": [
        "Track athletes, calibrate the camera from pitch markings and project their feet onto the pitch.",
        "Fuse track-level role, team and jersey evidence; smooth coordinates without changing IDs.",
        "Use a class- and group-balanced 13-feature L2 logistic verifier, including OSNet appearance evidence, for guarded fragment merges and swaps."
      ],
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
      "evaluation": "On 58 clips, identity recovery raised strict GS-HOTA from 51.19 to 52.04. Known match-kit inputs increased team accuracy from 91.8% to 96.4% and strict GS-HOTA from 52.72 to 54.03 on a separate paired 46-clip evaluation. With jersey checks disabled, the assisted score was 75.03 (diagnostic only).",
      "challenges": "Jersey recognition, occlusions and mixed-identity tracks remain difficult. Visual audit found an apparent outfield team-label reversal in SNGS-092; official scores retain the original annotations.",
      "limits": "Pretrained vision components; public development validation, not the private challenge leaderboard or a live score. Kit-assisted results require operator references and are separate from the unassisted benchmark. No full-match identity claim.",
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
      "problem": "Predict incremental flank wear before the next CNC tool inspection, rather than cumulative wear.",
      "implementation": "Fit a wear curve with transient and power-law terms, adjust it using the cutter’s observed wear history, and learn the remaining error with Ridge regression.",
      "flow": [
        "Build growth targets from successive inspections; retain missing labels and observed zero/negative changes.",
        "Compare 63 configurations using process settings, prior measurements and six sensor channels (42 raw features).",
        "Fit the monotone curve by robust nonlinear least squares, clip the history adjustment ratio to 0–4, then add the Ridge residual."
      ],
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
      "evaluation": "Nested grouped cross-validation holds out complete cutters and machining recipes, fitting preprocessing and model selection within each fold. Growth R² improved from 0.503 to 0.588; MAE improved on 10 of 15 cutters, although the paired uncertainty interval includes zero.",
      "challenges": "Adjacent cumulative wear correlates at 0.977, overstating total-wear results. An anomalous initial sensor reference also damaged PCA generalization; guarded and raw-only PCA still lost to the simpler history model.",
      "limits": "Historical NASA/UC Berkeley data from one milling setup and few independent cutters. Requires last wear and planned exposure; not a tool-failure, remaining-life or deployed monitoring system. No NASA affiliation.",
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
      "problem": "Train a quadruped to walk and recover after unexpected disturbances in simulation.",
      "implementation": "Train a PPO policy for the Unitree Go2 in MuJoCo, with a modulated gait prior and residual PD joint control.",
      "flow": [
        "At 50 Hz, 60 observations encode body pose, joint states, velocities, command, last action and gait phase.",
        "16 outputs: 12 joint residuals and four leg-frequency offsets. A shared trot phase and foot trajectory provide nominal motion; PD control generates torques.",
        "An off-balance signal relaxes gait and height constraints, fades the swing arc and widens phase offsets for bracing or recovery."
      ],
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
      "evaluation": "Final training used three million steps. Recovery tests applied unannounced 0.2 s torso impulses mid-trot from eight directions, 24 episodes per condition: 24/24 recovered at both 100% settings; 22/24 at 90 N on uneven terrain.",
      "challenges": "Early reward functions produced standing and shuffling; a fixed gait clock limited recovery. A modulated prior resolved coordination. Overlapping box-tile terrain and capsule feet replaced unstable small-foot heightfield collisions. Sideways pushes caused the remaining falls.",
      "limits": "Simulation only; no physical Unitree deployment or recovery claim.",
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
      "problem": "Create a complete chess engine running locally in the browser, without an existing engine backend.",
      "implementation": "A C++ engine owns rules and search behind a JavaScript interface. Trained a HalfKP NNUE in PyTorch using labeled Lichess/Stockfish evaluations, not Stockfish as the runtime engine.",
      "flow": [
        "Alpha-beta search uses transposition tables, move ordering, quiescence, null-move pruning and late-move reductions. A separate Web Worker runs WASM off the UI thread.",
        "HalfKP encodes king-relative piece-square features into two 256-value accumulators, followed by 256- and 64-wide layers and centipawn evaluation.",
        "Incremental feature updates, integer weights and WASM SIMD reduce evaluation cost. Int8 NNU2 weights: ~10.5 MB versus ~42 MB float."
      ],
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
      "evaluation": "Bit-exact accumulator checks covered captures, king moves, promotions and castling. Against the hand-crafted evaluator, NNUE scored 42.5% at equal depth 5 and 55% at depth 6 versus HCE depth 5 (20 games each).",
      "challenges": "King moves invalidate the corresponding HalfKP perspective and require a rebuild; most other moves change few features. Vectorized hidden-layer dot products addressed another bottleneck.",
      "limits": "Search timing depends on device, browser and position; not an Elo estimate or speed guarantee.",
      "caption": "The browser chess engine interface."
    },
  },
  {
    title: "Chain Reaction with Reinforcement Learning",
    descriptor: "",
    body:
      "A reinforcement learning agent trained to play Chain Reaction from scratch using curriculum learning and reward shaping. A fully-convolutional DQN trained over ~10,000 episodes across a four-stage curriculum, with a self-simulation risk filter that evaluates the opponent's best reply before committing to a move. The final agent reaches a 95% win rate vs random, 81.5% vs defensive, and 57% vs greedy opponents.",
    tags: ["Python", "PyTorch", "Curriculum Learning", "Reward Modeling"],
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
      "Curriculum Learning": "Four-stage progression against fixed heuristic opponents.",
      "Model Evaluation": "Win rates against random, defensive and greedy opponents.",
      "Git": "Versioned agent and playable web demo."
    },
    details: {
      "problem": "Learn tactical play in Chain Reaction, where one move can trigger a cascading attack.",
      "implementation": "A 6×6 fully convolutional DQN uses one network for either player and trains over 10,000 episodes in a four-stage fixed-opponent curriculum.",
      "flow": [
        "Encode the board from the active player’s perspective; mask illegal cells and output one Q-value per cell.",
        "Use zero-sum one-step updates, negating the opponent’s best next-state Q-value; shape positional and cascade rewards.",
        "Simulate midgame cascades and the strongest greedy reply; block unfavorable exchanges and learn penalties for rejected moves."
      ],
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
      "evaluation": "Final checkpoint tested in 200 games per opponent against random, defensive and greedy policies, alternating starting seats.",
      "challenges": "Terminal-only rewards were sparse; repeated exposure penalties produced noisy learning. Simulated cascade losses and move filtering helped, while stale early-curriculum experiences were removed from replay.",
      "limits": "Greedy remains difficult. Reported wins are against specified heuristics, not optimal-play or human ratings.",
      "caption": "The playable Chain Reaction project."
    },
  },
  {
    title: "Autonomous Mobile Robot",
    descriptor: "",
    body:
      "Integrated a ROS2 differential-drive mobile robot with LiDAR-based odometry, SLAM, Nav2 goal-directed navigation and a custom Arduino motor-command bridge. The documented workflow includes map creation, localization, teleoperation and autonomous navigation.",
    tags: ["ROS2", "LIDAR", "LiDAR Odometry", "Path Planning"],
    href: "https://github.com/sudoVed/autonomous-mobile-robot",
    visual: "robot",
    evidence: {
      "ROS2": "ROS2 software integration and motor bridge.",
      "Autonomous Navigation": "Nav2 goal-directed navigation.",
      "SLAM": "LiDAR-based mapping and localisation.",
      "Path Planning": "Nav2 path planning on the map.",
      "LiDAR Odometry": "RF2O estimates motion from consecutive LiDAR scans without wheel encoders or IMU.",
      "Embedded Systems": "Raspberry Pi 5 and Arduino motor bridge.",
      "Git": "Versioned autonomous navigation project."
    },
    details: {
      "problem": "Build a differential-drive robot workflow for mapping and goal-directed autonomous navigation.",
      "implementation": "Integrate ROS 2 Humble on Raspberry Pi 5 with existing perception/planning packages and a custom Arduino motor-command bridge to an L298N driver.",
      "flow": [
        "RPLIDAR A1 scans drive RF2O scan-matching odometry; SLAM Toolbox creates or localizes on a saved map.",
        "Nav2 publishes forward and turn commands; the bridge sends normalized differential-drive commands over USB serial.",
        "Arduino drives the motors; a configured 500 ms watchdog sends a stop command if messages cease. Foxglove visualizes ROS topics."
      ],
      "metrics": [],
      "evaluation": "Repository documents mapping, map saving, localization, Nav2 and manual teleoperation. The watchdog is a configured safeguard, not measured braking distance.",
      "challenges": "ROS 2 Humble was integrated in Docker on Raspberry Pi OS. LiDAR-only odometry avoids wheel encoders and IMU, but does not demonstrate multisensor fusion.",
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



