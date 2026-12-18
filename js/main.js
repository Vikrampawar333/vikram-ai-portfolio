/* ============================================================
   MAIN.JS — shared interactions across all pages
   Preloader · Cursor · Nav · Typing · Counters · Tilt
   GSAP reveals · Skill bars · Filters · Contact form
   ============================================================ */

gsap.registerPlugin(ScrollTrigger);

/* ---------- THEME TOGGLE (LIGHT / DARK) ---------- */
(() => {
  const saved = localStorage.getItem("theme") || "dark";
  document.documentElement.setAttribute("data-theme", saved);

  const btn = document.getElementById("themeToggle");
  if (!btn) return;
  const icon = btn.querySelector("i");
  const syncIcon = (theme) => {
    if (!icon) return;
    icon.className = theme === "light" ? "fa-solid fa-moon" : "fa-solid fa-sun";
  };
  syncIcon(saved);

  btn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    syncIcon(next);
  });
})();

/* ---------- PRELOADER ---------- */
window.addEventListener("load", () => {
  const pre = document.getElementById("preloader");
  if (!pre) return;
  gsap.to(pre, {
    opacity: 0,
    duration: 0.6,
    delay: 0.4,
    onComplete: () => {
      pre.style.display = "none";
      runEntrance();
    },
  });
});

/* Entrance animation after preloader */
function runEntrance() {
  const lines = document.querySelectorAll(".hero-title .line, .page-title");
  if (lines.length) {
    gsap.from(lines, {
      y: 70,
      opacity: 0,
      duration: 1,
      stagger: 0.14,
      ease: "power3.out",
    });
  }
  gsap.from(".hero-eyebrow, .hero-actions, .hero-socials, .page-sub", {
    y: 30,
    opacity: 0,
    duration: 0.9,
    stagger: 0.12,
    delay: 0.35,
    ease: "power2.out",
  });
}

/* ---------- CUSTOM CURSOR ---------- */
(function initCursor() {
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  if (!dot || !ring) return;
  if (window.matchMedia("(pointer: coarse)").matches) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  });

  (function follow() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(follow);
  })();

  const hoverables = "a, button, [data-tilt], input, textarea, select, .filter-btn";
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(hoverables)) ring.classList.add("hovering");
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest(hoverables)) ring.classList.remove("hovering");
  });
})();

/* ---------- NAVBAR ---------- */
(function initNav() {
  const navbar = document.getElementById("navbar");
  const hamburger = document.getElementById("hamburger");
  const links = document.getElementById("navLinks");

  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
  });

  if (hamburger && links) {
    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("active");
      links.classList.toggle("open");
    });
    links.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        hamburger.classList.remove("active");
        links.classList.remove("open");
      })
    );
  }
})();

/* ---------- TYPING EFFECT ---------- */
(function initTyped() {
  const el = document.getElementById("typed");
  if (!el) return;

  const words = JSON.parse(el.dataset.words || "[]");
  if (!words.length) return;

  let w = 0, c = 0, deleting = false;

  (function tick() {
    const word = words[w];
    el.textContent = word.slice(0, c);

    let delay = deleting ? 40 : 85;

    if (!deleting && c === word.length) {
      deleting = true;
      delay = 1800;
    } else if (deleting && c === 0) {
      deleting = false;
      w = (w + 1) % words.length;
      delay = 400;
    } else {
      c += deleting ? -1 : 1;
    }
    setTimeout(tick, delay);
  })();
})();

/* ---------- ANIMATED COUNTERS ---------- */
(function initCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        io.unobserve(el);

        const target = +el.dataset.count;
        const dur = 1600;
        const start = performance.now();

        (function step(now) {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
          el.textContent = Math.round(target * eased).toLocaleString();
          if (p < 1) requestAnimationFrame(step);
        })(start);
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((c) => io.observe(c));
})();

/* ---------- 3D TILT ON CARDS ---------- */
(function initTilt() {
  const cards = document.querySelectorAll("[data-tilt]");
  if (window.matchMedia("(pointer: coarse)").matches) return;

  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateX(0) rotateY(0)";
    });
  });
})();

/* ---------- SCROLL REVEALS (GSAP) ---------- */
(function initReveals() {
  // Keep all sections immediately visible while scrolling
  gsap.utils.toArray(".reveal").forEach((el) => {
    el.style.opacity = "1";
    el.style.transform = "none";
  });
})();

/* ---------- SKILL BARS ---------- */
(function initSkillBars() {
  const bars = document.querySelectorAll(".skill-bar span[data-level]");
  if (!bars.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const bar = entry.target;
        io.unobserve(bar);
        bar.style.width = bar.dataset.level + "%";
      });
    },
    { threshold: 0.4 }
  );

  bars.forEach((b) => io.observe(b));
})();

/* ---------- PROJECT FILTERS ---------- */
(function initFilters() {
  const bar = document.getElementById("filterBar");
  const grid = document.getElementById("projectsGrid");
  const empty = document.getElementById("emptyNote");
  if (!bar || !grid) return;

  bar.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;

    bar.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const filter = btn.dataset.filter;
    let visible = 0;

    grid.querySelectorAll(".project-card").forEach((card) => {
      const show = filter === "all" || card.dataset.cat === filter;
      card.classList.toggle("hide", !show);
      if (show) {
        visible++;
        gsap.fromTo(
          card,
          { opacity: 0, y: 24, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power2.out", overwrite: true }
        );
      }
    });

    if (empty) empty.hidden = visible !== 0;
  });
})();

/* ---------- CONTACT FORM (mailto fallback) ---------- */
(function initForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);

    const subject = encodeURIComponent(
      `Portfolio Inquiry: ${data.get("subject") || "Hello"}`
    );
    const body = encodeURIComponent(
      `Name: ${data.get("name")}\nEmail: ${data.get("email")}\n\nProject details:\n${data.get("message")}`
    );

    window.location.href = `mailto:hello@vikram.ai?subject=${subject}&body=${body}`;
  });
})();

/* ---------- FOOTER YEAR ---------- */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("#year").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
});

/* ---------- AI ASSISTANT CHATBOT WIDGET ---------- */
(() => {
  const fab = document.createElement("button");
  fab.className = "chat-fab";
  fab.setAttribute("aria-label", "Open AI Assistant");
  fab.innerHTML = '<i class="fa-solid fa-robot"></i>';

  const widget = document.createElement("div");
  widget.className = "chat-widget";
  widget.innerHTML = `
    <div class="chat-header">
      <div class="chat-header-info">
        <div class="chat-logo"><img src="assets/vikram.jpg" alt="Vikram Pawar" /></div>
        <div>
          <h4>Vikram Pawar Assistant</h4>
          <span><span class="chat-status-dot"></span>Online · Ask anything</span>
        </div>
      </div>
      <button class="chat-close" aria-label="Close chat"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div class="chat-messages" id="chatMessages">
      <div class="chat-msg bot">Hi! 👋 I'm Vikram's AI Assistant. How can I help you today?</div>
    </div>
    <div class="chat-quick">
      <button class="chat-chip" data-q="What services do you offer?">Services</button>
      <button class="chat-chip" data-q="Show me your projects">Projects</button>
      <button class="chat-chip" data-q="What is your tech stack?">Tech Stack</button>
      <button class="chat-chip" data-q="How can I contact or hire Vikram?">Hire / Contact</button>
    </div>
    <form class="chat-input-row" id="chatForm">
      <input type="text" id="chatInput" placeholder="Ask anything..." autocomplete="off" />
      <button type="submit" aria-label="Send"><i class="fa-solid fa-paper-plane"></i></button>
    </form>
  `;

  document.documentElement.appendChild(fab);
  document.documentElement.appendChild(widget);

  const messagesEl = widget.querySelector("#chatMessages");
  const form = widget.querySelector("#chatForm");
  const input = widget.querySelector("#chatInput");
  const closeBtn = widget.querySelector(".chat-close");

  fab.addEventListener("click", () => widget.classList.toggle("open"));
  closeBtn.addEventListener("click", () => widget.classList.remove("open"));

  let chatStage = "idle"; // idle | discovery_need | discovery_details

  const getReply = (q) => {
    const t = q.toLowerCase().trim();
    const isMarathi = (/[\u0900-\u097F]/.test(t) && /(मला|करायचे|आहे|किंमत|कसे|तुम्ही|कोण|प्रोजेक्ट|माहिती|संपर्क|हवा)/.test(t)) || /\b(marathi|mala|tumhi|kasa|kay|aahe|pahije|banvaycha|hava)\b/.test(t);
    const isHindi = !isMarathi && (/[\u0900-\u097F]/.test(t) || /\b(hindi|mujhe|mejhe|kaise|kese|kitna|kya|chahiye|chahie|banwana|banana|bana|batao|aap|kaun|bhai|sir|karna|apna|mera|hamara)\b/.test(t));

    // 1. Standalone Thanks / Closing only (won't misfire on "ok mujhe chatbot banana hai")
    if (/^(thanks|thank you|thx|ty|dhanyawad|shukriya|ok|okay|great|nice|cool|bye)[.!?\s]*$/.test(t)) {
      chatStage = "idle";
      if (isMarathi) return "धन्यवाद! 😊 तुम्हाला कधीही मदत हवी असल्यास मला विचारा किंवा तयार असाल तेव्हा <a href='#contact' style='color:var(--cyan);text-decoration:underline;'>Contact</a> वर मेसेज करा.";
      if (isHindi) return "धन्यवाद! 😊 जब भी कोई और सवाल हो, बेझिझक पूछें — या शुरू करने के लिए <a href='#contact' style='color:var(--cyan);text-decoration:underline;'>Contact</a> पर जुड़ें।";
      return "You're welcome! 😊 Feel free to ask anything else, or connect via <a href='#contact' style='color:var(--cyan);text-decoration:underline;'>Contact</a> whenever you're ready.";
    }

    // 2. Standalone Greetings
    if (/^(hi|hello|hey|hlo|hy|namaste|namaskar|good morning|good evening)[.!?\s]*$/.test(t)) {
      chatStage = "idle";
      if (isMarathi) return "नमस्कार! 👋 मी विक्रमचा AI Assistant आहे. तुम्हाला तुमच्या बिझनेससाठी काय बनवायचे आहे — <strong>AI Chatbot</strong>, <strong>Automation</strong> की <strong>Data Analysis</strong>?";
      if (isHindi) return "नमस्ते! 👋 मैं विक्रम का AI Assistant हूँ। बताइए, आप अपने बिज़नेस के लिए क्या बनवाना चाहते हैं — <strong>AI Chatbot</strong>, <strong>Automation</strong> या <strong>Data/AI System</strong>?";
      return "Hello! 👋 I'm Vikram's AI Assistant. Tell me what you're looking to build — an <strong>AI Chatbot</strong>, <strong>Workflow Automation</strong>, or <strong>Data/ML Solution</strong>?";
    }

    // 3. Explicit Contact / Hire request (always give direct contact when user explicitly asks)
    if (/(^|\b)(contact|email|phone|number|call|whatsapp me|hire|book|meeting|reach out|संपर्क)(\b|$)/.test(t) && !/(bana|banwana|build|chahiye|chahie|hava|need|want)/.test(t)) {
      chatStage = "idle";
      return "You can connect with Vikram directly:<br>📧 <strong>pawarvicky442@gmail.com</strong><br>📞 <strong>+91 9657961333</strong><br>🔗 <a href='https://linkedin.com/in/vikram-pawar333' target='_blank' style='color:var(--cyan);text-decoration:underline;'>LinkedIn</a> · <a href='https://github.com/Vikrampawar333' target='_blank' style='color:var(--cyan);text-decoration:underline;'>GitHub</a> · <a href='#contact' style='color:var(--cyan);text-decoration:underline;'>Contact Form</a>";
    }

    // 4. Multi-turn Discovery Follow-ups (when bot already asked user about their project)
    if (chatStage === "discovery_need" && !/(price|cost|kitna|vision|mission|who|about)/.test(t)) {
      chatStage = "discovery_details";
      if (isMarathi) return "छान! 👌 त्यासाठी आपण <strong>Custom LLM + RAG Pipeline</strong> वापरू शकतो, ज्यामुळे युजर्सना 24/7 अचूक उत्तरे मिळतील.<br><br>अजून एक माहिती द्या — तुमची अंदाजे <strong>Timeline</strong> काय आहे आणि सध्या तुम्ही कोणती टूल्स (उदा. Website, CRM, WhatsApp API) वापरता?";
      if (isHindi) return "बढ़िया! 👌 इसके लिए <strong>Custom LLM + RAG Architecture</strong> बेस्ट रहेगा, जिससे आपके यूज़र्स को 24/7 तेज़ और सटीक जवाब मिलेंगे।<br><br>एक आखिरी बात बताइए — आपकी <strong>Timeline</strong> क्या है और क्या आप अभी कोई <strong>CRM / Database / WhatsApp API</strong> यूज़ कर रहे हैं?";
      return "Great choice! 👌 For that use case, a <strong>Custom LLM + RAG Architecture</strong> works best so users get fast, accurate answers 24/7.<br><br>One quick detail: what is your target <strong>timeline</strong>, and do you already have a <strong>website, CRM, or database</strong> to integrate with?";
    }

    if (chatStage === "discovery_details" && !/(price|cost|kitna|vision|mission|who|about)/.test(t)) {
      chatStage = "idle";
      if (isMarathi) return "परफेक्ट! मला तुमच्या प्रोजेक्टची कल्पना समजली आहे. 🚀<br><br>आता पुढच्या स्टेपसाठी विक्रमशी थेट बोलू शकता:<br>📧 <strong>pawarvicky442@gmail.com</strong> · 📞 <strong>+91 9657961333</strong><br>किंवा <a href='#contact' style='color:var(--cyan);text-decoration:underline;'>Contact Form</a> भरा — 24 तासांत रिप्लाय मिळेल!";
      if (isHindi) return "परफेक्ट! मुझे आपकी पूरी रिक्वायरमेंट समझ आ गई है। 🚀<br><br>अब आप अपने प्रोजेक्ट के लिए विक्रम से सीधे बात कर सकते हैं:<br>📧 <strong>pawarvicky442@gmail.com</strong> · 📞 <strong>+91 9657961333</strong><br>या <a href='#contact' style='color:var(--cyan);text-decoration:underline;'>Contact Form</a> भरें — 24 घंटे में रिप्लाई मिल जाएगा!";
      return "Awesome — that gives us a clear picture! 🚀<br><br>You're all set to take the next step with Vikram:<br>📧 <strong>pawarvicky442@gmail.com</strong> · 📞 <strong>+91 9657961333</strong><br>Or submit your details in the <a href='#contact' style='color:var(--cyan);text-decoration:underline;'>Contact Form</a> (reply within 24 hrs)!";
    }

    // 5. Building a Chatbot / AI Agent / Automation (Ask discovery questions FIRST, not contact!)
    if (/(chatbot|chat bot|bot|agent|automate|automation|bana|banwana|banvaycha|need a|want a|build|make me|बनाना|बनवायचा|हवा)/.test(t)) {
      chatStage = "discovery_need";
      if (isMarathi) return "नक्कीच! विक्रम Web, Mobile App आणि WhatsApp साठी कस्टम <strong>AI Chatbots &amp; Agents</strong> बनवतात.<br><br>प्रक्रिया सुरू करण्यापूर्वी मला थोडी माहिती द्या:<br>1️⃣ हा बॉट कोणत्या <strong>Industry / Business</strong> साठी आहे?<br>2️⃣ कुठे लावायचा आहे (<strong>Website, App की WhatsApp</strong>)?<br>3️⃣ मुख्य काम काय असेल (Support, Leads, की Booking)?";
      if (isHindi) return "बिल्कुल! विक्रम Web, Mobile App और WhatsApp के लिए कस्टम <strong>AI Chatbots &amp; Agents</strong> बनाते हैं (और हम 4 स्टेप्स में डिलीवर करते हैं: Discovery → Architecture → Build → Launch)।<br><br>सही सलाह देने के लिए पहले 3 बातें बताइए:<br>1️⃣ आपका <strong>Business / Industry</strong> क्या है?<br>2️⃣ बॉट कहाँ जोड़ना है (<strong>Website, App या WhatsApp</strong>)?<br>3️⃣ मुख्य काम क्या होगा (Support, Lead Gen, या Orders)?";
      return "Sure! Vikram builds custom <strong>AI Chatbots &amp; Agents</strong> (delivered in 4 steps: Discovery → Architecture → Build → Launch).<br><br>Before we plan it, tell me a bit about your project:<br>1️⃣ What <strong>industry/business</strong> is it for?<br>2️⃣ Where do you want it (<strong>Website, Mobile App, or WhatsApp</strong>)?<br>3️⃣ What's the main goal (Support, Lead Gen, or Orders)?";
    }

    // 6. How It Works / Process / Timeline / Delivery
    if (/(how (it|you|does|this) work|how do you|pro+c+es+|steps|workflow|timeline|how long|turnaround|delivery|kaise kaam|कैसे काम|कसे काम|प्रोसेस)/.test(t)) {
      if (isMarathi) return "विक्रम 4 सोप्या स्टेप्समध्ये काम करतात:<br><strong>1. Discovery &amp; Audit</strong> – तुमच्या गरजा व डेटा समजून घेणे<br><strong>2. System Architecture</strong> – LLM/RAG/API डिझाइन<br><strong>3. Build &amp; Integrate</strong> – Web, App किंवा WhatsApp सोबत जोडणे<br><strong>4. Launch &amp; Optimize</strong> – लाइव्ह करून सपोर्ट देणे.<br><br>तुम्हाला कोणत्या प्रकारचा प्रोजेक्ट बनवायचा आहे?";
      if (isHindi) return "विक्रम 4 आसान स्टेप्स में काम करते हैं:<br><strong>1. Discovery &amp; Audit</strong> – आपकी जरूरत और डेटा समझना<br><strong>2. System Architecture</strong> – LLM/RAG/API प्लान बनाना<br><strong>3. Build &amp; Integrate</strong> – Web, App या WhatsApp से जोड़ना<br><strong>4. Launch &amp; Optimize</strong> – लाइव डिप्लॉयमेंट और सपोर्ट।<br><br>आप अपने बिज़नेस के लिए क्या बनवाना चाहते हैं?";
      return "Vikram delivers every system in <strong>4 focused steps</strong>:<br><strong>01. Discovery &amp; Audit</strong> – Mapping your goals &amp; data.<br><strong>02. System Architecture</strong> – Designing a fast, cost-effective LLM/RAG or API pipeline.<br><strong>03. Build &amp; Integrate</strong> – Python/FastAPI build integrated with your web, app, or CRM.<br><strong>04. Launch &amp; Optimize</strong> – Deployment with monitoring &amp; support.<br><br>What kind of system are you planning to build?";
    }

    // 7. Specific Project Deep-Dives
    if (/(just ask|justdial|business finder|directory)/.test(t)) {
      return "<strong>Just Ask Anything — Business Finder:</strong> Conversational AI assistant for a Justdial-style local business discovery platform (web &amp; app). Understands natural-language intent to search, filter, and recommend local businesses.";
    }
    if (/(ayurveda|maharshi|healthcare|medical|clinic)/.test(t)) {
      return "<strong>Ayurveda Maharshi — Healthcare Bot:</strong> Domain-specific Ayurvedic healthcare assistant chatbot built for web and mobile users to handle wellness queries, remedy/product guidance, and 24/7 patient support.";
    }
    if (/(milk|junction|dairy)/.test(t)) {
      return "<strong>Milk Junction — Assistant &amp; Automation:</strong> AI assistant chatbot paired with backend workflow automation for a dairy &amp; delivery business, streamlining customer orders, delivery inquiries, and daily operations.";
    }
    if (/(omni|social publisher)/.test(t)) {
      return "<strong>Omni Social Publisher:</strong> Automated cross-platform social publishing system (Python, FastAPI, LLMs, Meta/Twitter APIs) generating platform-specific captions, hashtags, and queues — boosting turnaround speed by <strong>70%</strong>.";
    }
    if (/(instasync|insta to web|instagram)/.test(t)) {
      return "<strong>InstaSync Hub:</strong> Real-time platform (Python, Meta Graph API, Webhooks, SSE, SQLite) syncing Instagram Posts, Reels, and comments to web feeds with sub-second latency and zero cloud storage costs.";
    }
    if (/(image gen|diffusion|text to image|text-to-image)/.test(t)) {
      return "<strong>Image Generation Agent:</strong> Autonomous text-to-image AI agent (Python, LangChain, Latent Diffusion, Hugging Face) with iterative prompt optimization — cutting manual revisions by <strong>60%</strong>.";
    }

    // 8. Vision & Mission
    if (/(vision|mission|goal|purpose|aim|उद्देश्य|ध्येय)/.test(t)) {
      return "<strong>Vision:</strong> Make intelligent, autonomous AI systems accessible to every growing business.<br><strong>Mission:</strong> Engineer production-ready AI agents, conversational assistants, and real-time data pipelines that deliver measurable speed, accuracy, and ROI.";
    }

    // 9. Industries Served
    if (/(industry|industries|domain|sector|field|kis field|kiske liye)/.test(t)) {
      return "Vikram has built production AI systems for <strong>Local Business Discovery</strong> (Just Ask Anything), <strong>Healthcare &amp; Ayurveda</strong> (Ayurveda Maharshi), <strong>Dairy &amp; Retail Delivery</strong> (Milk Junction), and <strong>Social &amp; Content Automation</strong> (Omni Social, InstaSync Hub).";
    }

    // 10. Experience / Years / Background
    if (/(experience|exp|years|background|how many projects|अनुभव|कितना अनुभव)/.test(t)) {
      return "Vikram brings <strong>3+ years</strong> of hands-on AI &amp; automation experience, with <strong>25+ projects delivered</strong>, <strong>40+ workflows automated</strong>, and <strong>1,000+ hours saved</strong> for clients worldwide.";
    }

    // 11. Pricing / Cost / Budget (Ask scope first before quoting!)
    if (/(price|pricing|cost|budget|charge|rate|kitna|paisa|fee|quote|किंमत|कितना|खर्च)/.test(t)) {
      chatStage = "discovery_need";
      if (isMarathi) return "प्रोजेक्टची किंमत त्याच्या फीचर्सवर अवलंबून असते (उदा. साधा FAQ Chatbot vs. पूर्ण RAG + API Automation).<br><br>अंदाज सांगण्यासाठी मला कळवा — तुम्हाला बॉट <strong>Website, App की WhatsApp</strong> साठी हवा आहे आणि त्यात कोणते फीचर्स हवेत?";
      if (isHindi) return "कीमत प्रोजेक्ट के स्कोप पर निर्भर करती है (जैसे सिंपल FAQ Chatbot vs. पूरा RAG + API Automation)।<br><br>सही अंदाज़ा बताने के लिए पहले बताइए — आपको यह किस प्लेटफॉर्म (<strong>Website, App या WhatsApp</strong>) के लिए चाहिए और क्या मुख्य फीचर्स चाहिए?";
      return "Pricing depends on your project scope (e.g., a simple FAQ bot vs. a full RAG + API automation pipeline).<br><br>To give you a better estimate, tell me: which platform is it for (<strong>Website, App, or WhatsApp</strong>) and what key features do you need?";
    }

    // 12. Data Analysis / ML / Vision AI / Pipelines
    if (/(data|analysis|analytics|ml|machine learning|pipeline|excel|pandas|power bi|sql|prediction|vision|diffusion)/.test(t)) {
      return "Vikram offers <strong>Data Analysis &amp; Insights</strong> (Python, Pandas, NumPy, SQL, Excel, Power BI), <strong>ML &amp; Predictive Modeling</strong> (Scikit-Learn, PyTorch, NLP), <strong>Vision AI</strong> (Latent Diffusion, Hugging Face), and <strong>Real-Time Pipelines</strong> (FastAPI, SSE, Webhooks).";
    }

    // 13. Services (General)
    if (/(service|services|offer|what do you do|what you do|kya karte|काय करतात|help|madad)/.test(t)) {
      return "Services on <a href='#services' style='color:var(--cyan);text-decoration:underline;'>Services</a>:<br>1) <strong>AI Chatbots &amp; Agents</strong><br>2) <strong>Workflow Automation</strong> (n8n, Make, Zapier)<br>3) <strong>RAG Knowledge Bases</strong><br>4) <strong>API &amp; Custom Integrations</strong><br>5) <strong>Vision AI &amp; Image Gen</strong><br>6) <strong>Data Analysis, ML &amp; Real-Time Pipelines</strong>.<br><br>Which one are you interested in?";
    }

    // 14. Projects (General)
    if (/\b(projects?|portfolio|case stud(y|ies)|past work|my work|built|प्रोजेक्ट)\b/.test(t)) {
      return "Featured Projects: <strong>Omni Social Publisher</strong>, <strong>Image Generation Agent</strong>, <strong>InstaSync Hub</strong>, <strong>Just Ask Anything</strong> (Business Finder), <strong>Ayurveda Maharshi</strong> (Healthcare Bot), and <strong>Milk Junction</strong> (Dairy Automation). See all on <a href='#projects' style='color:var(--cyan);text-decoration:underline;'>Projects</a>!";
    }

    // 15. Tech Stack / Tools / Skills
    if (/(tech|stack|skill|skills|tool|tools|python|langchain|n8n|make|zapier|fastapi|openai|gpt)/.test(t)) {
      return "Tech Stack: <strong>Python, FastAPI, Flask, LangChain, OpenAI API, GPT-4, Hugging Face, Diffusion Models, FAISS/Chroma, n8n, Make.com, Zapier, Meta Graph API, Webhooks, SSE, SQLite, Pandas, Scikit-Learn, Docker, Git</strong>.";
    }

    // 16. Who is Vikram / About / Location / Languages
    if (/(who|about|vikram|location|where|pune|india|remote|language|hindi|marathi|english|kaun|कौन|कोण|माहिती)/.test(t)) {
      if (isMarathi) return "<strong>विक्रम पवार</strong> हे पुण्यातील AI &amp; Automation Engineer आहेत (Remote Worldwide). ते <strong>English, हिंदी आणि मराठी</strong> मध्ये काम करतात. अधिक माहितीसाठी <a href='#about' style='color:var(--cyan);text-decoration:underline;'>About Section</a> पहा.";
      if (isHindi) return "<strong>विक्रम पवार</strong> पुणे (India) से एक AI &amp; Automation Engineer हैं जो Worldwide Remote काम करते हैं। वे <strong>English, हिंदी और मराठी</strong> बोलते हैं। पूरी जानकारी <a href='#about' style='color:var(--cyan);text-decoration:underline;'>About Section</a> में देखें।";
      return "<strong>Vikram Pawar</strong> is an AI &amp; Automation Engineer based in Pune, India (working worldwide remote). He speaks <strong>English, Hindi &amp; Marathi</strong> and specializes in Autonomous AI Agents, LLMs, and Data Systems. See <a href='#about' style='color:var(--cyan);text-decoration:underline;'>About</a>!";
    }

    if (isMarathi) return "मी तुम्हाला <strong>AI Chatbots</strong>, <strong>Projects</strong>, <strong>Services</strong>, <strong>Process</strong> किंवा <strong>Pricing</strong> बद्दल मदत करू शकतो. तुम्ही काय बनवू इच्छिता ते सांगा!";
    if (isHindi) return "मैं आपकी <strong>AI Chatbots</strong>, <strong>Projects</strong>, <strong>Services</strong>, <strong>Process</strong> या <strong>Pricing</strong> में मदद कर सकता हूँ। बताइए आप अपने बिज़नेस के लिए क्या बनवाना चाहते हैं?";
    return "I can help you explore Vikram's <strong>AI Services</strong>, <strong>Projects</strong>, <strong>Process</strong>, or plan a <strong>custom Chatbot / Automation</strong>. What would you like to build?";
  };

  const addMsg = (html, role) => {
    const div = document.createElement("div");
    div.className = `chat-msg ${role}`;
    if (role === "user") {
      div.textContent = html;
    } else {
      const mailFooter = html.includes("pawarvicky442@gmail.com")
        ? ""
        : `<div style="margin-top:8px;padding-top:6px;border-top:1px solid var(--border);font-size:0.78rem;opacity:0.9;">📧 <a href="mailto:pawarvicky442@gmail.com" style="color:var(--cyan);text-decoration:underline;">pawarvicky442@gmail.com</a> · 📞 <a href="tel:+919657961333" style="color:var(--cyan);text-decoration:underline;">+91 9657961333</a></div>`;
      div.innerHTML = html + mailFooter;
    }
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  const handleQuery = (text) => {
    if (!text.trim()) return;
    addMsg(text, "user");
    setTimeout(() => addMsg(getReply(text), "bot"), 250);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = "";
    handleQuery(val);
  });

  widget.querySelectorAll(".chat-chip").forEach((chip) => {
    chip.addEventListener("click", () => handleQuery(chip.dataset.q));
  });
})();

/* ---------- SCROLL-SPY FOR SINGLE PAGE NAV ---------- */
(() => {
  const sections = ["home", "about", "services", "projects", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if (!sections.length) return;

  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const onScroll = () => {
    const pos = window.scrollY + 140;
    let current = sections[0].id;
    sections.forEach((sec) => {
      if (pos >= sec.offsetTop) current = sec.id;
    });
    navLinks.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${current}`);
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
})();
