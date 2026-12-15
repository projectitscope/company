// IT SCOPE — Interactive Features Engine
// Calculadora de ROI, Carrossel de Depoimentos, FAQ Accordion, Modal de Contato

document.addEventListener('DOMContentLoaded', function() {

  // ===================================================================
  // 1. CALCULADORA DE ROI — Sliders + Cálculos em Tempo Real
  // ===================================================================
  const sliderServers = document.getElementById('roi-servers');
  const sliderCost = document.getElementById('roi-cost');
  const sliderProcesses = document.getElementById('roi-processes');
  const valServers = document.getElementById('roi-servers-val');
  const valCost = document.getElementById('roi-cost-val');
  const valProcesses = document.getElementById('roi-processes-val');
  const resultSavings = document.getElementById('roi-savings');
  const resultHours = document.getElementById('roi-hours');

  function updateROI() {
    if (!sliderServers || !sliderCost || !sliderProcesses) return;

    const servers = parseInt(sliderServers.value);
    const cost = parseInt(sliderCost.value);
    const processes = parseInt(sliderProcesses.value);

    // Display current slider values
    if (valServers) valServers.textContent = servers;
    if (valCost) valCost.textContent = 'R$ ' + cost.toLocaleString('pt-BR');
    if (valProcesses) valProcesses.textContent = processes;

    // Calculations (illustrative estimates)
    const monthlySavings = Math.round(servers * cost * 0.35);
    const hoursPerMonth = Math.round(processes * 2 * 0.7 * 4); // 4 semanas

    if (resultSavings) {
      resultSavings.textContent = 'R$ ' + monthlySavings.toLocaleString('pt-BR');
    }
    if (resultHours) {
      resultHours.textContent = hoursPerMonth + 'h';
    }
  }

  if (sliderServers) {
    sliderServers.addEventListener('input', function() {
      updateROI();
      if (typeof gtag === 'function') {
        gtag('event', 'roi_calculator_interact', {
          'event_category': 'Engagement',
          'event_label': 'slider_servers'
        });
      }
    });
  }
  if (sliderCost) {
    sliderCost.addEventListener('input', function() {
      updateROI();
      if (typeof gtag === 'function') {
        gtag('event', 'roi_calculator_interact', {
          'event_category': 'Engagement',
          'event_label': 'slider_cost'
        });
      }
    });
  }
  if (sliderProcesses) {
    sliderProcesses.addEventListener('input', function() {
      updateROI();
      if (typeof gtag === 'function') {
        gtag('event', 'roi_calculator_interact', {
          'event_category': 'Engagement',
          'event_label': 'slider_processes'
        });
      }
    });
  }

  // Initialize on load
  updateROI();

  // ===================================================================
  // 2. CARROSSEL DE DEPOIMENTOS — Navegação entre cards
  // ===================================================================
  const track = document.querySelector('.testimonials-track');
  const cards = document.querySelectorAll('.testimonial-card');
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');
  const dotsContainer = document.querySelector('.testimonials-dots');
  let currentSlide = 0;
  const totalSlides = cards.length;

  function goToSlide(index) {
    if (!track || totalSlides === 0) return;
    if (index < 0) index = totalSlides - 1;
    if (index >= totalSlides) index = 0;
    currentSlide = index;
    track.style.transform = 'translateX(-' + (currentSlide * 100) + '%)';
    updateDots();
  }

  function updateDots() {
    if (!dotsContainer) return;
    var dots = dotsContainer.querySelectorAll('.dot');
    dots.forEach(function(dot, i) {
      dot.classList.toggle('active', i === currentSlide);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function() {
      goToSlide(currentSlide - 1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', function() {
      goToSlide(currentSlide + 1);
    });
  }
  if (dotsContainer) {
    dotsContainer.addEventListener('click', function(e) {
      if (e.target.classList.contains('dot')) {
        var index = parseInt(e.target.dataset.index);
        goToSlide(index);
      }
    });
  }

  // Auto-play every 6 seconds
  if (totalSlides > 0) {
    setInterval(function() {
      goToSlide(currentSlide + 1);
    }, 6000);
  }

  updateDots();

  // ===================================================================
  // 3. FAQ ACCORDION — Expandir / Recolher
  // ===================================================================
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function(item) {
    var question = item.querySelector('.faq-question');
    if (question) {
      question.addEventListener('click', function() {
        // Close other open items
        faqItems.forEach(function(other) {
          if (other !== item && other.classList.contains('active')) {
            other.classList.remove('active');
          }
        });
        // Toggle current
        item.classList.toggle('active');

        if (typeof gtag === 'function' && item.classList.contains('active')) {
          gtag('event', 'faq_expand', {
            'event_category': 'Engagement',
            'event_label': question.textContent.trim().substring(0, 50)
          });
        }
      });
    }
  });

  // ===================================================================
  // 4. MODAL DE CONTATO — Preenchimento Inteligente + Envio Formspree
  // ===================================================================
  var modalOverlay = document.getElementById('modal-overlay');
  var modalClose = document.getElementById('modal-close');
  var contactForm = document.getElementById('contact-form');
  var feedbackBox = document.getElementById('formspree-feedback');
  var messageInput = document.getElementById('contact-message');
  var interestSelect = document.getElementById('contact-interest');

  // -------------------------------------------------------------------
  // ANTI-SPAM: reCAPTCHA v3 (invisível) + honeypot (_gotcha)
  // Cole abaixo a "Site Key" (chave PÚBLICA) do Google reCAPTCHA **v3**.
  // A "Secret Key" (privada) NUNCA vai no código: fica só no painel do Formspree
  // (CAPTCHA solution = "Custom reCAPTCHA V3").
  // Enquanto estiver vazia, o reCAPTCHA fica desativado no site.
  // -------------------------------------------------------------------
  var RECAPTCHA_SITE_KEY = '6LdrAUguAAAAADFIOUKYUUji85vO5NHlbfMBkWea';
  var recaptchaScriptPromise = null;

  // Carrega o script do Google uma única vez (ao abrir o modal)
  function ensureRecaptcha() {
    if (!RECAPTCHA_SITE_KEY) return Promise.resolve();
    if (recaptchaScriptPromise) return recaptchaScriptPromise;

    // Aviso legal exigido pelo Google, já que o selo flutuante fica oculto via CSS
    var notice = document.getElementById('recaptcha-container');
    if (notice && !notice.firstChild) {
      notice.innerHTML = 'Protegido por reCAPTCHA — <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Privacidade</a> e <a href="https://policies.google.com/terms" target="_blank" rel="noopener">Termos</a> do Google.';
    }

    recaptchaScriptPromise = new Promise(function(resolve, reject) {
      var s = document.createElement('script');
      s.async = true;
      s.defer = true;
      s.src = 'https://www.google.com/recaptcha/api.js?render=' + encodeURIComponent(RECAPTCHA_SITE_KEY);
      s.onload = function() { resolve(); };
      s.onerror = function() {
        recaptchaScriptPromise = null;
        reject(new Error('reCAPTCHA indisponível'));
      };
      document.head.appendChild(s);
    });
    return recaptchaScriptPromise;
  }

  // Gera um token novo a cada envio (tokens v3 expiram em ~2 min e são de uso único)
  function getCaptchaToken() {
    if (!RECAPTCHA_SITE_KEY) return Promise.resolve('');
    return ensureRecaptcha().then(function() {
      return new Promise(function(resolve, reject) {
        grecaptcha.ready(function() {
          grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: 'submit' }).then(resolve, reject);
        });
      });
    });
  }

  function openModal(contextMessage, defaultInterest) {
    if (modalOverlay) {
      if (contextMessage && messageInput) {
        messageInput.value = contextMessage;
      }
      if (defaultInterest && interestSelect) {
        interestSelect.value = defaultInterest;
      }
      modalOverlay.classList.add('active');
      ensureRecaptcha().catch(function() {});
      document.body.style.overflow = 'hidden';

      if (typeof gtag === 'function') {
        gtag('event', 'modal_open_orcamento', {
          'event_category': 'Lead',
          'event_label': defaultInterest || 'Geral'
        });
      }
    }
  }

  function closeModal() {
    if (modalOverlay) {
      modalOverlay.classList.remove('active');
      document.body.style.overflow = '';
      if (feedbackBox) {
        feedbackBox.style.display = 'none';
        feedbackBox.className = 'formspree-feedback';
      }
    }
  }

  // Ouvintes para todos os botões de CTA da página
  document.querySelectorAll('[data-open-modal], .btn-hero-primary, .btn-hero-secondary, .btn-roi-cta, .btn-nav-cta, .btn-why-cta, .btn-prefooter-cta').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      // Links externos (ex.: WhatsApp) seguem o comportamento normal, sem abrir o modal
      var href = btn.getAttribute('href') || '';
      if (btn.tagName === 'A' && /wa\.me|whatsapp/i.test(href)) return;

      e.preventDefault();

      // Se o clique veio da calculadora de ROI, insere o contexto simulado
      if (btn.id === 'btn-roi-cta' || btn.classList.contains('btn-roi-cta')) {
        const servers = sliderServers ? sliderServers.value : '10';
        const cost = valCost ? valCost.textContent : 'R$ 2.000';
        const processes = sliderProcesses ? sliderProcesses.value : '20';
        const savings = resultSavings ? resultSavings.textContent : 'R$ 7.000';

        const roiContext = `Olá Vítor, realizei uma simulação na calculadora da IT SCOPE:\n- Servidores Locais: ${servers}\n- Custo Mensal por Servidor: ${cost}\n- Processos Manuais/Semana: ${processes}\n- Estimativa de Economia: ${savings}/mês.\n\nGostaria de agendar uma análise técnica personalizada para minha empresa.`;
        openModal(roiContext, 'Multi-Cloud (AWS / Azure / GCP / Oracle)');
      } else {
        const area = btn.getAttribute('data-interest') || 'Consultoria Estratégica';
        openModal('', area);
      }
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', function(e) {
      if (e.target === modalOverlay) {
        closeModal();
      }
    });
  }

  // Fechar no ESC
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeModal();
    }
  });

  // Envio do formulário via Formspree (AJAX com fallback para mailto)
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();

      // Anti-spam 1: honeypot — humanos não veem o campo; se veio preenchido, é bot.
      // Finge sucesso e NÃO envia nada ao Formspree.
      var honeypot = contactForm.querySelector('input[name="_gotcha"]');
      if (honeypot && honeypot.value) {
        contactForm.reset();
        closeModal();
        return;
      }

      var submitBtn = contactForm.querySelector('button[type="submit"]');
      var originalBtnText = submitBtn ? submitBtn.textContent : 'Enviar Solicitação →';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando solicitação...';
      }

      var formData = new FormData(contactForm);
      var formEndpoint = contactForm.getAttribute('action') || 'https://formspree.io/f/xbdnzkzd'; // URL padrão Formspree da IT SCOPE

      getCaptchaToken().then(function(token) {
        if (token) {
          formData.set('g-recaptcha-response', token);
        }
        return fetch(formEndpoint, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });
      }).then(function(response) {
        if (response.ok) {
          if (feedbackBox) {
            feedbackBox.className = 'formspree-feedback success';
            feedbackBox.textContent = '✓ Solicitação enviada com sucesso! Vítor Cypriano entrará em contato em até 24 horas.';
            feedbackBox.style.display = 'block';
          }
          contactForm.reset();

          if (typeof gtag === 'function') {
            gtag('event', 'generate_lead', {
              'event_category': 'Lead',
              'event_label': document.getElementById('contact-interest')?.value || 'Formspree Form',
              'method': 'formspree',
              'value': 1.0,
              'currency': 'BRL'
            });
            gtag('event', 'form_submit_orcamento', {
              'event_category': 'Lead',
              'event_label': document.getElementById('contact-interest')?.value || 'Sucesso'
            });
          }

          setTimeout(function() {
            closeModal();
          }, 3500);
        } else {
          throw new Error('Falha no envio');
        }
      }).catch(function(err) {
        // Fallback gracioso para Mailto em caso de ausência de conexão ou falha no endpoint
        var name = document.getElementById('contact-name')?.value || '';
        var email = document.getElementById('contact-email')?.value || '';
        var phone = document.getElementById('contact-phone')?.value || '';
        var company = document.getElementById('contact-company')?.value || '';
        var interest = document.getElementById('contact-interest')?.value || '';
        var message = document.getElementById('contact-message')?.value || '';

        var subject = encodeURIComponent('Solicitação de Orçamento — ' + company);
        var body = encodeURIComponent(
          'Nome: ' + name + '\n' +
          'E-mail: ' + email + '\n' +
          'Telefone: ' + phone + '\n' +
          'Empresa: ' + company + '\n' +
          'Área de Interesse: ' + interest + '\n\n' +
          'Mensagem:\n' + message
        );

        window.location.href = 'mailto:vitor.cypriano@itscope.com.br?subject=' + subject + '&body=' + body;

        if (feedbackBox) {
          feedbackBox.className = 'formspree-feedback success';
          feedbackBox.textContent = '✓ Redirecionando para envio de e-mail...';
          feedbackBox.style.display = 'block';
        }
      }).finally(function() {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      });
    });
  }


  // Rastreamento GA4 de Leads via WhatsApp
  document.querySelectorAll('a[href*="wa.me"]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      if (typeof gtag === 'function') {
        gtag('event', 'generate_lead', {
          'event_category': 'Lead',
          'event_label': 'WhatsApp ' + (btn.id || btn.className || 'Link'),
          'method': 'whatsapp',
          'value': 1.0,
          'currency': 'BRL'
        });
      }
    });
  });


  // ===================================================================
  // 5. SXO & ENGAJAMENTO: Profundidade de Scroll & Tempo de Leitura (GA4)
  // ===================================================================
  var scrollCheckpoints = [25, 50, 75, 90];
  var scrollTriggered = {};

  window.addEventListener('scroll', function() {
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) return;
    var scrollPercent = Math.round((window.scrollY / docHeight) * 100);

    scrollCheckpoints.forEach(function(cp) {
      if (scrollPercent >= cp && !scrollTriggered[cp]) {
        scrollTriggered[cp] = true;
        if (typeof gtag === 'function') {
          gtag('event', 'scroll_depth', {
            'event_category': 'SXO_Engagement',
            'event_label': 'Scroll_' + cp + '%',
            'value': cp
          });
        }
      }
    });
  }, { passive: true });

  // Registro de Leitura Ativa (30s e 60s)
  setTimeout(function() {
    if (typeof gtag === 'function' && !document.hidden) {
      gtag('event', 'active_reading_30s', {
        'event_category': 'SXO_Engagement',
        'event_label': document.title
      });
    }
  }, 30000);

  setTimeout(function() {
    if (typeof gtag === 'function' && !document.hidden) {
      gtag('event', 'active_reading_60s', {
        'event_category': 'SXO_Engagement',
        'event_label': document.title
      });
    }
  }, 60000);

});