import "./style.css";

// Enhanced glass reflection with mouse tracking
class GlassReflection {
  constructor(element) {
    this.element = element;
    this.isTracking = false;
    this.currentX = 0.5;
    this.currentY = 0.5;
    this.targetX = 0.5;
    this.targetY = 0.5;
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

      // Only update if there's significant movement
      if (Math.abs(deltaX) > 0.001 || Math.abs(deltaY) > 0.001) {
        this.currentX += deltaX * easing;
        this.currentY += deltaY * easing;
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
  }

  handleMouseLeave(e) {
    // Smoothly return to center position
    this.isTracking = false;

    // Set center as target for smooth transition
    this.targetX = 0.5;
    this.targetY = 0.5;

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
    const maxTilt = 15; // Maximum tilt in degrees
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

    // Calculate opacity fade based on distance to bottom right corner
    const distanceToBottomRight = Math.sqrt((x - 1) ** 2 + (y - 1) ** 2);
    const maxDistance = Math.sqrt(2); // Maximum possible distance (from top-left to bottom-right)
    let opacityFactor = distanceToBottomRight / maxDistance; // 0 (at bottom-right) to 1 (at top-left)

    // Adjust opacity curve so center position (0.5, 0.5) has good visibility
    // Apply a power curve to make the fade more gradual until closer to bottom-right
    opacityFactor = Math.pow(opacityFactor, 0.6); // Makes center brighter, keeps bottom-right fade

    // Ensure minimum visibility even at center, with stronger fade only in bottom-right corner
    opacityFactor = Math.max(0.7, opacityFactor); // Minimum 70% opacity except near bottom-right
    if (x > 0.7 && y > 0.7) {
      // Sharp fade only in bottom-right corner
      const cornerDistance = Math.sqrt((x - 1) ** 2 + (y - 1) ** 2);
      opacityFactor = Math.max(0.1, cornerDistance / 0.42); // 0.42 is distance from (0.7,0.7) to (1,1)
    }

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

    // Update CSS custom properties for dynamic reflection
    this.element.style.setProperty("--reflection-gradient", reflectionGradient);
  }
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  const glassCard = document.getElementById("glassCard");
  if (glassCard) {
    new GlassReflection(glassCard);
  }
});
