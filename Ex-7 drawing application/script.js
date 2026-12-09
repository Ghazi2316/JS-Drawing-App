// Get the canvas and its 2D drawing context
var canvas = document.getElementById("canvas");
var ctx = canvas.getContext("2d");

var shapeSel = document.getElementById("shape");
var colorSel = document.getElementById("color");
var statusEl = document.getElementById("status");

var shapes = [];   // all finished shapes
var start = null;  // starting point set on mousedown

// Convert mouse position to canvas coordinates
function pos(e) {
  var r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * canvas.width / r.width,
    y: (e.clientY - r.top) * canvas.height / r.height
  };
}

// Draw one shape based on its type
function drawShape(s) {
  ctx.strokeStyle = s.color;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();

  if (s.type === "line") {
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
  } else if (s.type === "rectangle") {
    ctx.strokeRect(s.x1, s.y1, s.x2 - s.x1, s.y2 - s.y1);
  } else {
    var radius = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
    ctx.arc(s.x1, s.y1, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// Repaint the canvas, optionally with a dashed preview shape
function redraw(preview) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  shapes.forEach(drawShape);

  if (preview) {
    ctx.save();
    ctx.setLineDash([6, 6]);
    drawShape(preview);
    ctx.restore();
  }
}

// Build a shape object from the start point and the current point
function makeShape(p) {
  return {
    type: shapeSel.value,
    color: colorSel.value,
    x1: start.x,
    y1: start.y,
    x2: p.x,
    y2: p.y
  };
}

// Capture the starting coordinates when the mouse button is pressed
canvas.addEventListener("mousedown", function (e) {
  start = pos(e);
});

// Show a dashed preview while dragging
canvas.addEventListener("mousemove", function (e) {
  if (start) redraw(makeShape(pos(e)));
});

// Capture the ending coordinates when the mouse button is released
window.addEventListener("mouseup", function (e) {
  if (!start) return;

  var s = makeShape(pos(e));
  start = null;

  // Ignore a click with no drag
  if (s.x1 === s.x2 && s.y1 === s.y2) {
    redraw();
    return;
  }

  shapes.push(s);
  redraw();
  statusEl.textContent =
    "Drew a " + s.type + ". " + shapes.length + " shape" +
    (shapes.length === 1 ? "" : "s") + " on canvas.";
});

// Touch support: map touch events to the mouse handlers above
function touchHandler(type) {
  return function (e) {
    var t = e.changedTouches[0];
    e.preventDefault();
    canvas.dispatchEvent(new MouseEvent(type === "mouseup" ? "mousemove" : type, {
      clientX: t.clientX,
      clientY: t.clientY,
      bubbles: true
    }));
    if (type === "mouseup") {
      window.dispatchEvent(new MouseEvent("mouseup", {
        clientX: t.clientX,
        clientY: t.clientY
      }));
    }
  };
}
canvas.addEventListener("touchstart", touchHandler("mousedown"), { passive: false });
canvas.addEventListener("touchmove", touchHandler("mousemove"), { passive: false });
canvas.addEventListener("touchend", touchHandler("mouseup"), { passive: false });

// Undo the last shape
document.getElementById("undo").addEventListener("click", function () {
  shapes.pop();
  redraw();
  statusEl.textContent = shapes.length
    ? "Removed the last shape. " + shapes.length + " left."
    : "Removed the last shape. Canvas is empty.";
});

// Clear everything
document.getElementById("clear").addEventListener("click", function () {
  shapes = [];
  redraw();
  statusEl.textContent = "Canvas cleared.";
});

// Initial paint
redraw();
