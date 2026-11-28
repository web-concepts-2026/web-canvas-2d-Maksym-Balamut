function getCanvasCopy(canvas) {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    tempCanvas.getContext('2d').drawImage(canvas, 0, 0);
    return tempCanvas;
}

const eraseColor = "#efe5fd";

const canvas = document.querySelector('#canvas');
const ctx = canvas.getContext('2d');
const range = document.querySelector("#width");
const color = document.querySelector("#color");
const undo = document.querySelector("#undo");
const cleanButton = document.querySelector("#clean");
const drawButton = document.querySelector("#draw");
const eraseButton = document.querySelector("#erase");
const stampButton = document.querySelector("#stamp")
const history = [];
const stamp = new Image(24, 24);
stamp.src = "stamp.svg";
var isDrawing = false;
var isErasing = false;
var isStamping = false;
var width = range.value;
canvas.width = canvas.clientWidth;
canvas.height = canvas.clientHeight;
let lastOffsetX = 0; 
let lastOffsetY = 0;
let lastCanvas = undefined;
color.addEventListener('input', (event) => {
    ctx.fillStyle = event.target.value;
    ctx.strokeStyle = event.target.value;
});
range.addEventListener('input', (event) => {
    width = event.target.value;
});

canvas.addEventListener('mousedown', (event) => {
    isDrawing = true;
    lastOffsetX = event.offsetX;
    lastOffsetY = event.offsetY;
    if (lastCanvas) {
        history.push(lastCanvas);
    }
});

undo.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    lastCanvas = undefined;
    if (history.length > 0) {
        const canvas = history.pop();
        ctx.drawImage(canvas, 0, 0);
        lastCanvas = canvas;
    }
})

canvas.addEventListener('mouseup', () => {
    isDrawing = false;
    lastCanvas = getCanvasCopy(canvas);
});

canvas.addEventListener('mouseleave', () => {
    isDrawing = false;
    lastCanvas = getCanvasCopy(canvas);
});

window.addEventListener('resize', () => {
  const tempCanvas = getCanvasCopy(canvas);

  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
  
  ctx.drawImage(tempCanvas, 0, 0);
});

canvas.addEventListener('click', (event) => {
    if (!isStamping) return;
    ctx.drawImage(stamp, event.offsetX, event.offsetY, width, width);
    isStamping = false;
    canvas.style.cursor = "auto";
});

canvas.addEventListener('mousemove', (event) => {
    if (!isDrawing) return;
    if (isStamping) return;
    var tempStyle;
    if (isErasing) {
        tempStyle = ctx.fillStyle;
        ctx.fillStyle = eraseColor;
        ctx.strokeStyle = eraseColor;
    }
    ctx.beginPath();
    ctx.lineCap = 'round';
    ctx.lineWidth = width;
    ctx.moveTo(lastOffsetX, lastOffsetY);
    ctx.lineTo(event.offsetX, event.offsetY);
    // ctx.ellipse(event.offsetX, event.offsetY, Number(width) / 2, Number(width) / 2, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    lastOffsetX = event.offsetX;
    lastOffsetY = event.offsetY;
    if (isErasing) {
        ctx.fillStyle = tempStyle;
        ctx.strokeStyle = tempStyle;
    }
})

stampButton.addEventListener('click', () => {
    canvas.style.cursor = `url('stamp.svg') 0 ${width}, auto`;
    isStamping = true;
})

cleanButton.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    history.splice(0, history.length);
    lastCanvas = undefined;
})

drawButton.addEventListener('click', () => {
    isErasing = false;
    if (!drawButton.classList.contains('active')) {
        drawButton.classList.add('active');
    }
    if (eraseButton.classList.contains('active')) {
        eraseButton.classList.remove('active');
    }
});

eraseButton.addEventListener('click', () => {
    isErasing = true;
    if (!eraseButton.classList.contains('active')) {
        eraseButton.classList.add('active');
    }
    if (drawButton.classList.contains('active')) {
        drawButton.classList.remove('active');
    }
});
