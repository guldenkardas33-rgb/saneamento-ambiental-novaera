/* =====================================================
   NOVA ERA SANEAMENTO AMBIENTAL — SCRIPT.JS
   Autor: Programador Sênior (30+ anos)
   Funcionalidades:
   - Menu mobile (toggle + fechar ao clicar em link)
   - Header com sombra ao rolar
   - Contadores animados (IntersectionObserver)
   - Animação fade-in das seções ao entrar na viewport
   - Formulário → envio formatado para WhatsApp
   - Ano automático no footer
   - Fechar accordions de política/FAQ abertos ao abrir outro
   - Scroll suave nativo com fallback
   - Acessibilidade (foco, aria)
   ===================================================== */

(function () {
  "use strict";

  /* =====================================================
     1. MENU MOBILE
     ===================================================== */
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");

  if (menuToggle && nav) {
    // Alterna o menu
    menuToggle.addEventListener("click", function () {
      const isOpen = nav.classList.toggle("active");
      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      document.body.style.overflow = isOpen ? "hidden" : "";
    });

    // Fecha ao clicar em um link
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // Fecha ao pressionar ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });

    // Fecha ao clicar fora
    document.addEventListener("click", (e) => {
      if (
        nav.classList.contains("active") &&
        !nav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        closeMenu();
      }
    });
  }

  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove("active");
    menuToggle.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  /* =====================================================
     2. HEADER COM SOMBRA AO ROLAR
     ===================================================== */
  const header = document.getElementById("header");

  if (header) {
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 20);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* =====================================================
     3. CONTADORES ANIMADOS
     ===================================================== */
  const counters = document.querySelectorAll("[data-count]");

  if (counters.length && "IntersectionObserver" in window) {
    const animateCounter = (el) => {
      const target = parseInt(el.getAttribute("data-count"), 10) || 0;
      const duration = 1800;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        // easing: easeOutCubic
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target).toLocaleString("pt-BR");

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = target.toLocaleString("pt-BR");
        }
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach((c) => observer.observe(c));
  } else {
    // Fallback: mostra valor final direto
    counters.forEach((c) => {
      c.textContent = (c.getAttribute("data-count") || "0").toLocaleString("pt-BR");
    });
  }

  /* =====================================================
     4. FADE-IN DAS SEÇÕES AO ENTRAR NA VIEWPORT
     ===================================================== */
  const fadeTargets = document.querySelectorAll(
    ".section-header, .servico-card, .diferencial, .passo, .depoimento, .faq-item, .sobre-visual, .sobre-text, .politica-item"
  );

  if (fadeTargets.length && "IntersectionObserver" in window) {
    // Aplica estilos iniciais via JS (não depende do CSS)
    fadeTargets.forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(20px)";
      el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    });

    const fadeObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    fadeTargets.forEach((el) => fadeObserver.observe(el));
  }

  /* =====================================================
     5. ANO AUTOMÁTICO NO FOOTER
     ===================================================== */
  const anoAtual = document.getElementById("anoAtual");
  if (anoAtual) {
    anoAtual.textContent = new Date().getFullYear();
  }

  /* =====================================================
     6. FORMULÁRIO → WHATSAPP
     ===================================================== */
  const form = document.getElementById("contatoForm");
  const WHATS_NUMERO = "5519997236719"; // DDI + DDD + número (sem símbolos)

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      // Captura e sanitiza valores
      const nome = (form.nome.value || "").trim();
      const telefone = (form.telefone.value || "").trim();
      const email = (form.email.value || "").trim();
      const servico = form.servico.value || "";
      const mensagem = (form.mensagem.value || "").trim();

      // Validação básica
      if (nome.length < 2) {
        alert("Por favor, informe seu nome completo.");
        form.nome.focus();
        return;
      }

      if (telefone.length < 8) {
        alert("Por favor, informe um telefone/WhatsApp válido.");
        form.telefone.focus();
        return;
      }

      // Monta a mensagem formatada
      let texto = `Olá! Vim pelo site da *Nova Era Saneamento Ambiental* e gostaria de um orçamento.\n\n`;
      texto += `*Nome:* ${nome}\n`;
      texto += `*Telefone:* ${telefone}\n`;
      if (email) texto += `*E-mail:* ${email}\n`;
      if (servico) texto += `*Serviço desejado:* ${servico}\n`;
      if (mensagem) texto += `*Mensagem:* ${mensagem}\n`;

      const url = `https://wa.me/${WHATS_NUMERO}?text=${encodeURIComponent(texto)}`;
      window.open(url, "_blank", "noopener");

      // Feedback ao usuário
      const botao = form.querySelector('button[type="submit"]');
      if (botao) {
        const textoOriginal = botao.innerHTML;
        botao.disabled = true;
        botao.innerHTML = "✅ Mensagem pronta! Abrindo WhatsApp...";
        setTimeout(() => {
          botao.innerHTML = textoOriginal;
          botao.disabled = false;
        }, 3500);
      }

      form.reset();
    });
  }

  /* =====================================================
     7. ACCORDIONS EXCLUSIVOS (FAQ e Políticas)
     ===================================================== */
  const configurarAccordion = (seletor) => {
    const itens = document.querySelectorAll(seletor);
    if (!itens.length) return;

    itens.forEach((item) => {
      item.addEventListener("toggle", () => {
        if (item.open) {
          itens.forEach((outro) => {
            if (outro !== item) outro.removeAttribute("open");
          });
        }
      });
    });
  };

  configurarAccordion(".faq-item");
  configurarAccordion(".politica-item");

  /* =====================================================
     8. SCROLL SUAVE FALLBACK (para navegadores antigos)
     ===================================================== */
  const suportaScrollSuave =
    "scrollBehavior" in document.documentElement.style;

  if (!suportaScrollSuave) {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", function (e) {
        const id = this.getAttribute("href");
        if (id === "#" || id.length < 2) return;

        const alvo = document.querySelector(id);
        if (!alvo) return;

        e.preventDefault();
        const yOffset = -80; // compensa header fixo
        const y =
          alvo.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
      });
    });
  }

  /* =====================================================
     9. LOG DE BOAS-VINDAS (para debug)
     ===================================================== */
  console.log(
    "%c🌿 Nova Era Saneamento Ambiental — site carregado com sucesso!",
    "color: #0f8b3e; font-weight: bold; font-size: 14px;"
  );
  console.log(
    "%c💬 Orçamentos: (19) 99723-6719",
    "color: #25d366; font-weight: bold;"
  );
})();
