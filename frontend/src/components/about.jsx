import React, { useLayoutEffect, useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register the plugin
gsap.registerPlugin(ScrollTrigger);

/**
 * COMPONENT: About
 * Purpose: Company information with scroll-triggered animations.
 * Plugin: gsap.registerPlugin(ScrollTrigger)
 */

const About = () => {
  const scope = useRef(null);

  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      // 1. The 3D Text Reveal

      // TRIGGER LOGIC:
      // The animation starts when the top of '.about-section-trigger'
      // hits 80% of the viewport height.

      gsap.from(".reveal-3d", {
        rotationX: -90,
        opacity: 0,
        transformOrigin: "center top",
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".about-section-trigger",
          start: "top 80%",
          toggleActions: "play none none none", // Plays once and never resets
        },
      });

      // 2. The Image Slide-In
      // IMAGE SLIDE: force3D ensures GPU acceleration for smoother movement
      gsap.fromTo(
        ".about-image-wrapper",
        { x: 100, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1.5,
          ease: "expo.out",
          force3D: true, // Smooths out the transform
          scrollTrigger: {
            trigger: ".about-section-trigger",
            start: "top 80%",
            toggleActions: "play none none none", // Plays once and never resets
          },
        },
      );
    }, scope);

    return () => ctx.revert();
  }, []);

  return (
    <div
      id="about"
      ref={scope}
      className="container py-5 about-section-trigger"
    >
      <div className="row align-items-center">
        {/* About content */}
        <div className="col-md-6 pe-md-5">
          <h2
            className="display-5 fw-bold mb-4 reveal-3d"
            style={{ color: "var(--primary-blue)" }}
          >
            Who We Are
          </h2>
          <p className="lead text-dark">
            Medifow Pro is a recently established pharmaceutical firm focused on
            enhancing global health by means of innovation and accessibility
          </p>
          <p className="text-muted">
            We are devoted to producing high-quality medications that address
            the changing requirements of patients. Our advanced facilities
            guarantee that we provide only the highest standards.
          </p>

          <div className="p-4 mt-4 bg-light border-start border-4 border-primary rounded-end shadow-sm">
            <h5 className="text-primary fw-bold">
              <i className="bi bi-bullseye me-2"></i>Our Mission
            </h5>
            <p className="mb-0 italic">
              " Ensuring a more healthful future through trust, quality, and
              innovation."
            </p>
          </div>
        </div>
        {/* About image */}
        <div className="col-md-6 mt-5 mt-md-0">
          <div className="about-image-wrapper" style={{ position: "relative" }}>
            <img
              src="/src/assets/about.jpg"
              alt="Medical Laboratory"
              className="img-fluid rounded shadow vision-image"
            />
            <div
              className="image-overlay-gradient"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                background:
                  "linear-gradient(to top right, rgba(0,64,133,0.1), transparent)",
                pointerEvents: "none", // Ensures overlay doesn't block clicks
              }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
