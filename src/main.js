import "./style.css";

// Configuration object for glass effect parameters
const GLASS_CONFIG = {
  // Animation settings
  animation: {
    easing: 0.1, // Interpolation speed (0-1, higher = faster)
    resetDelay: 300, // Delay before resetting transform (ms)
  },

  // 3D tilt/rotation settings
  tilt: {
    maxTilt: 16, // Maximum tilt angle in degrees
    zDepthMultiplier: 30, // Z-axis translation multiplier (px)
  },

  // Distortion effect settings
  distortion: {
    baseScale: 40, // Default distortion scale
    minScale: 40, // Minimum distortion (at center)
    maxScale: 60, // Maximum distortion (at edges)
    directionalMultiplier: 1.1, // How much tilt affects directional distortion
  },

  // Reflection gradient settings
  reflection: {
    baseWidth: 100, // Base ellipse width percentage
    baseHeight: 80, // Base ellipse height percentage
    sizeMultiplier: 2, // How much distance affects size
    heightScale: 0.7, // Height scaling relative to width

    // Opacity settings
    opacity: {
      baseOpacity1: 0.6, // Inner gradient opacity
      baseOpacity2: 0.3, // Middle gradient opacity
      baseOpacity3: 0.1, // Outer gradient opacity
      minFade: 0.2, // Minimum opacity multiplier
      maxFade: 1.0, // Maximum opacity multiplier
      fadeCurve: 0.5, // Fade curve exponent (lower = gentler)
    },

    // Gradient stop positions
    stops: {
      stop1: 0, // Inner stop percentage
      stop2: 30, // Middle stop percentage
      stop3: 60, // Outer stop percentage
      stop4: 100, // Transparent stop percentage
    },
  },

  // Border gradient settings
  border: {
    defaultAngle: 90, // Default angle when centered (degrees)
    angleOffset: 270, // Offset for conic gradient rotation

    // Opacity values at different angles
    opacity: {
      peak: 0.8, // Peak brightness
      high: 0.6, // High brightness
      medium: 0.2, // Medium brightness
      low: 0.1, // Low brightness
    },
  },

  // Default position (center)
  defaults: {
    x: 0.5,
    y: 0.5,
  },
};

// Enhanced glass reflection with mouse tracking
class GlassReflection {
  constructor(element, config = GLASS_CONFIG) {
    this.config = config;
    this.element = element;
    this.borderGradientElement = element.querySelector("#borderGradient");
    this.reflectionGradientElement = element.querySelector(
      "#reflectionGradient"
    );
    this.displacementMap = document.querySelector(
      "#glass-distortion feDisplacementMap"
    );
    this.colorMatrix = document.querySelector(
      "#glass-distortion feColorMatrix"
    );
    this.isTracking = false;
    this.currentX = config.defaults.x;
    this.currentY = config.defaults.y;
    this.targetX = config.defaults.x;
    this.targetY = config.defaults.y;
    this.currentAngle = config.border.defaultAngle;
    this.targetAngle = config.border.defaultAngle;
    this.currentScale = config.distortion.baseScale;
    this.targetScale = config.distortion.baseScale;
    this.currentRotateX = 0;
    this.currentRotateY = 0;
    this.animationId = null;
    this.init();
  }

  init() {
    this.addEventListeners();

    // Initialize with default reflection state (center position)
    requestAnimationFrame(() => {
      this.updateReflection(this.config.defaults.x, this.config.defaults.y);
      this.startAnimation();
    });
  }

  startAnimation() {
    const animate = () => {
      // Smooth interpolation toward target position
      const easing = this.config.animation.easing;
      const deltaX = this.targetX - this.currentX;
      const deltaY = this.targetY - this.currentY;

      // Smooth interpolation for angle
      let deltaAngle = this.targetAngle - this.currentAngle;

      // Handle angle wrapping (shortest path around circle)
      if (deltaAngle > 180) deltaAngle -= 360;
      if (deltaAngle < -180) deltaAngle += 360;

      // Smooth interpolation for distortion scale
      const deltaScale = this.targetScale - this.currentScale;

      // Only update if there's significant movement
      if (
        Math.abs(deltaX) > 0.001 ||
        Math.abs(deltaY) > 0.001 ||
        Math.abs(deltaAngle) > 0.1 ||
        Math.abs(deltaScale) > 0.1
      ) {
        this.currentX += deltaX * easing;
        this.currentY += deltaY * easing;
        this.currentAngle += deltaAngle * easing;
        this.currentScale += deltaScale * easing;
        this.updateReflection(this.currentX, this.currentY);
        this.updateDistortion();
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

    // Calculate distance from center for distortion effect
    const distanceFromCenter = Math.sqrt((x - 0.5) ** 2 + (y - 0.5) ** 2);
    // Scale distortion: more intense when mouse is near edges
    const { minScale, maxScale } = this.config.distortion;
    this.targetScale = minScale + distanceFromCenter * (maxScale - minScale);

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
    this.targetScale = this.config.distortion.baseScale;

    // Set center as target for smooth transition
    this.targetX = this.config.defaults.x;
    this.targetY = this.config.defaults.y;
    this.targetAngle = this.config.border.defaultAngle;

    // Reset transform after a delay
    setTimeout(() => {
      if (!this.isTracking) {
        // Only reset if still not tracking
        this.element.style.transform = "";
      }
    }, this.config.animation.resetDelay);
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
    this.targetScale = this.config.distortion.baseScale;
    this.isTracking = false;

    // Set center as target for smooth transition
    this.targetX = this.config.defaults.x;
    this.targetY = this.config.defaults.y;
    this.targetAngle = this.config.border.defaultAngle;

    // Reset transform after delay
    setTimeout(() => {
      if (!this.isTracking) {
        this.element.style.transform = "";
      }
    }, this.config.animation.resetDelay);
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
    const { maxTilt, zDepthMultiplier } = this.config.tilt;
    const rotateX = (y - 0.5) * -maxTilt; // Invert Y for natural feel
    const rotateY = (x - 0.5) * maxTilt;

    // Store rotation values for distortion calculation
    this.currentRotateX = rotateX;
    this.currentRotateY = rotateY;

    // Calculate subtle Z translation for depth effect
    const translateZ = Math.abs(x - 0.5) + Math.abs(y - 0.5); // 0 to 1
    const zOffset = translateZ * zDepthMultiplier;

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

    const { baseWidth, baseHeight, sizeMultiplier, heightScale } =
      this.config.reflection;
    const sizeFactor = 1 + distanceFromCenter * sizeMultiplier;

    const ellipseWidth = Math.round(baseWidth * sizeFactor);
    const ellipseHeight = Math.round(baseHeight * (sizeFactor * heightScale));

    // Rotation angle based on mouse position for more realistic reflection
    const angle = Math.atan2(y - 0.5, x - 0.5) * (180 / Math.PI);

    // Calculate opacity fade based on vertical position (weaker toward bottom)
    // y ranges from 0 (top) to 1 (bottom)
    const { opacity: opacityConfig } = this.config.reflection;
    let opacityFactor = 1 - y; // 1 at top, 0 at bottom

    // Apply a smooth curve to make the fade more gradual
    opacityFactor = Math.pow(opacityFactor, opacityConfig.fadeCurve);

    // Scale to desired opacity range
    opacityFactor =
      opacityConfig.minFade +
      opacityFactor * (opacityConfig.maxFade - opacityConfig.minFade);

    // Apply opacity fade to gradient colors
    const baseOpacity1 = opacityConfig.baseOpacity1 * opacityFactor;
    const baseOpacity2 = opacityConfig.baseOpacity2 * opacityFactor;
    const baseOpacity3 = opacityConfig.baseOpacity3 * opacityFactor;

    // Create elliptical radial gradient that follows mouse
    const { stops } = this.config.reflection;
    const reflectionGradient = `
      radial-gradient(
        ellipse ${ellipseWidth}% ${ellipseHeight}% at ${gradientX}% ${gradientY}%,
        rgba(255, 255, 255, ${baseOpacity1}) ${stops.stop1}%,
        rgba(255, 255, 255, ${baseOpacity2}) ${stops.stop2}%,
        rgba(255, 255, 255, ${baseOpacity3}) ${stops.stop3}%,
        transparent ${stops.stop4}%
      )
    `;

    // Use the smoothly interpolated angle for border gradient (opposite side from cursor)
    const borderAngle = this.currentAngle + this.config.border.angleOffset;
    const { opacity: borderOpacity } = this.config.border;
    const borderGradient = `
      conic-gradient(
        from ${borderAngle}deg at 50% 50%,
        rgba(255, 255, 255, ${borderOpacity.peak}) 0deg,
        rgba(255, 255, 255, ${borderOpacity.high}) 45deg,
        rgba(255, 255, 255, ${borderOpacity.medium}) 90deg,
        rgba(255, 255, 255, ${borderOpacity.low}) 180deg,
        rgba(255, 255, 255, ${borderOpacity.medium}) 270deg,
        rgba(255, 255, 255, ${borderOpacity.high}) 315deg,
        rgba(255, 255, 255, ${borderOpacity.peak}) 360deg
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

  updateDistortion() {
    // Update the SVG filter's displacement map scale
    if (this.displacementMap) {
      this.displacementMap.setAttribute("scale", this.currentScale.toFixed(1));
    }

    // Update color matrix for directional distortion based on rotation
    if (this.colorMatrix) {
      // Convert rotation angles to distortion scale multipliers
      const { maxTilt } = this.config.tilt;
      const { directionalMultiplier } = this.config.distortion;

      // X-axis distortion (horizontal): based on Y rotation (left/right tilt)
      const scaleX =
        1 + (Math.abs(this.currentRotateY) / maxTilt) * directionalMultiplier;

      // Y-axis distortion (vertical): based on X rotation (up/down tilt)
      const scaleY =
        1 + (Math.abs(this.currentRotateX) / maxTilt) * directionalMultiplier;

      // Update the color matrix to scale R and G channels independently
      // This creates directional distortion matching the tilt
      const matrixValues = `${scaleX} 0 0 0 0
                            0 ${scaleY} 0 0 0
                            0 0 1 0 0
                            0 0 0 1 0`;

      this.colorMatrix.setAttribute("values", matrixValues);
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
