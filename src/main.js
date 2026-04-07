import "./style.css";
import { DragHandler } from "./drag.js";
import { GlassReflection } from "./glass-reflection.js";

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  const glassCard = document.getElementById("glassCard");
  if (glassCard) {
    new GlassReflection(glassCard);
    new DragHandler(glassCard);
  }
});
