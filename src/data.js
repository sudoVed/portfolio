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
      "problem": "Recover athlete positions and identities on a top-down football pitch from ordinary monocular broadcast footage.",
      "implementation": "Built two branches: a causal YOLOX/ByteTrack baseline and an accuracy-first recorded system that reuses the published KIST vision backbone. The latter combines its detections, calibration and appearance features with independently evaluated attribute fusion, trajectory filtering and identity recovery; the pretrained detector, OCR and other weights were not trained from scratch.",
      "flow": [
        "Detect and track athletes in broadcast frames; estimate camera geometry from field markings and map player foot positions onto the pitch.",
        "Resolve roles, teams and jersey numbers from track-level visual and positional evidence, then smooth pitch trajectories without editing identities.",
        "Fit a class- and group-balanced L2 logistic model on 13 track-link features, including OSNet appearance evidence; apply guarded segment merges and swaps to recover fragmented IDs."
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
      "evaluation": "Across 58 public validation clips (43,500 input frames; 41,286 scored), identity recovery improved strict GS-HOTA from 51.19 to 52.04 and association accuracy from 67.84 to 70.10. The recorded output merged 111 fragment IDs while preserving every non-ID field. GS-HOTA measures location, detection and identity together, not percent detected.",
      "challenges": "Camera calibration was a major source of inaccurate pitch positions. The public camera model improved localization, while learned links reduced fragmentation but also increased mixed-identity contamination by 1,290 observations. Jersey recognition and long occlusions remain hard.",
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
      "implementation": "The selected regression family uses an empirically fitted wear curve with an initial transient and a power-law progression. The curve is adjusted using a cutter’s observed wear history; Ridge regression estimates the remaining error. Curve fitting, configuration selection and preprocessing occur inside the training folds.",
      "flow": [
        "Create 130 inspection-to-inspection growth targets from 15 physical cutter histories; retain missing labels as missing and observed zero/negative changes as recorded.",
        "Compare 63 configurations using process settings, prior measurements and summaries of six current, vibration and acoustic-emission channels (42 raw sensor features).",
        "Fit the monotone curve using robust nonlinear least squares, adjust its predicted growth by a regularized history ratio clipped to 0–4, then add the Ridge residual."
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
      "evaluation": "Nested grouped cross-validation holds out complete physical cutters and complete machining recipes. The adaptive residual model improves held-out-cutter growth R² from 0.503 to 0.588; it beats the earlier curve-plus-Ridge model on 10 of 15 cutters, but the paired uncertainty interval includes zero.",
      "challenges": "The prior and next cumulative wear readings correlate at 0.977, so a total-wear target overstated performance. Sensor PCA also failed badly because one anomalous initial reference yielded extreme relative features; guarded and raw-only PCA improved but still lost to the simpler history model.",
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
      "implementation": "A PPO policy trained in MuJoCo controls one simulated Unitree Go2 through a policy-modulated trajectory generator and PD joint control. A structured gait prior gives stable coordination, while the neural policy can retime individual legs during disturbance recovery.",
      "flow": [
        "At 50 Hz, the policy receives 60 observation values covering body pose, joint states, velocities, commanded speed, last action and gait phase.",
        "Its 16 outputs represent 12 joint residuals and four per-leg frequency offsets. A shared trot phase and foot trajectory provide nominal movement; PD position control produces joint torques.",
        "An off-balance signal reduces gait and height constraints, fading the nominal swing arc and widening phase offsets to allow bracing or recovery steps."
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
      "evaluation": "The final policy was tested with 0.2 s unannounced torso pushes from eight directions during a trot, 24 episodes per condition: 24/24 at 90 N on flat ground; 24/24 at 75 N and 22/24 at 90 N on 0.15 m uneven terrain. Reported training used three million steps for the final run.",
      "challenges": "Early rewards produced static standing and shuffling rather than gait. A fixed gait clock was too restrictive, so it became a modulated prior. Small-foot collision instability with MuJoCo heightfields led to overlapping box-tile terrain and capsule feet. Sideways pushes on uneven ground caused the remaining falls.",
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
      "implementation": "The complete C++ chess engine owns rules, legal moves and search; the browser is a thin JavaScript interface. A HalfKP NNUE evaluator was trained in PyTorch on labeled Lichess/Stockfish evaluation data, rather than embedding Stockfish as the engine.",
      "flow": [
        "The C++ engine generates moves and searches with alpha-beta, transposition tables, ordering, quiescence, null-move pruning and late-move reductions. A separate Web Worker runs its WASM instance so search does not block the UI.",
        "HalfKP encodes king-relative piece-square features into two 256-value accumulators; their concatenation feeds 256- and 64-wide layers and a centipawn evaluation.",
        "Incremental feature updates, integer-quantized weights and WASM SIMD reduce per-node evaluation cost. The default int8 NNU2 weight file is about 10.5 MB compared with about 42 MB for the float format."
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
      "evaluation": "Incremental and fully rebuilt accumulators were compared bit-for-bit through captures, king moves, promotions and castling. Short tournaments against the hand-crafted evaluator produced 42.5% NNUE score at equal depth 5 and 55% at NNUE depth 6 vs HCE depth 5 (20 games each).",
      "challenges": "A normal move changes few HalfKP features, but moving the king changes its entire perspective and forces a rebuild. Vectorizing the expensive hidden-layer dot products addressed a separate bottleneck. The handcrafted evaluator remained competitive at equal depth, so NNUE strength is not overstated.",
      "limits": "Search time is hardware, browser and position dependent; depth and timing are not an Elo rating or a guarantee across devices.",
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
      "problem": "Learn meaningful tactics in Chain Reaction, where a move can trigger large cascades and an opponent may exploit apparently safe placements.",
      "implementation": "A 6×6 fully convolutional DQN outputs a Q-value per cell. Legal placements are masked, and the same network can evaluate either side by encoding the position from the active player’s perspective. Training progresses through a fixed-opponent curriculum with shaped rewards.",
      "flow": [
        "Encode the spatial game state and mask illegal actions; use a shared CNN to score every cell.",
        "Apply a zero-sum one-step update, negating the opponent’s best next-state Q-value. Train against increasingly difficult heuristic opponents with dense positional and cascade feedback.",
        "Before choosing a risky move in the midgame, simulate its full cascade and the strongest greedy reply. Block unfavorable exchanges and train on penalties for rejected actions."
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
      "evaluation": "The final checkpoint was evaluated against random, defensive and greedy policies in 200 games per opponent, alternating the starting seat. These are heuristic benchmarks, not a human rating.",
      "challenges": "Terminal-only rewards were too sparse. Repeatedly punishing the same exposure created noisy learning, so the training pipeline used simulated cascade losses and move filtering instead; stale early-curriculum experiences were removed from the replay buffer.",
      "limits": "The greedy opponent is still difficult; these reported win rates are against the specified opponent types, not an optimal-play or human-rating claim.",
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
      "problem": "Build a goal-directed differential-drive mobile robot that can map its surroundings and navigate autonomously.",
      "implementation": "Integrated ROS 2 Humble on a Raspberry Pi 5 with RPLIDAR A1 scan matching, mapping/localization, Nav2 and a custom motor-command bridge to an Arduino driving an L298N motor driver. Existing ROS packages provide the perception and planning algorithms; the integration and serial bridge connect them to the physical drivetrain.",
      "flow": [
        "RPLIDAR produces scans; RF2O compares successive scans for odometry. SLAM Toolbox creates or localizes on a saved map.",
        "Nav2 plans and follows navigation goals, publishing forward and turn commands. The custom bridge converts them into normalized differential-drive commands sent over USB serial.",
        "Arduino drives the motors. The bridge’s configured 500 ms command watchdog sends a stop if navigation messages cease. Foxglove provides ROS topic visualization."
      ],
      "metrics": [],
      "evaluation": "The repository documents mapping, saving a map, localization and navigation workflows, manual teleoperation and the motor bridge. Its 500 ms watchdog is a configuration safeguard, not a measured braking-distance result.",
      "challenges": "ROS 2 Humble was integrated using a Docker container on Raspberry Pi OS. Scan-derived odometry avoids wheel encoder or IMU requirements, but LiDAR-only localization is not a demonstrated multisensor fusion system.",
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
