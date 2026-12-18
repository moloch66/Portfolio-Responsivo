import React from "react";
import "./styles.css";

function usePortfolioEffects() {
  React.useEffect(() => {
    const cleanups = [];
    const observers = [];
    const listen = (target, event, handler, options) => {
      if (!target) return;
      target.addEventListener(event, handler, options);
      cleanups.push(() => target.removeEventListener(event, handler, options));
    };

    const cursor = document.getElementById("cur");
    const progress = document.getElementById("progress");
    const header = document.getElementById("hdr");
    const heroBlobs = document.querySelectorAll(".hero-blob");
    const workCards = document.querySelectorAll(".work-card");

    if (cursor && window.matchMedia("(pointer: fine)").matches) {
      listen(document, "mousemove", (event) => {
        cursor.style.left = event.clientX + "px";
        cursor.style.top = event.clientY + "px";
      });
    }

    document
      .querySelectorAll("a,button,.project-card,.service-row,.filter-btn,.journey-card,.skill-card,.work-card")
      .forEach((element) => {
        listen(element, "mouseenter", () => document.body.classList.add("hover"));
        listen(element, "mouseleave", () => document.body.classList.remove("hover"));
      });

    listen(document, "mousedown", () => document.body.classList.add("click"));
    listen(document, "mouseup", () => document.body.classList.remove("click"));

    const onScroll = () => {
      if (progress) {
        const maxScroll = document.body.scrollHeight - window.innerHeight;
        progress.style.width = (maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0) + "%";
      }

      header?.classList.toggle("stuck", window.scrollY > 60);
      heroBlobs[0]?.style.setProperty("transform", "translateY(" + window.scrollY * 0.15 + "px)");
      heroBlobs[1]?.style.setProperty("transform", "translateY(" + -window.scrollY * 0.1 + "px)");

      workCards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const progressFromCenter = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        const image = card.querySelector(".work-card-img img");
        if (image) image.style.transform = "scale(1.07) translateY(" + (progressFromCenter * 14).toFixed(2) + "px)";
      });
    };

    listen(window, "scroll", onScroll, { passive: true });
    onScroll();

    const gsap = window.gsap;
    const intro = document.getElementById("intro");
    const revealHero = () => {
      if (!gsap) {
        ["#hero-tag", "#hl1", "#hl2", "#hero-desc", "#hero-acts", "#hero-scroll"].forEach((selector) => {
          const element = document.querySelector(selector);
          if (element) {
            element.style.opacity = "1";
            element.style.transform = "none";
          }
        });
        return;
      }

      gsap.to("#hero-tag", { opacity: 1, y: 0, duration: 0.7, delay: 0.1, ease: "power3.out" });
      gsap.to(["#hl1", "#hl2"], { y: "0%", duration: 0.9, stagger: 0.08, delay: 0.25, ease: "power4.out" });
      gsap.to("#hero-desc", { opacity: 1, y: 0, duration: 0.7, delay: 0.55, ease: "power3.out" });
      gsap.to("#hero-acts", { opacity: 1, y: 0, duration: 0.7, delay: 0.7, ease: "power3.out" });
      gsap.to("#hero-scroll", { opacity: 1, duration: 0.8, delay: 1.1, ease: "power2.out" });
    };

    let introTimeline;
    if (intro && gsap) {
      introTimeline = gsap.timeline({
        onComplete: () => {
          intro.style.display = "none";
          revealHero();
        },
      });
      introTimeline
        .to("#intro-name span", { y: "0%", duration: 0.9, ease: "power4.out" })
        .to("#intro-sub", { opacity: 1, duration: 0.5, ease: "power2.out" }, "-=.3")
        .to("#intro-line", { width: "100%", duration: 0.7, ease: "power3.inOut" }, "+=.2")
        .to("#intro", { yPercent: -100, duration: 0.8, ease: "power4.inOut" }, "+=.1");
    } else {
      if (intro) intro.style.display = "none";
      revealHero();
    }

    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12 });
      document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
      observers.push(revealObserver);

      const skillObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.querySelectorAll(".skill-fill").forEach((bar) => {
            bar.style.transform = "scaleX(" + Number.parseFloat(bar.dataset.w || ".8") + ")";
            bar.classList.add("on");
          });
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.2 });
      document.querySelectorAll(".about-right").forEach((element) => skillObserver.observe(element));
      observers.push(skillObserver);
    } else {
      document.querySelectorAll(".reveal").forEach((element) => element.classList.add("in"));
    }

    const grid = document.querySelector(".hero-grid");
    let gridFrame;
    const buildGrid = () => {
      if (!grid) return;
      const size = 60;
      const columns = Math.ceil(grid.offsetWidth / size) + 1;
      const rows = Math.ceil(grid.offsetHeight / size) + 1;
      grid.style.gridTemplateColumns = "repeat(" + columns + ", " + size + "px)";
      grid.style.gridTemplateRows = "repeat(" + rows + ", " + size + "px)";
      const cells = document.createDocumentFragment();
      for (let index = 0; index < columns * rows; index += 1) {
        const cell = document.createElement("div");
        cell.className = "hero-cell";
        cells.appendChild(cell);
      }
      grid.replaceChildren(cells);
    };
    buildGrid();
    const onResize = () => {
      cancelAnimationFrame(gridFrame);
      gridFrame = requestAnimationFrame(buildGrid);
    };
    listen(window, "resize", onResize);

    if (window.matchMedia("(pointer: fine)").matches) {
      document.querySelectorAll(".journey-card").forEach((card) => {
        listen(card, "mousemove", (event) => {
          const rect = card.getBoundingClientRect();
          const dx = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2);
          const dy = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2);
          card.style.transform = "translateY(-4px) scale(1.01) rotateX(" + (-dy * 3).toFixed(2) + "deg) rotateY(" + (dx * 4).toFixed(2) + "deg)";
          card.style.transition = "transform .1s ease";
        });
        listen(card, "mouseleave", () => {
          card.style.transform = "";
          card.style.transition = "transform .4s cubic-bezier(.22,1,.36,1)";
        });
      });

      document.querySelectorAll('.skill-card[data-spotlight]').forEach((card) => {
        listen(card, "mousemove", (event) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", (((event.clientX - rect.left) / rect.width) * 100).toFixed(1) + "%");
          card.style.setProperty("--my", (((event.clientY - rect.top) / rect.height) * 100).toFixed(1) + "%");
        });
      });
    }

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      observers.forEach((observer) => observer.disconnect());
      introTimeline?.kill();
      cancelAnimationFrame(gridFrame);
      grid?.replaceChildren();
      document.body.classList.remove("hover", "click");
    };
  }, []);
}

function SiteChrome() {
  const [isLightTheme, setIsLightTheme] = React.useState(
    () => document.documentElement.dataset.theme === "light",
  );

  const toggleTheme = () => {
    const nextTheme = isLightTheme ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("portfolio-theme", nextTheme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", nextTheme === "light" ? "#f4f5f0" : "#050608");
    setIsLightTheme(nextTheme === "light");
  };

  return (
    <>
      <div id="cur"></div>
      
      
      <div id="progress"></div>
      
      
      <div id="intro">
        <div id="intro-name">
          <span>jandervs<em style={{ color: "var(--accent)" }}>.</em></span>
        </div>
        <div id="intro-sub">VISUAL STUDIO — FRONT END DEVELOPER</div>
        <div id="intro-line"></div>
      </div>
      
      
      <header id="hdr">
        <a href="#" className="logo">jandervs<em>.</em></a>
        <nav>
          <a href="#journey">Journey</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contato</a>
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Ativar modo ${isLightTheme ? "escuro" : "claro"}`}
            aria-pressed={isLightTheme}
            title={`Ativar modo ${isLightTheme ? "escuro" : "claro"}`}
          >
            <span className="theme-toggle-icon" aria-hidden="true">
              {isLightTheme ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.5 8.5 0 1 0 20.9 13Z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                </svg>
              )}
            </span>
            <span className="theme-toggle-label">{isLightTheme ? "Claro" : "Escuro"}</span>
            <span className="theme-toggle-track" aria-hidden="true">
              <span className="theme-toggle-thumb" />
            </span>
          </button>
          <a href="https://wa.me/5531986961461" className="nav-cta" target="_blank" rel="noopener">Entrar em contato</a>
        </div>
      </header>
    </>
  );
}

function HeroSection() {
  return (
    <>
      <section id="hero">
        <div className="hero-grid"></div>
        <div className="hero-blob hero-blob-1"></div>
        <div className="hero-blob hero-blob-2"></div>
        <div className="hero-inner">
          <p className="hero-tag" id="hero-tag">Disponível para projetos</p>
          <h1 className="hero-name">
            <span className="line" id="hl1">Janderson</span>
            <span className="line line-2" id="hl2">Vinicius.</span>
          </h1>
          <div className="hero-bottom">
            <p className="hero-desc" id="hero-desc">Desenvolvedor Front-End que conecta código <strong>e design UX/UI</strong> para criar experiências digitais <strong>intuitivas, rápidas e acessíveis.</strong></p>
            <div className="hero-actions" id="hero-acts">
              <a href="#portfolio" className="btn-solid">Ver portfólio ↓</a>
              <a href="https://wa.me/5531986961461" className="btn-line" target="_blank" rel="noopener">WhatsApp →</a>
            </div>
          </div>
        </div>
        <div className="hero-scroll" id="hero-scroll">
          <div className="scroll-bar"></div>
        </div>
      </section>
    </>
  );
}

function MarqueeSection() {
  return (
    <>
      <div className="marquee-band" aria-hidden="true">
      <div className="marquee-track">
          <span className="marquee-item">UI/UX Design</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">Desenvolvimento Web</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">Inteligência Artificial</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">JavaScript</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">React</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">Node.js</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">Lógica de Programação</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">Acessibilidade Web</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">UI/UX Design</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">Desenvolvimento Web</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">Inteligência Artificial</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">JavaScript</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">React</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">Node.js</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">Lógica de Programação</span><span className="marquee-sep">✦</span>
          <span className="marquee-item">Acessibilidade Web</span><span className="marquee-sep">✦</span>
        </div>
      </div>
    </>
  );
}

function AboutSection() {
  return (
    <>
      <section id="about" className="sec">
        <div className="sec-tag reveal">Sobre mim</div>
        <h2 className="sec-title reveal reveal-delay-1">Código pensado<br />para pessoas<br /><span style={{ color: "var(--text3)", fontWeight: "300" }}>e experiências melhores.</span></h2>
        <div className="about-grid">
          <div className="about-left">
            <div className="about-bio reveal reveal-delay-1">
              <p>Sou <strong>Janderson Vinicius</strong>, desenvolvedor Front-End em formação, com foco em transformar interfaces em experiências digitais funcionais, responsivas e acessíveis.</p>
              <p>Uno desenvolvimento com fundamentos de <strong>UX/UI Design</strong>: penso na jornada, nos detalhes e em como cada interação ajuda pessoas a usar produtos com clareza.</p>
            </div>
            <div className="tools-grid reveal reveal-delay-2">
              <span className="tool-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
                HTML/CSS
              </span>
              <span className="tool-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 3"/></svg>
                JavaScript
              </span>
              <span className="tool-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                React
              </span>
              <span className="tool-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
                Node.js
              </span>
              <span className="tool-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 3l14 9-14 9V3z"/></svg>
                Git & GitHub
              </span>
              <span className="tool-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                HTML &amp; CSS
              </span>
              <span className="tool-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4Z"/></svg>
                UX/UI Design
              </span>
              <span className="tool-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                UX Research
              </span>
              <span className="tool-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="m7 7 3 3-3 3M13 13h4"/></svg>
                Desenvolvimento Front-End
              </span>
              <span className="tool-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
                Acessibilidade Web
              </span>
              <span className="tool-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9"/><path d="M16 3h5v5"/><path d="m21 3-9 9"/></svg>
                Node.js
              </span>
            </div>
          </div>
          <div className="about-right reveal reveal-delay-2">
            <h3>Ferramentas &amp; Habilidades</h3>
            <div className="skill-list">
              <div className="skill-item">
                <div className="skill-row"><span>HTML/CSS</span><span style={{ color: "var(--accent)" }}>95%</span></div>
                <div className="skill-track"><div className="skill-fill" style={{ "--w": ".95" }} data-w=".95"></div></div>
              </div>
              <div className="skill-item">
                <div className="skill-row"><span>UX Research</span><span style={{ color: "var(--accent)" }}>90%</span></div>
                <div className="skill-track"><div className="skill-fill" data-w=".90"></div></div>
              </div>
              <div className="skill-item">
                <div className="skill-row"><span>JavaScript</span><span style={{ color: "var(--accent)" }}>88%</span></div>
                <div className="skill-track"><div className="skill-fill" data-w=".88"></div></div>
              </div>
              <div className="skill-item">
                <div className="skill-row"><span>UX/UI Design / Node.js</span><span style={{ color: "var(--accent)" }}>85%</span></div>
                <div className="skill-track"><div className="skill-fill" data-w=".85"></div></div>
              </div>
              <div className="skill-item">
                <div className="skill-row"><span>HTML/CSS</span><span style={{ color: "var(--accent)" }}>80%</span></div>
                <div className="skill-track"><div className="skill-fill" data-w=".80"></div></div>
              </div>
              <div className="skill-item">
                <div className="skill-row"><span>React</span><span style={{ color: "var(--accent)" }}>78%</span></div>
                <div className="skill-track"><div className="skill-fill" data-w=".78"></div></div>
              </div>
            </div>
            <div className="tags-grid" style={{ marginTop: "2rem" }}>
              <span className="tag-pill">HTML/CSS</span>
              <span className="tag-pill">JavaScript</span>
              <span className="tag-pill">React</span>
              <span className="tag-pill">Node.js</span>
              <span className="tag-pill">Git & GitHub</span>
              <span className="tag-pill">Node.js</span>
              <span className="tag-pill">UX/UI Design</span>
              <span className="tag-pill">HTML/CSS</span>
              <span className="tag-pill">Pesquisa UX</span>
              <span className="tag-pill">Acessibilidade Web</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function JourneySection() {
  return (
    <>
      <section id="journey" className="sec">
        <div className="sec-tag reveal">Trajetória</div>
        <h2 className="sec-title reveal reveal-delay-1">Journey<br /><span style={{ color: "var(--text3)", fontWeight: "300" }}>uma história.</span></h2>
        <div className="journey-timeline">
          <div className="journey-item reveal">
            <div className="journey-card">
              <div className="journey-period">2022 — 2024</div>
              <div className="journey-org">SENAI</div>
              <div className="journey-role">Formação em Comunicação Visual</div>
              <p className="journey-desc">Onde tudo começou. Fundamentos sólidos de design gráfico, composição visual e identidade. Primeiros projetos reais — primeiras histórias contadas através do design.</p>
              <div className="journey-tags"><span className="journey-tag">Design Gráfico</span><span className="journey-tag">Fundamentos Visuais</span><span className="journey-tag">Identidade</span><span className="journey-tag">Projetos Iniciais</span></div>
            </div>
          </div>
          <div className="journey-item reveal reveal-delay-1">
            <div className="journey-card">
              <div className="journey-period">2024 — 2026</div>
              <div className="journey-org">UNA</div>
              <div className="journey-role">Graduação em Design Gráfico</div>
              <p className="journey-desc">O salto do impresso para o digital. Design de interfaces modernas, pensamento centrado no usuário e construção de sistemas visuais escaláveis. Aprendendo a projetar para pessoas reais.</p>
              <div className="journey-tags"><span className="journey-tag">UX Design</span><span className="journey-tag">Design Digital</span><span className="journey-tag">Interfaces Modernas</span><span className="journey-tag">Sistemas Visuais</span></div>
            </div>
          </div>
          <div className="journey-item reveal reveal-delay-2">
            <div className="journey-card">
              <div className="journey-period">2025 — 2026</div>
              <div className="journey-org">Companhia de Tecnologia da Informação de Minas Gerais</div>
              <div className="journey-role">UX Designer</div>
              <p className="journey-desc">Design thinking aplicado a soluções de impacto real. Landing pages, produtos governamentais e interfaces que servem milhares de usuários. Design como ferramenta de transformação.</p>
              <div className="journey-tags"><span className="journey-tag">Landing Pages</span><span className="journey-tag">Design Thinking</span><span className="journey-tag">Projetos Reais</span><span className="journey-tag">Governo Digital</span></div>
            </div>
          </div>
          <div className="journey-item reveal reveal-delay-2">
            <div className="journey-card journey-card-current">
              <div className="journey-period">2026 — 2028</div>
              <div className="journey-org">Graduação</div>
              <div className="journey-role">Inteligência Artificial</div>
              <p className="journey-desc">Formação em tecnologia e inteligência artificial, ampliando minha base para criar produtos digitais e aplicações úteis.</p>
              <div className="journey-tags"><span className="journey-tag">Desenvolvimento Web</span><span className="journey-tag">Lógica de Programação</span><span className="journey-tag">Inteligência Artificial</span></div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function PortfolioSection() {
  return (
    <>
      <section id="portfolio" className="sec">
        <div className="port-head">
          <div>
            <div className="sec-tag reveal">Portfólio <span style={{ color: "var(--text3)" }}>(01)</span></div>
            <h2 className="sec-title reveal reveal-delay-1">Trabalhos<br /><span style={{ color: "var(--text3)", fontWeight: "300" }}>selecionados.</span></h2>
          </div>
        </div>
      
        <div className="carousel-track-outer reveal">
          <div className="carousel-track" id="carousel-track">
            <article className="project-card" onClick={() => window.open("https://barbearia-ca5n.vercel.app/", "_blank", "noopener")}>
              <div className="proj-thumb">
                <img src="assets/barbearia-logo.png" alt="Sistema de gestão para barbearia" loading="lazy" width="640" height="420" />
              </div>
              <div className="proj-body">
                <div className="proj-header">
                  <span className="proj-num">01</span>
                  <span className="proj-link-icon"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M7 17L17 7M7 7h10v10"/></svg></span>
                </div>
                <div className="proj-title">Sistema para Barbearia</div>
                <p className="proj-desc">Plataforma web para barbearias, criada com React e Node.js, com foco em uma experiência simples para clientes e gestão do negócio.</p>
                <div className="proj-footer">
                  <span className="proj-cat">Front-End · React · Node.js</span>
                  <span className="proj-year">2026</span>
                </div>
              </div>
            </article>
          </div>
        </div></section>
    </>
  );
}

function SkillsSection() {
  return (
    <>
      <section id="skills" className="sec">
        <div className="sec-tag reveal">Ferramentas &amp; Mentalidade</div>
        <h2 className="sec-title reveal reveal-delay-1">Skills<br /><span style={{ color: "var(--text3)", fontWeight: "300" }}>&amp; capacidades.</span></h2>
        <div className="skills-grid reveal reveal-delay-2">
          <div className="skill-card" data-spotlight><div className="skill-card-inner">
            <svg className="skill-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            <div className="skill-card-name">UI Design</div><div className="skill-card-desc">Interfaces claras e consistentes, com atenção à hierarquia visual, aos detalhes e à usabilidade.</div>
          </div></div>
          <div className="skill-card" data-spotlight><div className="skill-card-inner">
            <svg className="skill-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M11 8v6M8 11h6"/></svg>
            <div className="skill-card-name">UX Thinking</div><div className="skill-card-desc">Pesquisa e jornadas de uso para entender necessidades e criar experiências digitais intuitivas.</div>
          </div></div>
          <div className="skill-card" data-spotlight><div className="skill-card-inner">
            <svg className="skill-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
            <div className="skill-card-name">HTML/CSS</div><div className="skill-card-desc">Design systems, componentes e variáveis. Do conceito ao handoff com interfaces responsivas e consistentes.</div>
          </div></div>
          <div className="skill-card" data-spotlight><div className="skill-card-inner">
            <svg className="skill-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
            <div className="skill-card-name">JavaScript</div><div className="skill-card-desc">Interações e comportamentos dinâmicos para dar vida às interfaces no navegador.</div>
          </div></div>
          <div className="skill-card" data-spotlight><div className="skill-card-inner">
            <svg className="skill-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="2" y="3" width="9" height="9" rx="1"/><rect x="13" y="3" width="9" height="9" rx="1"/><rect x="2" y="14" width="9" height="7" rx="1"/><rect x="13" y="14" width="9" height="7" rx="1"/></svg>
            <div className="skill-card-name">Node.js</div><div className="skill-card-desc">Fundamentos de desenvolvimento com JavaScript no ambiente Node.js.</div>
          </div></div>
          <div className="skill-card" data-spotlight><div className="skill-card-inner">
            <svg className="skill-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 12s2.545-5 7-5c4.454 0 7 5 7 5s-2.546 5-7 5c-4.455 0-7-5-7-5z"/><circle cx="12" cy="12" r="3"/></svg>
            <div className="skill-card-name">React</div><div className="skill-card-desc">Componentes reutilizáveis e interfaces dinâmicas para construir aplicações web modernas.</div>
          </div></div>
        </div>
      </section>
    </>
  );
}

function ContactFooter() {
  return (
    <>
      <section id="contact"><div className="contact-blob"></div><div className="contact-inner"><a href="https://wa.me/5531986961461" className="btn-solid reveal" target="_blank" rel="noopener">Entrar em Contato</a></div></section>
      
      
      <footer>
        <a href="#" className="footer-logo">jandervs<em>.</em></a>
        <div className="footer-links">
          <a href="#journey">Journey</a>
          <a href="#skills">Skills</a>
          <a href="https://wa.me/5531986961461" target="_blank" rel="noopener">WhatsApp</a>
        </div>
      </footer>
    </>
  );
}

export default function App() {
  usePortfolioEffects();
  return (
    <>
      <SiteChrome />
      <HeroSection />
      <MarqueeSection />
      <AboutSection />
      <JourneySection />
      <PortfolioSection />
      <SkillsSection />
      <ContactFooter />
    </>
  );
}
