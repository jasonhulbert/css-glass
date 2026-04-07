// Drag and drop functionality for elements
export class DragHandler {
  constructor(element) {
    this.element = element;
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.elementX = 0;
    this.elementY = 0;
    this.init();
  }

  init() {
    this.addEventListeners();
  }

  addEventListeners() {
    // Mouse drag for desktop
    this.element.addEventListener("mousedown", this.handleDragStart.bind(this));
    document.addEventListener("mousemove", this.handleDragMove.bind(this));
    document.addEventListener("mouseup", this.handleDragEnd.bind(this));

    // Touch drag for mobile
    this.element.addEventListener(
      "touchstart",
      this.handleTouchDragStart.bind(this)
    );
    document.addEventListener("touchmove", this.handleTouchDragMove.bind(this));
    document.addEventListener("touchend", this.handleTouchDragEnd.bind(this));
  }

  handleDragStart(e) {
    this.isDragging = true;
    this.element.classList.add("dragging");

    const rect = this.element.getBoundingClientRect();
    this.dragStartX = e.clientX - rect.left;
    this.dragStartY = e.clientY - rect.top;
  }

  handleDragMove(e) {
    if (!this.isDragging) return;

    e.preventDefault();

    // Update element position
    this.elementX = e.clientX - this.dragStartX;
    this.elementY = e.clientY - this.dragStartY;

    this.updatePosition();
  }

  handleDragEnd(e) {
    if (!this.isDragging) return;

    this.isDragging = false;
    this.element.classList.remove("dragging");
  }

  handleTouchDragStart(e) {
    const touch = e.touches[0];
    this.isDragging = true;
    this.element.classList.add("dragging");

    const rect = this.element.getBoundingClientRect();
    this.dragStartX = touch.clientX - rect.left;
    this.dragStartY = touch.clientY - rect.top;
  }

  handleTouchDragMove(e) {
    if (!this.isDragging) return;

    e.preventDefault();

    const touch = e.touches[0];

    // Update element position
    this.elementX = touch.clientX - this.dragStartX;
    this.elementY = touch.clientY - this.dragStartY;

    this.updatePosition();
  }

  handleTouchDragEnd(e) {
    if (!this.isDragging) return;

    this.isDragging = false;
    this.element.classList.remove("dragging");
  }

  updatePosition() {
    this.element.style.position = "absolute";
    this.element.style.left = `${this.elementX}px`;
    this.element.style.top = `${this.elementY}px`;
  }
}
