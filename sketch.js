// Self-portrait animation (p5.js)
// Paste into sketch.js or the p5 web editor

let shapes = []; // will hold all moving shapes
let canvasW = 800;
let canvasH = 520;

// playback and speed controls
let isPaused = false;
let globalSpeed = 1.0; // multiplier applied to shape velocities

// Title animation control
let titleScale = 1;
let titleState = "expand"; // "expand" or "shrink"
let cycleRepeat = 5;       // repeat expand 5 times then shrink 5 times
let cycleCounter = 0;      // counts how many times completed in current state
let animSteps = 40;        // frames per single expand/shrink step
let stepFrame = 0;         // frame within current step
let startScale = 1;
let endScale = 5;

function setup() {
  createCanvas(canvasW, canvasH);
  textAlign(CENTER, CENTER);
  rectMode(CENTER);
  noStroke();

  // Create shapes: at least two moving in x, two in y, and one diagonal
  // We'll create 6 shapes total with varied sizes & colors

  // Two shapes moving along X (vy = 0)
  shapes.push(makeShape(100, 120, 40, 40, random(1.2, 3.0), 0, "x", "ellipse", [200, 80, 120]));
  shapes.push(makeShape(700, 200, 60, 60, random(0.8, 2.5), 0, "x", "rect", [20, 150, 200]));

  // Two shapes moving along Y (vx = 0)
  shapes.push(makeShape(220, 60, 50, 50, 0, random(1.0, 3.0), "y", "ellipse", [240, 200, 60]));
  shapes.push(makeShape(420, 420, 70, 70, 0, random(0.6, 2.2), "y", "rect", [180, 60, 160]));

  // One diagonal (both vx & vy non-zero)
  shapes.push(makeShape(360, 260, 50, 50, random(1.0, 2.6), random(0.8, 2.0), "xy", "triangle", [140, 220, 90]));

  // One extra moving shape (mix) to ensure variety
  shapes.push(makeShape(520, 140, 34, 34, random(0.5, 2.8), 0, "x", "ellipse", [200, 150, 200]));
}

function draw() {
  background(20, 28, 38);

  // Update & draw shapes (respect pause)
  for (let s of shapes) {
    if (!isPaused) s.update();
    s.draw();
  }

  // Draw decorative "self-portrait frame"
  push();
  fill(255, 255, 255, 12);
  rect(width/2, height/2, width - 40, height - 40, 14);
  pop();

  // Title animation - grow then shrink cycles
  updateTitleScale();
  push();
  translate(width/2, 40);
  scale(titleScale);
  fill(245, 245, 245);
  textSize(28); // base size; scale will multiply it
  textStyle(BOLD);
  text("My Moving Self-Portrait", 0, 0);
  pop();

  // small instructions
  push();
  fill(180);
  textSize(12);
  textAlign(RIGHT, BOTTOM);
  text("Shapes move at random speeds. Title pulses 5× expand, 5× shrink, forever.", width - 12, height - 12);
  pop();
}

// Utility to create a shape object
function makeShape(x, y, w, h, vx, vy, type, kind, col) {
  return {
    x: x,
    y: y,
    w: w,
    h: h,
    vx: vx,
    vy: vy,
    kind: kind,    // "ellipse", "rect", "triangle"
    moveType: type, // "x", "y", "xy"
    col: col,
    update: function() {
  // move (apply global speed)
  this.x += this.vx * globalSpeed;
  this.y += this.vy * globalSpeed;

      // bounce behavior for back-and-forth along axes
      // X bounds
      if (this.moveType === "x" || this.moveType === "xy") {
        // bounce when hitting canvas edges
        if (this.x - this.w/2 <= 10) {
          this.x = 10 + this.w/2;
          this.vx *= -1;
        } else if (this.x + this.w/2 >= width - 10) {
          this.x = width - 10 - this.w/2;
          this.vx *= -1;
        }
      }

      // Y bounds
      if (this.moveType === "y" || this.moveType === "xy") {
        if (this.y - this.h/2 <= 70) { // top safe area (leave room for title)
          this.y = 70 + this.h/2;
          this.vy *= -1;
        } else if (this.y + this.h/2 >= height - 10) {
          this.y = height - 10 - this.h/2;
          this.vy *= -1;
        }
      }
    },
    draw: function() {
      push();
      fill(this.col[0], this.col[1], this.col[2], 220);
      // subtle shadow
      drawingContext.shadowBlur = 10;
      drawingContext.shadowColor = 'rgba(0,0,0,0.25)';
      if (this.kind === "ellipse") {
        ellipse(this.x, this.y, this.w, this.h);
      } else if (this.kind === "rect") {
        rect(this.x, this.y, this.w, this.h, 8);
      } else if (this.kind === "triangle") {
        // draw an isosceles triangle centered at x,y
        let halfW = this.w/2;
        let halfH = this.h/2;
        triangle(this.x - halfW, this.y + halfH, this.x + halfW, this.y + halfH, this.x, this.y - halfH);
      }
      pop();
    }
  };
}

// Title scaling: expand to endScale, repeat that expand cycle `cycleRepeat` times,
// then switch to shrink cycles (endScale -> startScale) repeated `cycleRepeat` times, and loop.
function updateTitleScale() {
  // progress in current step; maps from 0..1 across animSteps frames
  let t = stepFrame / animSteps;
  t = constrain(t, 0, 1);
  if (titleState === "expand") {
    titleScale = lerp(startScale, endScale, easeInOutQuad(t));
  } else {
    titleScale = lerp(endScale, startScale, easeInOutQuad(t));
  }

  stepFrame++;
  if (stepFrame > animSteps) {
    // finished one single expand/shrink step
    stepFrame = 0;
    cycleCounter++;
    if (cycleCounter >= cycleRepeat) {
      // switch state after cycleRepeat steps
      cycleCounter = 0;
      titleState = (titleState === "expand") ? "shrink" : "expand";
    }
  }
}

// Smooth easing
function easeInOutQuad(t) {
  return t < 0.5 ? 2*t*t : -1 + (4 - 2*t)*t;
}

// controls used by index.html buttons/inputs
function togglePause() {
  isPaused = !isPaused;
  const btn = document.getElementById('toggleBtn');
  if (btn) btn.innerText = isPaused ? 'Play' : 'Pause';
}

function setSpeed(v) {
  globalSpeed = Number(v);
  const lbl = document.getElementById('speedVal');
  if (lbl) lbl.innerText = globalSpeed.toFixed(1) + '×';
}

// keep canvas responsive while preserving aspect ratio
function windowResized() {
  // leave a small margin
  const maxW = windowWidth - 80;
  const scale = Math.max(0.5, Math.min(1.2, maxW / canvasW));
  const newW = Math.round(canvasW * scale);
  const newH = Math.round(canvasH * scale);
  resizeCanvas(newW, newH);
}
