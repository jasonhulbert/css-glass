import "./style.css";

// Enhanced glass reflection with mouse tracking
class GlassReflection {
  constructor(element) {
    this.element = element;
    this.borderGradientElement = element.querySelector("#borderGradient");
    this.reflectionGradientElement = element.querySelector(
      "#reflectionGradient"
    );
    this.isTracking = false;
    this.currentX = 0.5;
    this.currentY = 0.5;
    this.targetX = 0.5;
    this.targetY = 0.5;
    this.currentAngle = 90; // Default angle pointing down (border at top)
    this.targetAngle = 90;
    this.animationId = null;
    this.init();
  }

  init() {
    this.addEventListeners();

    // Initialize with default reflection state (center position)
    requestAnimationFrame(() => {
      this.updateReflection(0.5, 0.5);
      this.startAnimation();
    });
  }

  startAnimation() {
    const animate = () => {
      // Smooth interpolation toward target position
      const easing = 0.1; // Adjust for faster/slower animation
      const deltaX = this.targetX - this.currentX;
      const deltaY = this.targetY - this.currentY;

      // Smooth interpolation for angle
      let deltaAngle = this.targetAngle - this.currentAngle;

      // Handle angle wrapping (shortest path around circle)
      if (deltaAngle > 180) deltaAngle -= 360;
      if (deltaAngle < -180) deltaAngle += 360;

      // Only update if there's significant movement
      if (
        Math.abs(deltaX) > 0.001 ||
        Math.abs(deltaY) > 0.001 ||
        Math.abs(deltaAngle) > 0.1
      ) {
        this.currentX += deltaX * easing;
        this.currentY += deltaY * easing;
        this.currentAngle += deltaAngle * easing;
        this.updateReflection(this.currentX, this.currentY);
      }

      this.animationId = requestAnimationFrame(animate);
    };
    animate();
  }
  addEventListeners() {
    // Mouse tracking for desktop
    this.element.addEventListener(
      "mouseenter",
      this.handleMouseEnter.bind(this)
    );
    this.element.addEventListener("mousemove", this.handleMouseMove.bind(this));
    this.element.addEventListener(
      "mouseleave",
      this.handleMouseLeave.bind(this)
    );

    // Touch tracking for mobile
    this.element.addEventListener(
      "touchstart",
      this.handleTouchStart.bind(this)
    );
    this.element.addEventListener("touchmove", this.handleTouchMove.bind(this));
    this.element.addEventListener("touchend", this.handleTouchEnd.bind(this));

    // Orientation change for mobile tilt effects
    if (window.DeviceOrientationEvent) {
      window.addEventListener(
        "deviceorientation",
        this.handleOrientation.bind(this)
      );
    }
  }

  handleMouseEnter(e) {
    // Enable smooth tracking
    this.isTracking = true;
  }

  handleMouseMove(e) {
    if (!this.isTracking) return;

    const rect = this.element.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    // Set target position for smooth animation
    this.targetX = x;
    this.targetY = y;

    // Calculate target angle for border gradient - opposite direction from reflection
    // This creates a realistic lighting effect where border is lit from opposite side
    this.targetAngle = Math.atan2(y - 0.5, x - 0.5) * (180 / Math.PI);
  }

  handleMouseLeave(e) {
    // Smoothly return to center position
    this.isTracking = false;

    // Set center as target for smooth transition
    this.targetX = 0.5;
    this.targetY = 0.5;
    this.targetAngle = 90; // Default angle pointing down (border at top)

    // Reset transform after a delay
    setTimeout(() => {
      if (!this.isTracking) {
        // Only reset if still not tracking
        this.element.style.transform = "";
      }
    }, 300);
  }
  handleTouchStart(e) {
    this.isTracking = true;
  }

  handleTouchMove(e) {
    if (!this.isTracking) return;

    const touch = e.touches[0];
    const rect = this.element.getBoundingClientRect();
    const x = (touch.clientX - rect.left) / rect.width;
    const y = (touch.clientY - rect.top) / rect.height;

    // Set target position for smooth animation
    this.targetX = x;
    this.targetY = y;
  }

  handleTouchEnd(e) {
    this.isTracking = false;

    // Set center as target for smooth transition
    this.targetX = 0.5;
    this.targetY = 0.5;
    this.targetAngle = 90; // Default angle pointing down (border at top)

    // Reset transform after delay
    setTimeout(() => {
      if (!this.isTracking) {
        this.element.style.transform = "";
      }
    }, 300);
  }

  handleOrientation(e) {
    // Use device orientation for subtle tilt effects
    const gamma = e.gamma || 0; // Left-right tilt (-90 to 90)
    const beta = e.beta || 0; // Front-back tilt (-180 to 180)

    // Normalize to 0-1 range
    const x = Math.max(0, Math.min(1, (gamma + 45) / 90));
    const y = Math.max(0, Math.min(1, (beta + 45) / 90));

    if (!this.isTracking) {
      this.updateReflection(x, y);
    }
  }

  updateReflection(x, y) {
    const style = this.element.style;

    // Calculate 3D tilt based on cursor position
    const maxTilt = 10; // Maximum tilt in degrees
    const rotateX = (y - 0.5) * -maxTilt; // Invert Y for natural feel
    const rotateY = (x - 0.5) * maxTilt;

    // Calculate subtle Z translation for depth effect
    const translateZ = Math.abs(x - 0.5) + Math.abs(y - 0.5); // 0 to 1
    const zOffset = translateZ * 20; // 0 to 20px

    // Apply 3D transforms
    this.element.style.transform = `
      rotateX(${rotateX}deg) 
      rotateY(${rotateY}deg) 
      translateZ(${zOffset}px)
    `;

    // Calculate position for elliptical gradient (convert to percentage)
    const gradientX = Math.round(x * 100); // 0-100%
    const gradientY = Math.round(y * 100); // 0-100%

    // Calculate distance from center for dynamic ellipse sizing
    const distanceFromCenter = Math.sqrt((x - 0.5) ** 2 + (y - 0.5) ** 2);

    // Dynamic ellipse dimensions based on position
    // Wider ellipse when near edges, more circular when centered
    const baseWidth = 100; // Base ellipse width (increased from 25)
    const baseHeight = 80; // Base ellipse height (increased from 15)
    const sizeFactor = 1 + distanceFromCenter * 2; // Scale factor based on distance

    const ellipseWidth = Math.round(baseWidth * sizeFactor);
    const ellipseHeight = Math.round(baseHeight * (sizeFactor * 0.7)); // Height scales less

    // Rotation angle based on mouse position for more realistic reflection
    const angle = Math.atan2(y - 0.5, x - 0.5) * (180 / Math.PI);

    // Calculate opacity fade based on vertical position (weaker toward bottom)
    // y ranges from 0 (top) to 1 (bottom)
    let opacityFactor = 1 - y; // 1 at top, 0 at bottom

    // Apply a smooth curve to make the fade more gradual
    opacityFactor = Math.pow(opacityFactor, 0.5); // Gentler curve for smoother transition

    // Scale to desired opacity range (0.2 to 1.0 for smooth fade)
    opacityFactor = 0.2 + opacityFactor * 0.8;

    // Apply opacity fade to gradient colors
    const baseOpacity1 = 0.8 * opacityFactor;
    const baseOpacity2 = 0.4 * opacityFactor;
    const baseOpacity3 = 0.1 * opacityFactor;

    // Create elliptical radial gradient that follows mouse
    const reflectionGradient = `
      radial-gradient(
        ellipse ${ellipseWidth}% ${ellipseHeight}% at ${gradientX}% ${gradientY}%,
        rgba(255, 255, 255, ${baseOpacity1}) 0%,
        rgba(255, 255, 255, ${baseOpacity2}) 30%,
        rgba(255, 255, 255, ${baseOpacity3}) 60%,
        transparent 100%
      )
    `;

    // Use the smoothly interpolated angle for border gradient (opposite side from cursor)
    // Add 90 to account for conic gradient starting at 3 o'clock, then add 180 for opposite side
    const borderAngle = this.currentAngle + 270;
    const borderGradient = `
      conic-gradient(
        from ${borderAngle}deg at 50% 50%,
        rgba(255, 255, 255, 0.8) 0deg,
        rgba(255, 255, 255, 0.6) 45deg,
        rgba(255, 255, 255, 0.2) 90deg,
        rgba(255, 255, 255, 0.1) 180deg,
        rgba(255, 255, 255, 0.2) 270deg,
        rgba(255, 255, 255, 0.6) 315deg,
        rgba(255, 255, 255, 0.8) 360deg
      )
    `;

    // Set gradients directly on the div elements
    if (this.reflectionGradientElement) {
      this.reflectionGradientElement.style.background = reflectionGradient;
    }
    if (this.borderGradientElement) {
      this.borderGradientElement.style.background = borderGradient;
    }
  }
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  const glassCard = document.getElementById("glassCard");
  if (glassCard) {
    new GlassReflection(glassCard);
  }
});
