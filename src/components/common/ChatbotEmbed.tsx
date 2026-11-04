import React, { useEffect, useState, useMemo, useRef } from 'react';
import { getExperimentById } from '../../experiments';
import { MathFormula } from './MathFormula';

interface ChatbotEmbedProps {
  activeExperiment: string;
  theme: 'light' | 'dark';
  isAdmin?: boolean;
}

interface QuickPrompt {
  id: string;
  label: string;
  query: string;
  answer: string;
}

/**
 * Parses inline formatting:
 * - $...$ for inline KaTeX math
 * - **bold** for bold text
 * - *italic* for italic text
 * Uses platform CSS variables to ensure high contrast in both light & dark themes.
 */
function renderInlineContent(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const mathParts = text.split(/(\$[^\$]+\$)/g);

  mathParts.forEach((part, pIdx) => {
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      const tex = part.slice(1, -1);
      nodes.push(
        <MathFormula
          key={`math-${pIdx}`}
          tex={tex}
          style={{ padding: '0 3px', color: 'var(--accent, #0284c7)', fontWeight: 600 }}
        />
      );
    } else {
      const boldParts = part.split(/(\*\*[^\*]+\*\*)/g);
      boldParts.forEach((bPart, bIdx) => {
        if (bPart.startsWith('**') && bPart.endsWith('**') && bPart.length >= 4) {
          const boldText = bPart.slice(2, -2);
          nodes.push(
            <strong
              key={`b-${pIdx}-${bIdx}`}
              style={{ fontWeight: 700, color: 'var(--text-primary, #111827)' }}
            >
              {boldText}
            </strong>
          );
        } else {
          const italicParts = bPart.split(/(\*[^\*]+\*)/g);
          italicParts.forEach((iPart, iIdx) => {
            if (iPart.startsWith('*') && iPart.endsWith('*') && iPart.length >= 2) {
              const italicText = iPart.slice(1, -1);
              nodes.push(
                <em
                  key={`em-${pIdx}-${bIdx}-${iIdx}`}
                  style={{ fontStyle: 'italic', color: 'var(--text-secondary, #374151)' }}
                >
                  {italicText}
                </em>
              );
            } else if (iPart) {
              nodes.push(iPart);
            }
          });
        }
      });
    }
  });

  return nodes;
}

/**
 * Clean, platform-aligned bot message renderer.
 * Formats KaTeX formulas and clean bullet lists.
 */
function FormattedBotMessage({ text }: { text: string }) {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let currentBullets: React.ReactNode[] = [];

  const flushBullets = (key: string) => {
    if (currentBullets.length > 0) {
      elements.push(
        <ul
          key={key}
          style={{
            margin: '6px 0 10px',
            paddingLeft: 0,
            listStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {currentBullets}
        </ul>
      );
      currentBullets = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();

    if (!line) {
      flushBullets(`bullets-${idx}`);
      return;
    }

    // Check for display math $$...$$
    if (line.startsWith('$$') && line.endsWith('$$') && line.length > 4) {
      flushBullets(`bullets-${idx}`);
      const tex = line.slice(2, -2);
      elements.push(
        <div
          key={`display-math-${idx}`}
          style={{
            margin: '8px 0',
            padding: '8px 12px',
            borderRadius: 8,
            background: 'var(--bg-inset, #f4f5f7)',
            border: '1px solid var(--border, #e5e7eb)',
            overflowX: 'auto',
            textAlign: 'center',
          }}
        >
          <MathFormula tex={tex} display={true} />
        </div>
      );
      return;
    }

    // Check for bullet items (starts with •, -, or * )
    if (line.startsWith('•') || line.startsWith('-') || line.startsWith('* ')) {
      const bulletContent = line.replace(/^[•\-\*]\s*/, '');
      currentBullets.push(
        <li
          key={`li-${idx}`}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            lineHeight: 1.5,
          }}
        >
          <span
            style={{
              color: 'var(--accent, #0284c7)',
              fontSize: '0.8rem',
              lineHeight: '1.4',
              userSelect: 'none',
              marginTop: 2,
            }}
          >
            ▸
          </span>
          <div style={{ flex: 1, color: 'var(--text-secondary, #374151)' }}>
            {renderInlineContent(bulletContent)}
          </div>
        </li>
      );
      return;
    }

    flushBullets(`bullets-${idx}`);

    // Check for heading lines (e.g. **Summary:** or **Instruments & Apparatus:**)
    if (line.startsWith('**') && (line.endsWith(':**') || line.endsWith('**') || line.endsWith(':'))) {
      const title = line.replace(/^\*\*/, '').replace(/:?\*\*$/, '').replace(/:$/, '');
      elements.push(
        <div
          key={`heading-${idx}`}
          style={{
            fontSize: '0.9rem',
            fontWeight: 700,
            color: 'var(--text-primary, #111827)',
            margin: idx === 0 ? '0 0 8px' : '12px 0 6px',
            borderBottom: '1px solid var(--border, #e5e7eb)',
            paddingBottom: 4,
          }}
        >
          {title}
        </div>
      );
      return;
    }

    // Normal paragraph
    elements.push(
      <p
        key={`p-${idx}`}
        style={{
          margin: '0 0 6px',
          lineHeight: 1.55,
          color: 'var(--text-secondary, #374151)',
        }}
      >
        {renderInlineContent(line)}
      </p>
    );
  });

  flushBullets('bullets-final');

  return <div>{elements}</div>;
}

export const ChatbotEmbed: React.FC<ChatbotEmbedProps> = ({
  activeExperiment,
  theme,
  isAdmin = false,
}) => {
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [userQuery, setUserQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'bot'; text: string }>>([]);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const platformUrl = import.meta.env.VITE_CHATBOT_PLATFORM_URL || 'https://anyconcept.pages.dev/#/login';
  const embedUrl = import.meta.env.VITE_CHATBOT_EMBED_URL || 'https://anyconcept.pages.dev/embed.js';

  // Compute dynamic context based on active experiment
  const context = useMemo(() => {
    const defaultSubject = import.meta.env.VITE_CHATBOT_DEFAULT_SUBJECT || 'Chemistry';
    const defaultTopic = import.meta.env.VITE_CHATBOT_DEFAULT_TOPIC || 'Laboratory Experiment';
    const defaultTitle = import.meta.env.VITE_CHATBOT_DEFAULT_TITLE || 'VirtualVigyan Lab AI';

    if (activeExperiment === 'titration') {
      return {
        subject: 'Chemistry',
        topic: 'Acid-Base Titration (HCl + NaOH)',
        botTitle: 'Lab AI — Titration',
      };
    }

    if (activeExperiment === 'conservation' || activeExperiment === 'conservation-vr') {
      return {
        subject: 'Chemistry',
        topic: 'Law of Conservation of Mass',
        botTitle: 'Lab AI — Conservation of Mass',
      };
    }

    const exp = getExperimentById(activeExperiment);
    if (exp) {
      return {
        subject: exp.subject || 'Chemistry',
        topic: exp.title,
        botTitle: `Lab AI — ${exp.title}`,
      };
    }

    return {
      subject: defaultSubject,
      topic: defaultTopic,
      botTitle: defaultTitle,
    };
  }, [activeExperiment]);

  // Synchronize or initialize the embed script element strictly for Admins
  useEffect(() => {
    if (!isAdmin) {
      const existing = document.getElementById('anyconcept-chatbot-script');
      if (existing) {
        existing.remove();
      }
      return;
    }

    let script = document.getElementById('anyconcept-chatbot-script') as HTMLScriptElement | null;

    if (!script) {
      script = document.createElement('script');
      script.id = 'anyconcept-chatbot-script';
      script.src = embedUrl;
      script.async = true;
      document.body.appendChild(script);
    } else if (script.src !== embedUrl && !script.src.endsWith(embedUrl)) {
      script.src = embedUrl;
    }

    script.setAttribute('data-subject', context.subject);
    script.setAttribute('data-topic', context.topic);
    script.setAttribute('data-bot-title', context.botTitle);
    script.setAttribute('data-position', 'bottom-right');
    script.setAttribute('data-theme', theme);

    try {
      window.dispatchEvent(
        new CustomEvent('chatbot:context-changed', {
          detail: {
            subject: context.subject,
            topic: context.topic,
            botTitle: context.botTitle,
            position: 'bottom-right',
            theme,
            platformUrl,
          },
        })
      );
    } catch {
      // Event fallback
    }
  }, [isAdmin, embedUrl, platformUrl, context, theme]);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    if (chatHistory.length > 0) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isGenerating]);

  // 3 Curated Prompts dynamically adapted to the active experiment with clean LaTeX
  const quickPrompts: QuickPrompt[] = useMemo(() => {
    const exp = getExperimentById(activeExperiment);
    const expTitle = exp?.title || (
      activeExperiment === 'titration'
        ? 'Acid-Base Titration'
        : activeExperiment.includes('conservation')
        ? 'Conservation of Mass'
        : 'this experiment'
    );

    // 1. Summarize Prompt
    let summaryAnswer = `**Summary of ${expTitle}**\n\n• **Core Principle:** Follow the scientific method to test chemical hypotheses with real-time stoichiometric simulation.\n• **Procedure:** Assemble apparatus from the toolbox, introduce reagents in sequence, and observe phase and color changes.\n• **Objective:** Record precise readings and verify the theoretical laws of ${context.subject}.`;

    if (activeExperiment === 'titration') {
      summaryAnswer = `**Summary of Acid-Base Titration**\n\n• **Goal:** Determine the unknown concentration of $\\text{NaOH}$ using standardized $0.1\\text{ M HCl}$.\n• **Reaction:**\n$$\\text{HCl}(aq) + \\text{NaOH}(aq) \\rightarrow \\text{NaCl}(aq) + \\text{H}_2\\text{O}(l)$$\n• **Endpoint:** Neutralization occurs when one single drop turns the solution from colorless to a faint, persistent pink.\n• **Formula:**\n$$M_1 V_1 = M_2 V_2$$`;
    } else if (activeExperiment.includes('conservation')) {
      summaryAnswer = `**Summary of Law of Conservation of Mass**\n\n• **Goal:** Prove that matter is neither created nor destroyed in a chemical reaction.\n• **Reaction:**\n$$\\text{BaCl}_2(aq) + \\text{Na}_2\\text{SO}_4(aq) \\rightarrow \\text{BaSO}_4(s)\\downarrow + 2\\text{NaCl}(aq)$$\n• **Observation:** Mixing inside a sealed flask forms an insoluble white precipitate ($\\text{BaSO}_4$), while the total mass reading remains strictly identical ($m_1 = m_2$).`;
    } else if (activeExperiment === 'viscosity-ostwald') {
      summaryAnswer = `**Summary of Viscosity Determination (Ostwald's Viscometer)**\n\n• **Goal:** Measure the coefficient of viscosity of an organic liquid relative to distilled water.\n• **Principle:** Poiseuille's law governing the flow time of a liquid volume through a uniform capillary tube.\n• **Equation:**\n$$\\eta_A = \\frac{t_A \\cdot d_A}{t_W \\cdot d_W} \\cdot \\eta_W$$\n• **Variables:** $t_A, t_W$ are efflux times; $d_A, d_W$ are fluid densities; $\\eta_W$ is water viscosity.`;
    } else if (activeExperiment === 'zinc-acid-reaction') {
      summaryAnswer = `**Summary of Zinc + Acid Reaction**\n\n• **Goal:** Observe single displacement reaction and evolution of flammable hydrogen gas.\n• **Reaction:**\n$$\\text{Zn}(s) + 2\\text{HCl}(aq) \\rightarrow \\text{ZnCl}_2(aq) + \\text{H}_2(g)\\uparrow$$\n• **Observations:** Vigorous effervescence, rise in temperature (exothermic), and pop-sound gas confirmation.`;
    } else if (exp?.description) {
      summaryAnswer = `**Summary of ${exp.title}**\n\n• **Overview:** ${exp.description}\n• **Subject & Chapter:** ${exp.subject} • ${exp.chapter || exp.subtitle || ''}\n• **Target Outcome:** Perform the guided laboratory steps and record observation values for score grading.`;
    }

    // 2. Chemical/Reagent Prompt ("Why xyz chemical?")
    let chemLabel = 'Why is this chemical used?';
    let chemQuery = `Why are these specific chemicals used in ${expTitle}?`;
    let chemAnswer = `In **${expTitle}**, each reagent is chosen to produce a clear, quantifiable observation without hazardous side-reactions.`;

    if (activeExperiment === 'titration') {
      chemLabel = 'Why phenolphthalein indicator?';
      chemQuery = 'Why is phenolphthalein indicator used instead of methyl orange?';
      chemAnswer = `**Role of Phenolphthalein Indicator**\n\n• **Transition Range:** Phenolphthalein transitions sharply between $\\text{pH } 8.2$ and $10.0$ (colorless in acid, pale pink in basic solution).\n• **Equivalence Point Surge:** For a strong acid ($\\text{HCl}$) titrated with a strong base ($\\text{NaOH}$), the steep vertical equivalence pH surge lies in the $\\text{pH } 4 - 10$ range.\n• **Endpoint Precision:** 1 single drop of $\\text{NaOH}$ at the stoichiometric equivalence point trips the indicator into its pink conjugate form.`;
    } else if (activeExperiment.includes('conservation')) {
      chemLabel = 'Why BaCl₂ & Na₂SO₄?';
      chemQuery = 'Why are Barium Chloride (BaCl₂) and Sodium Sulfate (Na₂SO₄) used?';
      chemAnswer = `**Role of Barium Chloride & Sodium Sulfate**\n\n• **Instant Precipitation:** $\\text{BaCl}_2$ and $\\text{Na}_2\\text{SO}_4$ undergo an instantaneous double-displacement reaction to form an insoluble white precipitate of Barium Sulfate ($\\text{BaSO}_4$):\n$$\\text{BaCl}_2(aq) + \\text{Na}_2\\text{SO}_4(aq) \\rightarrow \\text{BaSO}_4(s)\\downarrow + 2\\text{NaCl}(aq)$$\n• **Closed Mass Verification:** Because no volatile gases evolve, it provides visible proof of reaction while strictly maintaining closed-system mass conservation.`;
    } else if (activeExperiment === 'viscosity-ostwald') {
      chemLabel = 'Why measure water flow time first?';
      chemQuery = 'Why is distilled water used as the reference liquid before the test sample?';
      chemAnswer = `**Role of Reference Liquid (Distilled Water)**\n\n• **Standard Calibration:** Distilled water has precisely known, standardized viscosity ($\\eta_W$) and density ($d_W$) values at room temperature.\n• **Apparatus Factor Elimination:** By measuring the efflux time of water ($t_W$) through the capillary first, apparatus constants (capillary radius $r$ and length $l$) cancel out in Ostwald's relative formula:\n$$\\eta_A = \\frac{t_A \\cdot d_A}{t_W \\cdot d_W} \\cdot \\eta_W$$`;
    } else if (activeExperiment === 'zinc-acid-reaction') {
      chemLabel = 'Why does zinc react with acid?';
      chemQuery = 'Why does zinc liberate hydrogen gas when reacted with acid?';
      chemAnswer = `**Electrochemistry of Zinc Displacement**\n\n• **Reactivity Series:** Zinc is higher than hydrogen in the electrochemical reactivity series ($E^\\circ = -0.76\\text{ V}$).\n• **Electron Transfer:** Zinc has a strong oxidation potential and readily reduces $\\text{H}^+$ ions to $\\text{H}_2$ gas while oxidizing to $\\text{Zn}^{2+}$ ions:\n$$\\text{Zn}(s) + 2\\text{H}^+(aq) \\rightarrow \\text{Zn}^{2+}(aq) + \\text{H}_2(g)\\uparrow$$`;
    } else if (exp?.apparatus) {
      const reagent = exp.apparatus.find(a => 
        a.label.toLowerCase().includes('solution') || 
        a.label.toLowerCase().includes('acid') || 
        a.label.toLowerCase().includes('sample')
      )?.label || 'the primary chemical';
      chemLabel = `Why is ${reagent.split(' ')[0]} used?`;
      chemQuery = `Why is ${reagent} used in ${expTitle}?`;
      chemAnswer = `**Role of ${reagent}**\n\n• **Active Reagent:** ${reagent} provides the active chemical species required for this reaction.\n• **Observation:** Its concentration and chemical behavior allow direct measurement of the theoretical phenomenon.`;
    }

    // 3. Common Viva & Precautions Prompt
    let vivaLabel = 'Key viva questions & tips';
    let vivaQuery = `What are the key viva questions and precautions for ${expTitle}?`;
    let vivaAnswer = `**Key Viva Questions & Lab Precautions for ${expTitle}**\n\n• **Meniscus Reading:** Always read transparent solutions at the lower meniscus and dark solutions at the upper meniscus.\n• **Air Bubbles:** Ensure the apparatus nozzle or capillary is completely free of air pockets before starting.\n• **Safety:** Always wear virtual safety goggles and handle concentrated reagents with care.`;

    if (exp?.viva?.questions && exp.viva.questions.length > 0) {
      const q1 = exp.viva.questions[0];
      const q2 = exp.viva.questions[1] || exp.viva.questions[0];
      vivaAnswer = `**Top Viva Questions for ${expTitle}**\n\n• **Q:** ${q1.question}\n  **Ans:** ${q1.explanation || q1.options[q1.correctIndex]}\n\n• **Q:** ${q2.question}\n  **Ans:** ${q2.explanation || q2.options[q2.correctIndex]}`;
    }

    return [
      {
        id: 'prompt-summary',
        label: 'Summarize the experiment',
        query: `Summarize the experiment: ${expTitle}`,
        answer: summaryAnswer,
      },
      {
        id: 'prompt-chemical',
        label: chemLabel,
        query: chemQuery,
        answer: chemAnswer,
      },
      {
        id: 'prompt-viva',
        label: vivaLabel,
        query: vivaQuery,
        answer: vivaAnswer,
      },
    ];
  }, [activeExperiment, context.subject]);

  // Provider & API Key management
  const [apiKey, setApiKey] = useState<string>(() => {
    return (
      localStorage.getItem('vv_ai_key') ||
      localStorage.getItem('gemini_api_key') ||
      localStorage.getItem('groq_api_key') ||
      import.meta.env.VITE_GEMINI_API_KEY ||
      import.meta.env.VITE_GROQ_API_KEY ||
      import.meta.env.VITE_OPENROUTER_API_KEY ||
      import.meta.env.VITE_CHATBOT_API_KEY ||
      ''
    );
  });

  const [provider, setProvider] = useState<'gemini' | 'groq' | 'openrouter'>(() => {
    const saved = localStorage.getItem('vv_ai_provider');
    if (saved === 'groq' || saved === 'openrouter' || saved === 'gemini') return saved;
    if (import.meta.env.VITE_GROQ_API_KEY) return 'groq';
    if (import.meta.env.VITE_OPENROUTER_API_KEY) return 'openrouter';
    return 'gemini';
  });

  const [showSettings, setShowSettings] = useState(false);
  const [keyInput, setKeyInput] = useState(apiKey);
  const [settingsFeedback, setSettingsFeedback] = useState('');

  const activeModelDisplay = useMemo(() => {
    if (!apiKey) return 'Offline Lab Engine';
    if (provider === 'gemini') return 'Gemini 2.0 Flash';
    if (provider === 'groq') return 'Groq (Llama 3.3)';
    return 'OpenRouter';
  }, [apiKey, provider]);

  const handleSaveSettings = () => {
    const trimmed = keyInput.trim();
    setApiKey(trimmed);
    localStorage.setItem('vv_ai_key', trimmed);
    localStorage.setItem('vv_ai_provider', provider);
    setSettingsFeedback('Key saved successfully! Live LLM active.');
    setTimeout(() => {
      setSettingsFeedback('');
      setShowSettings(false);
    }, 1200);
  };

  const handleClearKey = () => {
    setKeyInput('');
    setApiKey('');
    localStorage.removeItem('vv_ai_key');
    setSettingsFeedback('Key cleared. Switched to offline engine.');
    setTimeout(() => setSettingsFeedback(''), 1500);
  };

  /**
   * Calls Real LLM (Google Gemini / Groq / OpenRouter) with full laboratory context
   */
  const callLiveLLM = async (query: string): Promise<string> => {
    const exp = getExperimentById(activeExperiment);
    const expTitle = exp?.title || (
      activeExperiment === 'titration'
        ? 'Acid-Base Titration'
        : activeExperiment.includes('conservation')
        ? 'Law of Conservation of Mass'
        : context.topic
    );

    const apparatusList = exp?.apparatus?.map(a => a.label).join(', ') || 'Standard laboratory apparatus';
    const stepsList = exp?.steps?.map((s, idx) => `${idx + 1}. ${s.label}: ${s.instruction}`).join('\n') || '';

    const systemPrompt = `You are VirtualVigyan's Chemistry Laboratory AI Assistant, helping students with virtual and practical lab questions.
Active Experiment: ${expTitle} (${context.subject}).
Available Lab Apparatus: ${apparatusList}.
Standard Procedure:
${stepsList}

Instructions:
1. Provide accurate, clear, and educational responses explaining the underlying chemistry or physical principles.
2. Use LaTeX syntax for chemical formulas and math: inline with $...$ (e.g. $\\text{HCl}$, $\\text{BaSO}_4\\downarrow$, $\\eta_A$), and block formulas with $$...$$.
3. Use bold headers and clean bullet lists (starting with •) for structured answers.
4. Keep answers concise, direct, and free of conversational fluff.`;

    // 1. Google Gemini
    if (provider === 'gemini') {
      const models = ['gemini-2.0-flash', 'gemini-1.5-flash'];
      let lastErrText = '';

      for (const model of models) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`;
          const contents = [
            ...chatHistory.slice(-6).map((m) => ({
              role: m.sender === 'user' ? 'user' : 'model',
              parts: [{ text: m.text }],
            })),
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nStudent Doubt/Question: ${query}` }],
            },
          ];

          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents,
              generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 900,
              },
            }),
          });

          if (res.ok) {
            const data = await res.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) return text.trim();
          } else {
            const errData = await res.json().catch(() => null);
            lastErrText = errData?.error?.message || `HTTP ${res.status}: ${res.statusText}`;
            if (res.status !== 404) break;
          }
        } catch (err: unknown) {
          lastErrText = err instanceof Error ? err.message : String(err);
        }
      }
      throw new Error(`Google Gemini Error: ${lastErrText}`);
    }

    // 2. Groq (Llama 3.3 70B)
    if (provider === 'groq') {
      const url = 'https://api.groq.com/openai/v1/chat/completions';
      const messages = [
        { role: 'system', content: systemPrompt },
        ...chatHistory.slice(-6).map((m) => ({
          role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
          content: m.text,
        })),
        { role: 'user' as const, content: query },
      ];

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages,
          temperature: 0.3,
          max_tokens: 900,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content;
        if (text) return text.trim();
      }
      const errData = await res.json().catch(() => null);
      throw new Error(`Groq Error (${res.status}): ${errData?.error?.message || res.statusText}`);
    }

    // 3. OpenRouter
    if (provider === 'openrouter') {
      const url = 'https://openrouter.ai/api/v1/chat/completions';
      const messages = [
        { role: 'system', content: systemPrompt },
        ...chatHistory.slice(-6).map((m) => ({
          role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
          content: m.text,
        })),
        { role: 'user' as const, content: query },
      ];

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'google/gemini-2.0-flash-exp:free',
          messages,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content;
        if (text) return text.trim();
      }
      const errData = await res.json().catch(() => null);
      throw new Error(`OpenRouter Error (${res.status}): ${errData?.error?.message || res.statusText}`);
    }

    throw new Error('Unsupported LLM provider');
  };

  /**
   * Comprehensive Lab AI Reasoning & Query Engine
   * If an LLM API key is connected, queries the live LLM.
   * If not, falls back to the structured laboratory intelligence engine.
   */
  const generateIntelligentAnswer = async (query: string): Promise<string> => {
    // 1. If an API key is configured, use the live LLM
    if (apiKey && apiKey.trim()) {
      try {
        const liveResult = await callLiveLLM(query);
        return liveResult;
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : String(err);
        return `⚠️ **Live LLM Request Failed**\n\n${errMsg}\n\n*Please verify your API key in **⚙️ Settings** or switch providers.*`;
      }
    }

    // 2. Offline Structured Laboratory Query Engine (when no API key is provided)
    const qLower = query.toLowerCase();
    const exp = getExperimentById(activeExperiment);
    const expTitle = exp?.title || (
      activeExperiment === 'titration'
        ? 'Acid-Base Titration'
        : activeExperiment.includes('conservation')
        ? 'Law of Conservation of Mass'
        : context.topic
    );

    // A. Apparatus / Instruments / Tools Query
    if (
      qLower.includes('instrument') ||
      qLower.includes('apparatus') ||
      qLower.includes('appratus') ||
      qLower.includes('tool') ||
      qLower.includes('equipment') ||
      qLower.includes('what do i need') ||
      qLower.includes('glassware')
    ) {
      if (activeExperiment === 'viscosity-ostwald') {
        return `**Instruments & Apparatus used in ${expTitle}:**\n\n• **Ostwald's Viscometer:** U-shaped capillary viscometer with two bulbs and calibration etchings A & B.\n• **Digital Stopwatch:** Measures the exact efflux time ($t$) of liquid flowing from mark A to mark B in seconds.\n• **Retort Stand & Clamp:** Holds the viscometer in an exact vertical position to avoid hydrostatic head errors.\n• **Suction Bulb & Rubber Tubing:** Safely draws liquid up through the narrow capillary limb above mark A.\n• **Specific Gravity Bottle (Pycnometer):** Determines the relative densities ($d_A$ and $d_W$) of sample and water.\n• **Constant Temperature Water Bath:** Eliminates temperature fluctuations (viscosity shifts ~2% per °C).\n• **100 mL Beakers & Funnel:** Used for decanting distilled water, sample, and cleaning solutions.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }

      if (activeExperiment === 'titration') {
        return `**Instruments & Apparatus used in ${expTitle}:**\n\n• **Burette (50 mL) & Clamp Stand:** Dispenses standard NaOH titrant dropwise with precise 0.1 mL graduations.\n• **Volumetric Pipette (10 mL or 20 mL):** Accurately transfers exact aliquots of standardized HCl into the flask.\n• **Conical Flask (250 mL):** Reaction vessel allowing vigorous swirling without splashing.\n• **White Ceramic Tile:** Positioned under the flask for clear contrast to catch the faint pink endpoint.\n• **Wash Bottle & Beakers:** For distilled water rinsing and reagent transfer.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }

      if (activeExperiment.includes('conservation')) {
        return `**Instruments & Apparatus used in ${expTitle}:**\n\n• **Conical Flask (150 mL):** Primary closed-system reaction container.\n• **Ignition Tube (Small Test Tube):** Suspended inside the flask holding BaCl₂ solution prior to mixing.\n• **Thread / Fine Cord:** Suspends the ignition tube securely above the Na₂SO₄ solution.\n• **Rubber Cork (Airtight Stopper):** Seals the flask mouth to prevent any matter or vapor exchange.\n• **High-Precision Digital Balance (0.01 g):** Weighs total system mass before and after chemical reaction.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }

      if (exp?.apparatus && exp.apparatus.length > 0) {
        const items = exp.apparatus.map(a => `• **${a.label}:** Essential laboratory equipment for ${a.component || expTitle}.`).join('\n');
        return `**Instruments & Apparatus used in ${expTitle}:**\n\n${items}\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }
    }

    // B. Chemicals / Reagents Query
    if (
      qLower.includes('chemical') ||
      qLower.includes('reagent') ||
      qLower.includes('solution') ||
      qLower.includes('substance') ||
      qLower.includes('liquid') ||
      qLower.includes('acid') ||
      qLower.includes('indicator')
    ) {
      if (activeExperiment === 'viscosity-ostwald') {
        return `**Chemicals & Reagents used in ${expTitle}:**\n\n• **Distilled Water:** Universal reference liquid with standard viscosity ($\\eta_W = 0.89\\text{ cP}$ at $25^\\circ\\text{C}$).\n• **Test Liquid Sample (A):** Organic liquid (e.g. ethanol, toluene, or glycerol solution) whose viscosity is to be determined.\n• **Chromic Acid Cleaning Solution:** Formulated with $\\text{K}_2\\text{Cr}_2\\text{O}_7 + \\text{conc. H}_2\\text{SO}_4$ to clean the inner capillary wall of any organic grease.\n• **Acetone:** Volatile organic rinse liquid used to rapidly dry the viscometer prior to sample introduction.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }

      if (activeExperiment === 'titration') {
        return `**Chemicals & Reagents used in ${expTitle}:**\n\n• **Standard Hydrochloric Acid ($\\text{HCl}$):** Strong acid analyte of standardized molarity ($M_1 = 0.1\\text{ M}$).\n• **Sodium Hydroxide ($\\text{NaOH}$):** Strong base titrant in the burette of unknown concentration.\n• **Phenolphthalein Indicator:** Acid-base indicator with transition range $\\text{pH } 8.2 - 10.0$ (colorless in acid, pink in base).\n• **Distilled Water:** Used for rinsing apparatus and adjusting volume without altering stoichiometric mole count.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }

      if (activeExperiment.includes('conservation')) {
        return `**Chemicals & Reagents used in ${expTitle}:**\n\n• **Barium Chloride Solution ($\\text{BaCl}_2$):** Soluble salt solution placed inside the suspended ignition tube.\n• **Sodium Sulfate Solution ($\\text{Na}_2\\text{SO}_4$):** Soluble salt solution placed at the bottom of the conical flask.\n• **Precipitate Formed:** Insoluble Barium Sulfate ($\\text{BaSO}_4\\downarrow$) white precipitate with aqueous $\\text{NaCl}$.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }
    }

    // C. Calculation / Formula Query
    if (
      qLower.includes('calculate') ||
      qLower.includes('formula') ||
      qLower.includes('equation') ||
      qLower.includes('math') ||
      qLower.includes('poiseuille')
    ) {
      if (activeExperiment === 'viscosity-ostwald') {
        return `**Formula & Calculation for Ostwald Viscometer:**\n\nBased on Poiseuille's equation, relative viscosity is calculated by:\n$$\\eta_A = \\frac{t_A \\cdot d_A}{t_W \\cdot d_W} \\cdot \\eta_W$$\n\n• $\\eta_A$: Coefficient of viscosity of test liquid (in poise or centipoise).\n• $\\eta_W$: Known viscosity of water at room temperature (e.g. $0.89\\text{ cP}$ at $25^\\circ\\text{C}$).\n• $t_A, t_W$: Efflux flow times from etching A to B for sample and water.\n• $d_A, d_W$: Densities determined via pycnometer: $d = \\frac{m_{\\text{liquid}} - m_{\\text{empty}}}{m_{\\text{water}} - m_{\\text{empty}}}$.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }

      if (activeExperiment === 'titration') {
        return `**Formula & Calculation for Acid-Base Titration:**\n\nAt the stoichiometric equivalence point:\n$$M_1 V_1 = M_2 V_2$$\n\n• $M_1$: Molarity of standard acid ($\\text{HCl}$), e.g. $0.1\\text{ M}$.\n• $V_1$: Volume of acid pipetted into the conical flask (e.g. $10.0\\text{ mL}$).\n• $M_2$: Unknown molarity of base ($\\text{NaOH}$): $M_2 = \\frac{M_1 V_1}{V_2}$.\n• $V_2$: Concordant burette titre volume of $\\text{NaOH}$ consumed.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }

      if (activeExperiment.includes('conservation')) {
        return `**Calculation for Conservation of Mass:**\n\n$$\\Delta m = m_{\\text{final}} - m_{\\text{initial}}$$\n\n• $m_{\\text{initial}}$: Mass of sealed flask + suspended tube + unmixed solutions.\n• $m_{\\text{final}}$: Mass of sealed flask after inverting and mixing.\n• Theoretical Expectation: $\\Delta m = 0.00\\text{ g}$, confirming that mass is strictly conserved.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }
    }

    // D. Procedure / Steps Query
    if (
      qLower.includes('step') ||
      qLower.includes('procedure') ||
      qLower.includes('how to do') ||
      qLower.includes('how do i') ||
      qLower.includes('guide') ||
      qLower.includes('method')
    ) {
      if (exp?.steps && exp.steps.length > 0) {
        const stepItems = exp.steps.map((s, idx) => `• **Step ${idx + 1} (${s.label}):** ${s.instruction}`).join('\n');
        return `**Experimental Procedure for ${expTitle}:**\n\n${stepItems}\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }

      if (activeExperiment === 'titration') {
        return `**Experimental Procedure for Titration:**\n\n• **1. Rinse & Fill Burette:** Rinse burette with NaOH solution and fill to the 0.0 mL mark, ensuring no air bubbles in nozzle.\n• **2. Pipette Acid:** Pipette 10.0 mL of standard HCl into a clean 250 mL conical flask.\n• **3. Add Indicator:** Add 2–3 drops of phenolphthalein indicator (solution remains clear).\n• **4. Titrate:** Slowly dispense NaOH with continuous swirling until 1 drop causes a permanent pale pink tint lasting 30 seconds.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }

      if (activeExperiment.includes('conservation')) {
        return `**Experimental Procedure for Conservation of Mass:**\n\n• **1. Prepare Flask:** Pour 10 mL of $\\text{Na}_2\\text{SO}_4$ solution into the conical flask.\n• **2. Fill Tube:** Fill small ignition tube with 5 mL of $\\text{BaCl}_2$ solution.\n• **3. Suspend & Cork:** Suspend the ignition tube inside the flask with thread, seal tightly with cork without letting liquids touch.\n• **4. Weigh Initial:** Place sealed flask on digital balance and record initial mass $m_1$.\n• **5. Mix & Observe:** Tilt and shake flask to mix reagents (white precipitate forms).\n• **6. Weigh Final:** Place back on balance and verify $m_2 = m_1$.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
      }
    }

    // E. Why specific chemicals
    if (qLower.includes('acetone')) {
      return `**Why Acetone is used:**\n\nAcetone is a volatile, water-miscible organic solvent. After cleaning the viscometer with water or chromic acid, an acetone rinse dissolves residual moisture. Because acetone evaporates rapidly at room temperature, it dries the capillary without leaving mineral scale or water droplets.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
    }

    if (qLower.includes('chromic')) {
      return `**Why Chromic Acid is used:**\n\nChromic acid ($\\text{K}_2\\text{Cr}_2\\text{O}_7 + \\text{conc. H}_2\\text{SO}_4$) is a powerful oxidizing cleaning mixture. It dissolves grease, oil films, and organic contaminants from the glass capillary wall. A spotless, degreased capillary ensures smooth laminar flow and prevents droplets from sticking to the glass.\n\n*(Note: Powered by offline lab engine. Connect a Gemini or Groq key in ⚙️ Settings for live AI answers.)*`;
    }

    // Default response prompting for LLM key
    return `**Information regarding ${expTitle} (${context.subject}):**\n\n• **Offline Engine Active:** VirtualVigyan is currently running in offline laboratory rule mode.\n• **To enable live, unscripted LLM answers:** Click **⚙️ Settings** in the top header and enter a free Google Gemini or Groq API key.\n• You can also click any of the 3 quick prompts above for verified laboratory summaries, chemical roles, and viva questions.`;
  };

  const handleSelectPrompt = async (prompt: QuickPrompt) => {
    setChatHistory((prev) => [
      ...prev,
      { sender: 'user', text: prompt.query },
      { sender: 'bot', text: prompt.answer },
    ]);
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = userQuery.trim();
    if (!query || isGenerating) return;

    setUserQuery('');
    setChatHistory((prev) => [...prev, { sender: 'user', text: query }]);
    setIsGenerating(true);

    try {
      const reply = await generateIntelligentAnswer(query);
      setChatHistory((prev) => [...prev, { sender: 'bot', text: reply }]);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: `⚠️ Error generating answer: ${errMsg}. Please check your API key in ⚙️ Settings.`,
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <>
      {/* Floating Launcher Button */}
      <div
        id="vv-chatbot-doubt-trigger"
        style={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          zIndex: 9900,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          fontFamily: 'var(--font-sans, system-ui, -apple-system, sans-serif)',
        }}
      >
        <button
          onClick={() => setAdminModalOpen((prev) => !prev)}
          title={`AI Assistant: ${context.topic}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 14px',
            borderRadius: 9999,
            background: 'var(--bg-card, #ffffff)',
            color: 'var(--text-primary, #111827)',
            border: '1px solid var(--border, #e5e7eb)',
            boxShadow: 'var(--shadow-md, 0 4px 12px rgba(0, 0, 0, 0.1))',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.82rem',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent, #0284c7)';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border, #e5e7eb)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <span style={{ fontSize: '1rem' }}>🤖</span>
          <span>AI Assistant</span>
          <span
            style={{
              padding: '2px 6px',
              borderRadius: 4,
              background: 'var(--bg-secondary, #f0f2f5)',
              color: 'var(--text-muted, #6b7280)',
              fontSize: '0.65rem',
              fontWeight: 700,
              textTransform: 'uppercase',
            }}
          >
            Admin
          </span>
        </button>
      </div>

      {/* Admin Experimental Chat Modal */}
      {adminModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(0, 0, 0, 0.45)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
            padding: 20,
            animation: 'fadeIn 0.15s ease-out',
          }}
          onClick={() => setAdminModalOpen(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 460,
              height: 570,
              maxHeight: '86vh',
              display: 'flex',
              flexDirection: 'column',
              background: 'var(--bg-card, #ffffff)',
              borderRadius: 14,
              border: '1px solid var(--border, #e5e7eb)',
              boxShadow: 'var(--shadow-overlay, 0 20px 48px rgba(0, 0, 0, 0.2))',
              overflow: 'hidden',
              fontFamily: 'var(--font-sans, system-ui, -apple-system, sans-serif)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: Clean & Simple */}
            <div
              style={{
                padding: '12px 16px',
                background: 'var(--bg-card, #ffffff)',
                borderBottom: '1px solid var(--border, #e5e7eb)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '1.2rem' }}>🤖</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        fontSize: '0.88rem',
                        fontWeight: 700,
                        color: 'var(--text-primary, #111827)',
                      }}
                    >
                      AI Assistant
                    </span>
                    <span
                      style={{
                        fontSize: '0.62rem',
                        fontWeight: 700,
                        padding: '1px 5px',
                        borderRadius: 4,
                        background: apiKey ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-secondary, #f0f2f5)',
                        color: apiKey ? '#10b981' : 'var(--text-muted, #6b7280)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <span style={{ fontSize: '0.5rem' }}>{apiKey ? '●' : '○'}</span>
                      <span>{activeModelDisplay}</span>
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: '0.72rem',
                      color: 'var(--text-muted, #6b7280)',
                    }}
                  >
                    {context.topic}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  title="Configure LLM API Provider & Key"
                  style={{
                    background: showSettings ? 'var(--bg-secondary, #f0f2f5)' : 'transparent',
                    border: '1px solid var(--border, #e5e7eb)',
                    color: 'var(--text-secondary, #374151)',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    padding: '4px 8px',
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>⚙️</span>
                  <span>{apiKey ? 'Config' : 'Add Key'}</span>
                </button>

                <button
                  onClick={() => setAdminModalOpen(false)}
                  title="Close"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted, #6b7280)',
                    cursor: 'pointer',
                    fontSize: '1.1rem',
                    padding: 4,
                    lineHeight: 1,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* In-Modal Settings Panel for Live LLM Keys */}
            {showSettings && (
              <div
                style={{
                  padding: '12px 16px',
                  background: 'var(--bg-secondary, #f8fafc)',
                  borderBottom: '1px solid var(--border, #e5e7eb)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  fontSize: '0.8rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary, #111827)' }}>
                    LLM Provider & Key
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #6b7280)' }}>
                    Admin Preview
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  {(['gemini', 'groq', 'openrouter'] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setProvider(p)}
                      style={{
                        flex: 1,
                        padding: '5px 8px',
                        borderRadius: 6,
                        border: provider === p ? '1px solid #0284c7' : '1px solid var(--border, #e5e7eb)',
                        background: provider === p ? 'rgba(2, 132, 199, 0.08)' : 'var(--bg-card, #ffffff)',
                        color: provider === p ? '#0284c7' : 'var(--text-secondary, #374151)',
                        fontWeight: provider === p ? 700 : 500,
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        textTransform: 'capitalize',
                      }}
                    >
                      {p === 'gemini' ? 'Gemini (Free)' : p === 'groq' ? 'Groq (Free)' : 'OpenRouter'}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="password"
                    placeholder={
                      provider === 'gemini'
                        ? 'Paste Google Gemini API Key (AIza...)'
                        : provider === 'groq'
                        ? 'Paste Groq API Key (gsk_...)'
                        : 'Paste OpenRouter Key (sk-or-...)'
                    }
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '6px 10px',
                      borderRadius: 6,
                      background: 'var(--bg-card, #ffffff)',
                      border: '1px solid var(--border, #e5e7eb)',
                      color: 'var(--text-primary, #111827)',
                      fontSize: '0.78rem',
                      outline: 'none',
                    }}
                  />
                  <button
                    onClick={handleSaveSettings}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 6,
                      background: '#0284c7',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 600,
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                    }}
                  >
                    Save
                  </button>
                  {apiKey && (
                    <button
                      onClick={handleClearKey}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 6,
                        background: 'transparent',
                        border: '1px solid var(--border, #e5e7eb)',
                        color: '#ef4444',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.7rem' }}>
                  <span style={{ color: 'var(--text-muted, #6b7280)' }}>
                    Get free keys:{' '}
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#0284c7', textDecoration: 'underline' }}
                    >
                      Google AI Studio
                    </a>
                    {' | '}
                    <a
                      href="https://console.groq.com/keys"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#0284c7', textDecoration: 'underline' }}
                    >
                      Groq Console
                    </a>
                  </span>
                  {settingsFeedback && (
                    <span style={{ color: '#10b981', fontWeight: 600 }}>{settingsFeedback}</span>
                  )}
                </div>
              </div>
            )}

            {/* Modal Body */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '14px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                fontSize: '0.84rem',
                background: 'var(--bg-primary, #fafbfc)',
              }}
            >
              {/* Optional Prompt to Connect Live LLM if offline */}
              {!apiKey && !showSettings && (
                <div
                  style={{
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: 'var(--bg-card, #ffffff)',
                    border: '1px solid var(--border, #e5e7eb)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    fontSize: '0.75rem',
                  }}
                >
                  <span style={{ color: 'var(--text-secondary, #374151)' }}>
                    ⚡ <strong>Connect Live LLM:</strong> Add a free Gemini or Groq key for unscripted AI reasoning.
                  </span>
                  <button
                    onClick={() => setShowSettings(true)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: 4,
                      background: 'var(--bg-secondary, #f0f2f5)',
                      border: '1px solid var(--border, #e5e7eb)',
                      color: 'var(--accent, #0284c7)',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '0.72rem',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Setup Key
                  </button>
                </div>
              )}
              {/* 3 Quick Prompts - Simple Platform Outline Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: 'var(--text-muted, #6b7280)',
                    marginBottom: 2,
                  }}
                >
                  Quick Prompts
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {quickPrompts.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPrompt(p)}
                      style={{
                        padding: '8px 12px',
                        borderRadius: 8,
                        background: 'var(--bg-card, #ffffff)',
                        border: '1px solid var(--border, #e5e7eb)',
                        color: 'var(--text-primary, #111827)',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                        fontWeight: 500,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'var(--accent, #0284c7)';
                        e.currentTarget.style.background = 'var(--bg-secondary, #f0f2f5)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border, #e5e7eb)';
                        e.currentTarget.style.background = 'var(--bg-card, #ffffff)';
                      }}
                    >
                      <span>{p.label}</span>
                      <span style={{ color: 'var(--text-muted, #94a3b8)', fontSize: '0.85rem' }}>➔</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Thread */}
              {chatHistory.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    paddingTop: 8,
                    borderTop: '1px solid var(--border, #e5e7eb)',
                  }}
                >
                  {chatHistory.map((msg, i) => (
                    <div
                      key={i}
                      style={{
                        alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '92%',
                        padding: msg.sender === 'user' ? '8px 12px' : '10px 14px',
                        borderRadius: msg.sender === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                        background:
                          msg.sender === 'user'
                            ? '#0284c7'
                            : 'var(--bg-card, #ffffff)',
                        color: msg.sender === 'user' ? '#ffffff' : 'var(--text-primary, #111827)',
                        fontSize: '0.82rem',
                        lineHeight: 1.5,
                        boxShadow: 'var(--shadow-xs, 0 1px 2px rgba(0,0,0,0.05))',
                        border:
                          msg.sender === 'user'
                            ? 'none'
                            : '1px solid var(--border, #e5e7eb)',
                      }}
                    >
                      {msg.sender === 'user' ? (
                        <div style={{ fontWeight: 500 }}>{msg.text}</div>
                      ) : (
                        <FormattedBotMessage text={msg.text} />
                      )}
                    </div>
                  ))}
                  {isGenerating && (
                    <div
                      style={{
                        alignSelf: 'flex-start',
                        padding: '8px 12px',
                        borderRadius: 12,
                        background: 'var(--bg-card, #ffffff)',
                        border: '1px solid var(--border, #e5e7eb)',
                        fontSize: '0.78rem',
                        color: 'var(--text-muted, #6b7280)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <span>Thinking...</span>
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>
              )}
            </div>

            {/* Input Form: Simple & Clean */}
            <form
              onSubmit={handleAsk}
              style={{
                padding: '10px 14px',
                borderTop: '1px solid var(--border, #e5e7eb)',
                background: 'var(--bg-card, #ffffff)',
                display: 'flex',
                gap: 8,
              }}
            >
              <input
                type="text"
                placeholder={`Ask doubt about ${context.topic}...`}
                value={userQuery}
                disabled={isGenerating}
                onChange={(e) => setUserQuery(e.target.value)}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: 6,
                  background: 'var(--bg-inset, #f4f5f7)',
                  border: '1px solid var(--border, #e5e7eb)',
                  color: 'var(--text-primary, #111827)',
                  fontSize: '0.82rem',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                disabled={isGenerating || !userQuery.trim()}
                style={{
                  padding: '8px 14px',
                  borderRadius: 6,
                  background: isGenerating || !userQuery.trim() ? 'var(--border, #e5e7eb)' : '#0284c7',
                  color: isGenerating || !userQuery.trim() ? 'var(--text-muted, #94a3b8)' : '#ffffff',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: isGenerating || !userQuery.trim() ? 'not-allowed' : 'pointer',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isGenerating && userQuery.trim()) {
                    e.currentTarget.style.background = '#0369a1';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isGenerating && userQuery.trim()) {
                    e.currentTarget.style.background = '#0284c7';
                  }
                }}
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatbotEmbed;
