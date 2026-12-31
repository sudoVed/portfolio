import assert from "node:assert/strict";
import { test } from "node:test";
import { skills, projects, getSkillProjects } from "./data.js";

test("all six case studies have unique stable project keys, links and evidence", () => {
  assert.equal(projects.length, 6);
  assert.equal(new Set(projects.map(p => p.visual)).size, projects.length);
  const names = new Set(skills.flatMap(group => group.items));
  for (const p of projects) {
    assert.ok(p.details.problem && p.details.implementation && p.details.evaluation && p.details.limits);
    assert.ok(Array.isArray(p.details.metrics));
    assert.equal(p.details.flow.length,3);
    assert.ok(p.details.flow.every(step=>step.length>40));
    assert.ok(p.details.challenges.length>80);
    assert.match(p.href, /^https:\/\/github\.com\/sudoVed\//);
    for (const [skill, evidence] of Object.entries(p.evidence)) {
      assert.ok(names.has(skill), skill);
      assert.ok(evidence.length > 8);
      assert.ok(getSkillProjects(skill).some(item => item.project === p));
    }
  }
});

test("skill links resolve actual evidence, not invented project associations", () => {
  const ids = name => getSkillProjects(name).map(item => item.project.visual);
  assert.deepEqual(ids("PyTorch"), ["football", "stride", "chess", "chain"]);
  assert.deepEqual(ids("OpenCV"), ["football"]);
  assert.deepEqual(ids("scikit-learn"), ["cnc"]);
  assert.deepEqual(ids("ROS2"), ["robot"]);
  assert.deepEqual(ids("WebAssembly"), ["chess"]);
  assert.deepEqual(ids("WebSockets"), []); // retired chat app is not falsely linked
  assert.deepEqual(ids("Database Management"), []);
  assert.deepEqual(ids("unknown skill"), []);
});

test("the new results retain their validation scope and caveats", () => {
  const football = projects.find(p => p.visual === "football");
  const cnc = projects.find(p => p.visual === "cnc");
  assert.match(football.details.metrics[0][0], /52\.04 GS-HOTA/);
  assert.match(football.details.metrics[0][1], /58 public validation clips/);
  assert.match(football.details.limits, /not the private challenge leaderboard or a live score/);
  assert.match(cnc.details.metrics[0][0], /0\.0296 mm MAE/);
  assert.match(cnc.details.metrics[1][1], /Growth, not cumulative wear/);
  assert.match(cnc.details.limits, /not a tool-failure, remaining-life/);
  assert.match(projects.find(p => p.visual === "stride").details.limits, /Simulation only/);
});

test("capabilities are split into focused groups with no duplicate skills", () => {
  assert.equal(skills.length, 6);
  const names = skills.flatMap(group => group.items);
  assert.equal(new Set(names).size, names.length);
  assert.ok(skills.every(group => group.items.length <= 7));
  assert.ok(names.every(name => getSkillProjects(name).length > 0), "every visible skill has a project");
  assert.deepEqual(getSkillProjects("Web Worker Concurrency").map(item => item.project.visual), ["chess"]);
  assert.match(getSkillProjects("Web Worker Concurrency")[0].note, /search itself is single-threaded/);
  assert.deepEqual(getSkillProjects("JavaScript").map(item => item.project.visual), ["chess"]);
  assert.ok(!names.includes("Multithreading"));
  assert.deepEqual(skills.find(group => group.group === "Computer Vision").items,
    ["Object Detection", "Multi-Object Tracking", "Re-identification", "Camera Calibration", "OpenCV", "YOLOX", "OSNet"]);
  for (const skill of ["YOLOX", "OSNet", "Object Detection", "Re-identification", "Camera Calibration", "Multi-Object Tracking"]) {
    assert.deepEqual(getSkillProjects(skill).map(item => item.project.visual), ["football"]);
  }
  for (const skill of ["scikit-learn", "NumPy", "pandas", "SciPy"]) {
    assert.deepEqual(getSkillProjects(skill).map(item => item.project.visual), ["cnc"]);
  }
  assert.deepEqual(getSkillProjects("PPO").map(item => item.project.visual), ["stride"]);
  assert.deepEqual(getSkillProjects("DQN").map(item => item.project.visual), ["chain"]);
  assert.deepEqual(getSkillProjects("MuJoCo").map(item => item.project.visual), ["stride"]);
});


test('corrected case studies preserve reported methods and avoid overstating unsupported skills',()=>{
 const names=skills.flatMap(g=>g.items);assert.ok(!names.includes('Self-Play'));assert.ok(!names.includes('Sensor Fusion'));
 assert.deepEqual(getSkillProjects('Curriculum Learning').map(x=>x.project.visual),['chain']);
 assert.deepEqual(getSkillProjects('LiDAR Odometry').map(x=>x.project.visual),['robot']);
 const chain=projects.find(p=>p.visual==='chain');assert.match(chain.details.evaluation,/200 games per opponent/);
 assert.match(chain.details.implementation,/fixed-opponent curriculum/);
 const robot=projects.find(p=>p.visual==='robot');assert.match(robot.details.challenges,/LiDAR-only/);assert.match(robot.details.flow.join(' '),/500 ms/);
});
