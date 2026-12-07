let isSending = false;
let exchangeCount = 0;

const mainStage = document.getElementById("mainStage");
const brandHomeBtn = document.getElementById("brandHomeBtn");
const homeNavBtn = document.getElementById("homeNavBtn");
const newChatBtn = document.getElementById("newChatBtn");
const handbookStatusEl = document.getElementById("handbookStatus");

const themeToggleBtn = document.getElementById("themeToggleBtn");
const moonIcon = document.getElementById("moonIcon");
const sunIcon = document.getElementById("sunIcon");

const openTopicsBtn = document.getElementById("openTopicsBtn");
const topicsModal = document.getElementById("topicsModal");
const closeTopicsBtn = document.getElementById("closeTopicsBtn");
const topicSearchInput = document.getElementById("topicSearchInput");
const modalItems = document.querySelectorAll(".modal-item");

const historyToggleBtn = document.getElementById("historyToggleBtn");
const historyCountBadge = document.getElementById("historyCountBadge");
const historyPopover = document.getElementById("historyPopover");
const historyList = document.getElementById("historyList");

const whatItDoesBtn = document.getElementById("whatItDoesBtn");
const whatItDoesPopover = document.getElementById("whatItDoesPopover");
const techStackBtn = document.getElementById("techStackBtn");
const techStackPopover = document.getElementById("techStackPopover");
const whyMadeBtn = document.getElementById("whyMadeBtn");
const whyMadePopover = document.getElementById("whyMadePopover");

const feedScroll = document.getElementById("feedScroll");
const scrollBottomBtn = document.getElementById("scrollBottomBtn");
const welcomeView = document.getElementById("welcomeView");
const greetingLine = document.getElementById("greetingLine");
const threadView = document.getElementById("threadView");

const askForm = document.getElementById("askForm");
const faqToggleBtn = document.getElementById("faqToggleBtn");
const faqPopover = document.getElementById("faqPopover");
const faqItems = document.querySelectorAll(".faq-item");
const questionInput = document.getElementById("questionInput");
const sendBtn = document.getElementById("sendBtn");

function initGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) greetingLine.textContent = "Good morning";
  else if (hour < 17) greetingLine.textContent = "Good afternoon";
  else greetingLine.textContent = "Good evening";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("clario_theme", theme);
  const isDark = theme === "dark";
  moonIcon.classList.toggle("hidden", isDark);
  sunIcon.classList.toggle("hidden", !isDark);
}

themeToggleBtn.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  applyTheme(current === "dark" ? "light" : "dark");
});

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatAnswerHtml(rawText) {
  const escaped = escapeHtml(rawText);
  const lines = escaped.split(/\r?\n/);
  const parts = [];
  let listType = null;

  const closeList = () => {
    if (listType) {
      parts.push(`</${listType}>`);
      listType = null;
    }
  };

  const formatInline = (line) =>
    line
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+?)`/g, "<code>$1</code>");

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    const boldHeading = trimmed.match(/^\*\*(.+?)\*\*$/);
    const mdHeading = trimmed.match(/^#{1,3}\s+(.+)$/);
    if (boldHeading || mdHeading) {
      closeList();
      const title = (boldHeading ? boldHeading[1] : mdHeading[1]).replace(/\*\*/g, "");
      parts.push(`<div class="answer-topic">${title}</div>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      if (listType !== "ul") {
        closeList();
        parts.push("<ul>");
        listType = "ul";
      }
      parts.push(`<li>${formatInline(trimmed.replace(/^[-*]\s+/, ""))}</li>`);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      if (listType !== "ol") {
        closeList();
        parts.push("<ol>");
        listType = "ol";
      }
      parts.push(`<li>${formatInline(trimmed.replace(/^\d+\.\s+/, ""))}</li>`);
      continue;
    }

    closeList();
    parts.push(`<p>${formatInline(trimmed)}</p>`);
  }

  closeList();
  return parts.join("") || `<p>${escaped}</p>`;
}

function scrollToBottom() {
  feedScroll.scrollTo({ top: feedScroll.scrollHeight, behavior: "smooth" });
}

feedScroll.addEventListener("scroll", () => {
  if (mainStage.classList.contains("is-welcome")) {
    scrollBottomBtn.classList.add("hidden");
    return;
  }
  const gap = feedScroll.scrollHeight - feedScroll.scrollTop - feedScroll.clientHeight;
  scrollBottomBtn.classList.toggle("hidden", gap < 120);
});

scrollBottomBtn.addEventListener("click", scrollToBottom);

function openTopicsModal() {
  topicsModal.classList.remove("hidden");
  topicSearchInput.value = "";
  modalItems.forEach((item) => item.classList.remove("hidden"));
  setTimeout(() => topicSearchInput.focus(), 20);
}

function closeTopicsModal() {
  topicsModal.classList.add("hidden");
}

openTopicsBtn.addEventListener("click", openTopicsModal);
closeTopicsBtn.addEventListener("click", closeTopicsModal);
topicsModal.addEventListener("click", (e) => {
  if (e.target === topicsModal) closeTopicsModal();
});

topicSearchInput.addEventListener("input", () => {
  const term = topicSearchInput.value.trim().toLowerCase();
  modalItems.forEach((item) => {
    const text = item.textContent.toLowerCase();
    item.classList.toggle("hidden", !text.includes(term));
  });
});

modalItems.forEach((item) => {
  item.addEventListener("click", () => {
    closeTopicsModal();
    askQuestion(item.dataset.q);
  });
});

const sidePopovers = [
  { btn: historyToggleBtn, menu: historyPopover },
  { btn: whatItDoesBtn, menu: whatItDoesPopover },
  { btn: techStackBtn, menu: techStackPopover },
  { btn: whyMadeBtn, menu: whyMadePopover },
];

function closeAllSidePopovers(exceptMenu = null) {
  sidePopovers.forEach(({ btn, menu }) => {
    if (menu !== exceptMenu) {
      menu.classList.add("hidden");
      btn.setAttribute("aria-expanded", "false");
    }
  });
}

function toggleSidePopover(btn, menu) {
  const willOpen = menu.classList.contains("hidden");
  closeAllSidePopovers(menu);
  toggleFaqPopover(false);
  menu.classList.toggle("hidden", !willOpen);
  btn.setAttribute("aria-expanded", String(willOpen));
}

function toggleFaqPopover(forceOpen) {
  const shouldOpen =
    typeof forceOpen === "boolean"
      ? forceOpen
      : faqPopover.classList.contains("hidden");
  if (shouldOpen) closeAllSidePopovers();
  faqPopover.classList.toggle("hidden", !shouldOpen);
  faqToggleBtn.setAttribute("aria-expanded", String(shouldOpen));
}

faqToggleBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  toggleFaqPopover();
});

faqItems.forEach((item) => {
  item.addEventListener("click", () => {
    toggleFaqPopover(false);
    askQuestion(item.dataset.q);
  });
});

sidePopovers.forEach(({ btn, menu }) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleSidePopover(btn, menu);
  });
});

document.addEventListener("click", (e) => {
  const clickedInsideSide = sidePopovers.some(
    ({ btn, menu }) => menu.contains(e.target) || btn.contains(e.target)
  );
  if (!clickedInsideSide) {
    closeAllSidePopovers();
  }
  if (!faqPopover.contains(e.target) && !faqToggleBtn.contains(e.target)) {
    toggleFaqPopover(false);
  }
});

function addToHistory(question, exchangeId) {
  exchangeCount += 1;
  historyCountBadge.textContent = String(exchangeCount);
  historyCountBadge.classList.remove("hidden");
  historyToggleBtn.disabled = false;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "popover-item";
  btn.textContent = question;
  btn.title = question;
  btn.addEventListener("click", () => {
    historyPopover.classList.add("hidden");
    const target = document.getElementById(exchangeId);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  historyList.appendChild(btn);
}

function enterChatMode() {
  mainStage.classList.remove("is-welcome");
  welcomeView.classList.add("hidden");
  homeNavBtn.classList.remove("active");
}

function createExchange(question) {
  enterChatMode();

  const id = `qa-${exchangeCount + 1}`;
  const wrapper = document.createElement("article");
  wrapper.id = id;
  wrapper.className = "qa-exchange";

  const qRow = document.createElement("div");
  qRow.className = "question-chip-row";
  const qPill = document.createElement("div");
  qPill.className = "question-pill";
  qPill.textContent = question;
  qRow.appendChild(qPill);

  const aCard = document.createElement("div");
  aCard.className = "answer-card";
  aCard.innerHTML = `
    <div class="answer-head">
      <span class="answer-author"><span class="author-badge">C</span>Clario</span>
      <span>Searching handbook</span>
    </div>
    <div class="loading-state">
      <span>Finding the exact policy details</span>
      <span class="pulse-dots"><i></i><i></i><i></i></span>
    </div>
  `;

  wrapper.appendChild(qRow);
  wrapper.appendChild(aCard);
  threadView.appendChild(wrapper);
  addToHistory(question, id);
  scrollToBottom();
  return aCard;
}

function populateAnswerCard(card, answerText, sources, isError = false) {
  card.innerHTML = "";
  if (isError) {
    card.classList.add("error");
    const msg = document.createElement("div");
    msg.className = "answer-body";
    msg.textContent = answerText;
    card.appendChild(msg);
    scrollToBottom();
    return;
  }

  const head = document.createElement("div");
  head.className = "answer-head";
  head.innerHTML =
    '<span class="answer-author"><span class="author-badge">C</span>Clario</span><span>Policy Answer</span>';
  card.appendChild(head);

  const body = document.createElement("div");
  body.className = "answer-body";
  body.innerHTML = formatAnswerHtml(answerText);
  card.appendChild(body);

  let refBox = null;
  if (sources && sources.length > 0) {
    refBox = document.createElement("div");
    refBox.className = "ref-box hidden";
    sources.forEach((src) => {
      const item = document.createElement("div");
      item.className = "ref-item";
      const label = document.createElement("strong");
      label.textContent = `Handbook Reference ${src.index}`;
      const text = document.createElement("div");
      text.textContent = src.content;
      item.appendChild(label);
      item.appendChild(text);
      refBox.appendChild(item);
    });
  }

  const foot = document.createElement("div");
  foot.className = "answer-foot";

  const verified = document.createElement("span");
  verified.className = "verified-label";
  verified.textContent = "Verified from Company Handbook";

  const tools = document.createElement("div");
  tools.className = "card-tools";

  const helpfulBtn = document.createElement("button");
  helpfulBtn.type = "button";
  helpfulBtn.className = "card-tool";
  helpfulBtn.textContent = "Helpful";
  helpfulBtn.addEventListener("click", () => {
    const liked = helpfulBtn.classList.toggle("liked");
    helpfulBtn.textContent = liked ? "Helpful (Yes)" : "Helpful";
  });
  tools.appendChild(helpfulBtn);

  if (refBox) {
    const refBtn = document.createElement("button");
    refBtn.type = "button";
    refBtn.className = "card-tool";
    refBtn.textContent = `Sources (${sources.length})`;
    refBtn.addEventListener("click", () => refBox.classList.toggle("hidden"));
    tools.appendChild(refBtn);
  }

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "card-tool";
  copyBtn.textContent = "Copy";
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(answerText);
      copyBtn.textContent = "Copied";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1400);
    } catch (_) {}
  });
  tools.appendChild(copyBtn);

  foot.appendChild(verified);
  foot.appendChild(tools);
  card.appendChild(foot);

  if (refBox) card.appendChild(refBox);
  scrollToBottom();
}

async function askQuestion(raw) {
  const question = raw.trim();
  if (!question || isSending) return;

  isSending = true;
  sendBtn.disabled = true;
  questionInput.value = "";
  questionInput.style.height = "auto";

  const answerCard = createExchange(question);

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    const data = await res.json();

    if (!res.ok) {
      populateAnswerCard(
        answerCard,
        data.error || "Unable to find an answer right now.",
        [],
        true
      );
      return;
    }

    populateAnswerCard(answerCard, data.answer, data.sources || [], false);
  } catch (_) {
    populateAnswerCard(
      answerCard,
      "Unable to reach the helpdesk right now. Please try again in a moment.",
      [],
      true
    );
  } finally {
    isSending = false;
    sendBtn.disabled = false;
    questionInput.focus();
  }
}

function resetChat(e) {
  if (e) e.preventDefault();
  exchangeCount = 0;
  threadView.innerHTML = "";
  historyList.innerHTML = "";
  historyCountBadge.textContent = "0";
  historyCountBadge.classList.add("hidden");
  historyToggleBtn.disabled = true;
  closeAllSidePopovers();
  toggleFaqPopover(false);
  mainStage.classList.add("is-welcome");
  welcomeView.classList.remove("hidden");
  homeNavBtn.classList.add("active");
  scrollBottomBtn.classList.add("hidden");
  questionInput.focus();
}

askForm.addEventListener("submit", (e) => {
  e.preventDefault();
  toggleFaqPopover(false);
  askQuestion(questionInput.value);
});

questionInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    toggleFaqPopover(false);
    askQuestion(questionInput.value);
  }
});

questionInput.addEventListener("input", () => {
  questionInput.style.height = "auto";
  questionInput.style.height = `${Math.min(questionInput.scrollHeight, 130)}px`;
});

newChatBtn.addEventListener("click", resetChat);
homeNavBtn.addEventListener("click", resetChat);
brandHomeBtn.addEventListener("click", resetChat);

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (topicsModal.classList.contains("hidden")) openTopicsModal();
    else closeTopicsModal();
  } else if (e.key === "Escape") {
    closeTopicsModal();
    closeAllSidePopovers();
    toggleFaqPopover(false);
  }
});

async function loadStatus() {
  try {
    const res = await fetch("/api/status");
    const data = await res.json();
    if (data.handbook_title) {
      handbookStatusEl.textContent = `${data.handbook_title} • Ready to answer`;
    }
  } catch (_) {}
}

initGreeting();
applyTheme(localStorage.getItem("clario_theme") || "dark");
loadStatus();
