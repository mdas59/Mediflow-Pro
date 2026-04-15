import React, { useState, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * COMPONENT: Hero
 * Purpose: The landing view of the website. 
 * Features: Randomized background particles and high-performance text animations.
 */

const Hero = ({ setPage }) => {
  const scope = useRef(null); // Create a reference to the hero section
  const title = "Welcome to Mediflow";

  // ICON CLOUD LOGIC:
  // We generate a static array of "particles" on the first render.
  // Each particle gets a random position, size, and animation delay 
  // to create a non-repeating, organic background effect.

  const icons = [
    "bi-capsule",
    "bi-capsule-pill",
    "bi-droplet",
    "bi-thermometer",
    "bi-heart-pulse",
    "bi-syringe",
    "bi-bandaid",
    "bi-lungs",
    "bi-microscope",
  ];

  // Density: 50 Icons
  const [particles] = useState(() =>
    Array.from({ length: 70 }).map((_, i) => ({
      id: i,
      icon: icons[Math.floor(Math.random() * icons.length)],
      top: Math.random() * 95 + "%",
      left: Math.random() * 98 + "%",
      delay: Math.random() * 8 + "s",
      duration: 7 + Math.random() * 5 + "s",
      size: 1 + Math.random() * 2 + "rem",
    })),
  );

  /**
   * ANIMATION LOGIC: GSAP Context
   * Why useLayoutEffect? To ensure the animation positions are calculated 
   * BEFORE the browser paints the screen, preventing "jumps" or "flashes".
   */

  useLayoutEffect(() => {
    // gsap.context handles the "lag" by cleaning up old animations
    // and ensuring it only targets elements inside this component.
    let ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // Ensure container is visible
      gsap.set(".hero-title-animated", {
        visibility: "visible",
        opacity: 1,
      });

      // Splits the title into individual characters for a "staggered" reveal
      tl.from(".char", {
        opacity: 0,
        x: -20,
        filter: "blur(10px)",
        stagger: 0.05,
        duration: 0.8,
        ease: "power3.out",
      }).from(
        ".hero-subtitle-fade",
        {
          opacity: 0,
          y: 20,
          duration: 1,
        },
        "-=0.5",
      );
    }, scope); // <--- Scope ensures GSAP finds the right .char elements

    return () => ctx.revert(); // Cleanup prevents double-animation stutter
  }, []);
  return (
    <div
      id="hero"
      ref={scope}
      className="hero-section"
      style={{
        background: "#ffffff",
        position: "relative",
        overflow: "hidden",
        minHeight: "85vh",
        display: "flex",
        alignItems: "center",
      }}
    >
      {particles.map((p) => (
        <i
          key={p.id}
          className={`bi ${p.icon} floating-icon`}
          style={{
            top: p.top,
            left: p.left,
            fontSize: p.size,
            animation: `fadeInOut ${p.duration} infinite ${p.delay}`,
          }}
        ></i>
      ))}

      <div
        className="container text-center"
        style={{ position: "relative", zIndex: 10 }}
      >
        <h1
          className="display-2 fw-bold mb-3 hero-title-animated"
          style={{
            color: "var(--primary-blue)",
            letterSpacing: "-1px",
            visibility: "hidden", // Set to hidden initially so it doesn't "flash" before animation
          }}
        >
          {title.split("").map((char, index) => (
            <span
              key={index}
              className="char"
              style={{ display: "inline-block" }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </h1>

        <div className="hero-subtitle-fade">
          <h2 className="h3 mb-4 text-secondary">
            A step towards eternal health
          </h2>
          <p
            className="lead mb-5 mx-auto text-muted"
            style={{ maxWidth: "750px" }}
          >
            Assured solutions for a healthier life. In Mediflow you can trust.
          </p>
          <button
            className="btn btn-primary-custom btn-lg px-5 py-3 rounded-pill shadow-lg"
            onClick={() => setPage({ main: "products" })}
          >
            Explore Our Medicines
          </button>
        </div>
      </div>
    </div>
  );
};

export default Hero;
