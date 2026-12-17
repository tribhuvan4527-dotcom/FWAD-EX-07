(function () {
  "use strict";

  var canvas = document.getElementById("board");
  var ctx = canvas.getContext("2d");
  var colorInput = document.getElementById("color");
  var widthInput = document.getElementById("width");
  var widthValue = document.getElementById("widthValue");
  var toolButtons = document.querySelectorAll(".tool");

  var currentTool = "pen";
  var drawing = false;
  var startX = 0;
  var startY = 0;
  var snapshot = null;

  function fillBackground() {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Convert mouse/touch position to canvas coordinates (works when canvas is scaled by CSS)
  function getPosition(e) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function applyStyle() {
    ctx.lineWidth = parseInt(widthInput.value, 10);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = currentTool === "eraser" ? "#ffffff" : colorInput.value;
  }

  function drawShape(x, y) {
    ctx.putImageData(snapshot, 0, 0);
    applyStyle();
    ctx.beginPath();

    if (currentTool === "line") {
      ctx.moveTo(startX, startY);
      ctx.lineTo(x, y);
    } else if (currentTool === "rectangle") {
      ctx.rect(startX, startY, x - startX, y - startY);
    } else if (currentTool === "circle") {
      var radius = Math.sqrt(Math.pow(x - startX, 2) + Math.pow(y - startY, 2));
      ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
    }
    ctx.stroke();
  }

  function startDrawing(e) {
    drawing = true;
    var pos = getPosition(e);
    startX = pos.x;
    startY = pos.y;
    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);

    if (currentTool === "pen" || currentTool === "eraser") {
      applyStyle();
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(startX + 0.01, startY + 0.01); // allows a single click to leave a dot
      ctx.stroke();
    }
  }

  function moveDrawing(e) {
    if (!drawing) return;
    var pos = getPosition(e);

    if (currentTool === "pen" || currentTool === "eraser") {
      applyStyle();
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else {
      drawShape(pos.x, pos.y);
    }
  }

  function stopDrawing() {
    drawing = false;
    ctx.beginPath();
  }

  function clearCanvas() {
    fillBackground();
  }

  // Draws a circular face using the arc() method
  function drawSmileyFace() {
    var cx = canvas.width / 2;
    var cy = canvas.height / 2;
    var r = 150;

    ctx.lineWidth = 6;
    ctx.lineCap = "round";

    // Face
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.fillStyle = "#facc15";
    ctx.fill();
    ctx.strokeStyle = "#a16207";
    ctx.stroke();

    // Eyes
    ctx.fillStyle = "#1f2937";
    ctx.beginPath();
    ctx.arc(cx - 55, cy - 40, 16, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 55, cy - 40, 16, 0, 2 * Math.PI);
    ctx.fill();

    // Smile
    ctx.strokeStyle = "#7c2d12";
    ctx.beginPath();
    ctx.arc(cx, cy + 10, 80, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Tool selection
  for (var i = 0; i < toolButtons.length; i++) {
    toolButtons[i].addEventListener("click", function () {
      for (var j = 0; j < toolButtons.length; j++) {
        toolButtons[j].classList.remove("active");
      }
      this.classList.add("active");
      currentTool = this.getAttribute("data-tool");
    });
  }

  widthInput.addEventListener("input", function () {
    widthValue.textContent = widthInput.value;
  });

  document.getElementById("clear").addEventListener("click", clearCanvas);
  document.getElementById("face").addEventListener("click", drawSmileyFace);

  canvas.addEventListener("pointerdown", function (e) {
    canvas.setPointerCapture(e.pointerId);
    startDrawing(e);
  });
  canvas.addEventListener("pointermove", moveDrawing);
  canvas.addEventListener("pointerup", stopDrawing);
  canvas.addEventListener("pointercancel", stopDrawing);

  fillBackground();
})();
