import { createUniqueId } from '../utils/id';
import { useEffect, useMemo, useRef, useState } from "react";
import "./AIStudio.css";

const tools = [
  { id: "chat", name: "AI Chat", icon: "✦", category: "Productivity", tag: "POPULAR", desc: "Chat, brainstorm, learn and solve problems with AI." },
  { id: "image", name: "AI Image Generator", icon: "▧", category: "Creative", tag: "POPULAR", desc: "Turn text prompts into unique visual concepts." },
  { id: "video", name: "AI Video Generator", icon: "▶", category: "Creative", tag: "NEW", desc: "Create short video concepts from text or images." },
  { id: "3d", name: "AI 3D Model Generator", icon: "⬡", category: "Creative", tag: "NEW", desc: "Plan 3D assets, objects and product models." },
  { id: "website", name: "AI Website Builder", icon: "⌘", category: "Development", tag: "POPULAR", desc: "Transform a written idea into a website concept." },
  { id: "prompt", name: "AI Prompt Generator", icon: "✧", category: "Productivity", tag: "SMART", desc: "Create and improve prompts for AI tools." },
  { id: "logo", name: "AI Logo Generator", icon: "◈", category: "Creative", tag: "NEW", desc: "Explore brand identity and logo concepts." },
  { id: "voice", name: "AI Voice Generator", icon: "♫", category: "Creative", tag: "NEW", desc: "Prepare voiceover scripts and voice settings." },
  { id: "coding", name: "AI Coding Assistant", icon: "</>", category: "Development", tag: "DEV", desc: "Write, explain and improve code." },
  { id: "presentation", name: "AI Presentation Maker", icon: "▤", category: "Productivity", tag: "SMART", desc: "Create structured presentation outlines." },
  { id: "document", name: "AI Document Generator", icon: "▧", category: "Productivity", tag: "SMART", desc: "Draft reports, proposals and professional documents." },
  { id: "marketing", name: "AI Marketing Studio", icon: "◉", category: "Business", tag: "BUSINESS", desc: "Plan campaigns and create marketing content." },
  { id: "agents", name: "AI Agents & Automation", icon: "⟳", category: "Business", tag: "ADVANCED", desc: "Design AI agent workflows and automations." },
  { id: "analytics", name: "AI Data Analytics", icon: "▥", category: "Business", tag: "INSIGHTS", desc: "Explore datasets and define useful insights." }
];

const categories = ["All Tools", "Creative", "Productivity", "Development", "Business"];

const configs = {
  video: {
    eyebrow: "AI VIDEO STUDIO",
    title: "Bring your ideas to life.",
    desc: "Describe a scene and configure your video.",
    prompt: "Describe the video you want to create...",
    previewTitle: "Video Production Brief",
    previewDesc: "Your video concept and production settings will appear here.",
    fields: [
      { key: "duration", label: "Video duration", options: ["5 seconds", "10 seconds", "15 seconds"] },
      { key: "ratio", label: "Aspect ratio", options: ["16:9 Landscape", "9:16 Portrait", "1:1 Square"] },
      { key: "style", label: "Visual style", options: ["Cinematic", "Realistic", "3D Animation", "Anime", "Product Commercial"] },
      { key: "motion", label: "Camera movement", options: ["Auto", "Slow Zoom", "Pan", "Tracking Shot", "Static"] }
    ],
    ideas: ["Cinematic mountain sunrise", "Luxury product commercial", "Futuristic city at night"]
  },
  "3d": {
    eyebrow: "3D MODEL STUDIO",
    title: "Shape your imagination.",
    desc: "Describe an object and configure its 3D specifications.",
    prompt: "Describe the 3D object or asset...",
    previewTitle: "3D Asset Blueprint",
    previewDesc: "Your model specifications and asset brief will appear here.",
    fields: [
      { key: "type", label: "Model type", options: ["Product Model", "Character", "Environment", "Architecture", "Game Asset"] },
      { key: "detail", label: "Detail level", options: ["Low Poly", "Medium", "High Detail", "Ultra Detail"] },
      { key: "format", label: "Export format", options: ["GLB", "GLTF", "OBJ", "FBX", "STL"] },
      { key: "texture", label: "Texture", options: ["No Texture", "PBR", "Realistic", "Stylized"] }
    ],
    ideas: ["Modern gaming chair", "Futuristic sports car", "Minimal desk lamp"]
  },
  website: {
    eyebrow: "AI WEBSITE BUILDER",
    title: "Build your next website.",
    desc: "Describe your website idea and choose a design direction.",
    prompt: "Describe your website, its purpose and the sections you need...",
    previewTitle: "Website Project Blueprint",
    previewDesc: "Your website structure and development preferences will appear here.",
    fields: [
      { key: "type", label: "Website type", options: ["Business Website", "Portfolio", "E-commerce", "Landing Page", "Blog", "Agency Website"] },
      { key: "style", label: "Design style", options: ["Modern Minimal", "Premium", "Corporate", "Creative", "Bold & Colorful"] },
      { key: "framework", label: "Technology preference", options: ["React", "HTML / CSS / JS", "Next.js", "WordPress", "Not Sure"] },
      { key: "pages", label: "Page structure", options: ["Single Page", "3–5 Pages", "6–10 Pages", "Custom"] }
    ],
    ideas: ["Premium agency website", "Modern personal portfolio", "Online fashion store"]
  },
  prompt: {
    eyebrow: "PROMPT ENGINEERING",
    title: "Make every prompt better.",
    desc: "Turn a simple idea into a clear, detailed AI prompt.",
    prompt: "Write your rough idea or existing prompt...",
    previewTitle: "Prompt Engineering Brief",
    previewDesc: "Your prompt goal, target AI and writing preferences will appear here.",
    fields: [
      { key: "target", label: "Target AI tool", options: ["ChatGPT", "Image Generator", "Video Generator", "Website Builder", "General AI"] },
      { key: "goal", label: "Prompt goal", options: ["Generate", "Improve", "Explain", "Analyze", "Create Step-by-Step"] },
      { key: "detail", label: "Detail level", options: ["Simple", "Detailed", "Professional", "Advanced"] },
      { key: "tone", label: "Tone", options: ["Professional", "Creative", "Friendly", "Technical", "Persuasive"] }
    ],
    ideas: ["Improve my website prompt", "Create a professional image prompt", "Write a coding assistant prompt"]
  },
  logo: {
    eyebrow: "BRAND IDENTITY STUDIO",
    title: "Give your brand an identity.",
    desc: "Define your brand direction and explore logo concepts.",
    prompt: "Enter your brand name and describe its identity...",
    previewTitle: "Brand Identity Brief",
    previewDesc: "Your brand direction and visual identity settings will appear here.",
    fields: [
      { key: "industry", label: "Industry", options: ["Technology", "Fashion", "Food", "Finance", "Health", "Other"] },
      { key: "style", label: "Logo style", options: ["Minimal", "Wordmark", "Monogram", "3D", "Abstract", "Mascot"] },
      { key: "color", label: "Color direction", options: ["Black & White", "Blue", "Purple", "Gold", "Green", "Suggest for me"] },
      { key: "background", label: "Background", options: ["Transparent", "Light", "Dark"] }
    ],
    ideas: ["Modern technology startup", "Luxury fashion brand", "Creative digital agency"]
  },
  voice: {
    eyebrow: "AI VOICE STUDIO",
    title: "Give your words a voice.",
    desc: "Prepare a voiceover concept and choose voice characteristics.",
    prompt: "Write or paste the text for your voiceover...",
    previewTitle: "Voiceover Production Brief",
    previewDesc: "Your script and voice settings will appear here.",
    fields: [
      { key: "voice", label: "Voice type", options: ["Female", "Male", "Neutral"] },
      { key: "language", label: "Language", options: ["English", "Urdu", "Arabic", "Spanish", "French", "Other"] },
      { key: "tone", label: "Voice tone", options: ["Professional", "Friendly", "Narrative", "Energetic", "Calm"] },
      { key: "speed", label: "Speaking speed", options: ["Slow", "Normal", "Fast"] }
    ],
    ideas: ["Write a product advertisement", "Create a YouTube intro", "Prepare a professional narration"]
  },
  coding: {
    eyebrow: "DEVELOPER WORKSPACE",
    title: "Build smarter with AI.",
    desc: "Describe a coding task, paste code or ask for an explanation.",
    prompt: "Describe your coding task or paste your code here...",
    previewTitle: "Development Task Brief",
    previewDesc: "Your coding task and development preferences will appear here.",
    fields: [
      { key: "language", label: "Programming language", options: ["JavaScript", "Python", "React", "HTML / CSS", "Node.js", "Other"] },
      { key: "task", label: "Task type", options: ["Generate Code", "Debug Code", "Explain Code", "Optimize Code", "Review Code"] },
      { key: "level", label: "Explanation level", options: ["Beginner", "Intermediate", "Advanced"] },
      { key: "output", label: "Output format", options: ["Code Only", "Code + Explanation", "Step-by-Step"] }
    ],
    ideas: ["Create a responsive navbar in React", "Explain JavaScript promises", "Find bugs in my code"]
  },
  presentation: {
    eyebrow: "PRESENTATION STUDIO",
    title: "Turn ideas into presentations.",
    desc: "Plan a polished presentation with a clear structure.",
    prompt: "Enter your presentation topic and key points...",
    previewTitle: "Presentation Outline",
    previewDesc: "Your slide plan and presentation preferences will appear here.",
    fields: [
      { key: "slides", label: "Number of slides", options: ["5 Slides", "8 Slides", "10 Slides", "15 Slides", "20 Slides"] },
      { key: "audience", label: "Audience", options: ["Students", "Business", "Clients", "Team", "General"] },
      { key: "style", label: "Design style", options: ["Minimal", "Corporate", "Creative", "Academic", "Modern"] },
      { key: "format", label: "Presentation format", options: ["Pitch Deck", "Educational", "Business Report", "Portfolio"] }
    ],
    ideas: ["Digital marketing strategy", "Startup business pitch", "Introduction to artificial intelligence"]
  },
  document: {
    eyebrow: "DOCUMENT WORKSPACE",
    title: "Create documents with clarity.",
    desc: "Set up professional reports, proposals and written content.",
    prompt: "Describe the document you need and include important details...",
    previewTitle: "Document Creation Brief",
    previewDesc: "Your document structure and writing preferences will appear here.",
    fields: [
      { key: "type", label: "Document type", options: ["Business Proposal", "Report", "Resume", "Cover Letter", "Project Plan", "Article"] },
      { key: "tone", label: "Writing tone", options: ["Professional", "Formal", "Friendly", "Academic", "Persuasive"] },
      { key: "length", label: "Document length", options: ["Short", "Medium", "Detailed"] },
      { key: "format", label: "Output format", options: ["Structured Text", "Markdown", "Outline"] }
    ],
    ideas: ["Write a client proposal", "Create a project report", "Prepare a professional resume"]
  },
  marketing: {
    eyebrow: "MARKETING STUDIO",
    title: "Make your marketing count.",
    desc: "Plan campaigns and prepare content for your audience.",
    prompt: "Describe your product, service, offer or campaign...",
    previewTitle: "Marketing Campaign Brief",
    previewDesc: "Your campaign objective and content strategy will appear here.",
    fields: [
      { key: "platform", label: "Platform", options: ["Facebook", "Instagram", "TikTok", "LinkedIn", "Google", "Multi-platform"] },
      { key: "goal", label: "Campaign goal", options: ["Brand Awareness", "Leads", "Sales", "Engagement", "Traffic"] },
      { key: "content", label: "Content type", options: ["Ad Copy", "Social Post", "Campaign Plan", "Caption", "Content Calendar"] },
      { key: "tone", label: "Brand voice", options: ["Professional", "Friendly", "Bold", "Luxury", "Educational"] }
    ],
    ideas: ["Create a social media campaign", "Plan a product launch", "Write a lead generation ad"]
  },
  agents: {
    eyebrow: "AI AGENT WORKSPACE",
    title: "Design smarter workflows.",
    desc: "Map out an AI agent's role, tasks and workflow.",
    prompt: "Describe the task you want an AI agent to handle...",
    previewTitle: "Automation Workflow Plan",
    previewDesc: "Your agent role, trigger and automation actions will appear here.",
    fields: [
      { key: "role", label: "Agent role", options: ["Research Assistant", "Customer Support", "Sales Assistant", "Content Assistant", "Data Assistant", "Custom"] },
      { key: "trigger", label: "Workflow trigger", options: ["Manual", "New Form Submission", "Scheduled", "New Message", "Custom Event"] },
      { key: "action", label: "Main action", options: ["Research", "Send Reply", "Create Content", "Organize Data", "Generate Report"] },
      { key: "approval", label: "Human approval", options: ["Required", "Only for Important Actions", "Not Required"] }
    ],
    ideas: ["Customer support workflow", "Automated lead qualification", "Weekly research assistant"]
  },
  analytics: {
    eyebrow: "DATA INTELLIGENCE",
    title: "Find meaning in your data.",
    desc: "Describe the data you want to analyze and the insights you need.",
    prompt: "Describe your dataset, business question or analysis goal...",
    previewTitle: "Data Analysis Brief",
    previewDesc: "Your data source, analysis method and expected insights will appear here.",
    fields: [
      { key: "analysis", label: "Analysis type", options: ["Data Summary", "Trend Analysis", "Comparison", "Forecasting", "Performance Report"] },
      { key: "source", label: "Data source", options: ["CSV", "Excel", "Database", "Manual Input", "Not Sure"] },
      { key: "output", label: "Output type", options: ["Summary", "Charts", "Insights", "Recommendations", "Full Report"] },
      { key: "detail", label: "Detail level", options: ["Quick Overview", "Detailed", "Executive Summary"] }
    ],
    ideas: ["Analyze monthly sales trends", "Compare campaign performance", "Create a business KPI report"]
  }
};

const initialValues = (config) =>
  Object.fromEntries(config.fields.map((field) => [field.key, field.options[0]]));

async function copyText(text) {
  if (!text?.trim()) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/* CUSTOM DROPDOWN */
function StudioDropdown({ id, label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div className="nex-custom-dropdown" ref={dropdownRef}>
      <label className="nex-image-label" id={`${id}-label`}>{label}</label>
      <button
        id={id}
        type="button"
        className={`nex-dropdown-trigger ${open ? "is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}`}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{value}</span>
        <span className="nex-dropdown-arrow" aria-hidden="true">⌄</span>
      </button>

      {open && (
        <div className="nex-dropdown-menu" role="listbox" aria-labelledby={`${id}-label`}>
          {options.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected={value === option}
              className={`nex-dropdown-option ${value === option ? "selected" : ""}`}
              key={option}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              <span>{option}</span>
              {value === option && <span className="nex-dropdown-check">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* FILE UPLOAD COMPONENT */
function FileUpload({ toolId, files, onFilesChange }) {
  const inputRef = useRef(null);
  const [notice, setNotice] = useState("");

  const uploadSettings = {
    image: {
      accept: "image/*",
      label: "Upload reference images",
      help: "PNG, JPG, WEBP and other image formats"
    },
    video: {
      accept: "image/*,video/*",
      label: "Upload images or videos",
      help: "Add reference images or video clips"
    },
    "3d": {
      accept: "image/*",
      label: "Upload reference images",
      help: "Add images of the object you want to model"
    },
    document: {
      accept: ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      label: "Upload documents",
      help: "PDF and Word documents"
    },
    analytics: {
      accept: ".csv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      label: "Upload data files",
      help: "CSV and Excel spreadsheets"
    }
  };

  const setting = uploadSettings[toolId];

  if (!setting) return null;

  const handleFiles = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (!selectedFiles.length) return;

    const existingKeys = new Set(
      files.map((file) => `${file.name}-${file.size}-${file.lastModified}`)
    );

    const newFiles = selectedFiles.filter((file) => {
      const key = `${file.name}-${file.size}-${file.lastModified}`;
      return !existingKeys.has(key);
    });

    if (!newFiles.length) {
      setNotice("These files are already selected.");
    } else {
      onFilesChange((current) => [...current, ...newFiles]);
      setNotice(`${newFiles.length} file(s) added successfully.`);
    }

    event.target.value = "";
  };

  const removeFile = (index) => {
    onFilesChange((current) => current.filter((_, fileIndex) => fileIndex !== index));
    setNotice("File removed.");
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="nex-file-upload">
      <span className="nex-image-label">{setting.label}</span>

      <input
        ref={inputRef}
        className="nex-file-input"
        type="file"
        accept={setting.accept}
        multiple
        onChange={handleFiles}
      />

      <button
        type="button"
        className="nex-file-upload-button"
        onClick={() => inputRef.current?.click()}
      >
        <span className="nex-file-upload-icon">↑</span>
        <span>
          <strong>Choose files</strong>
          <small>{setting.help}</small>
        </span>
      </button>

      {files.length > 0 && (
        <div className="nex-file-list">
          {files.map((file, index) => (
            <div className="nex-file-item" key={`${file.name}-${file.size}-${file.lastModified}`}>
              <span className="nex-file-item-icon">▤</span>
              <span className="nex-file-item-info">
                <strong>{file.name}</strong>
                <small>{formatFileSize(file.size)}</small>
              </span>
              <button
                type="button"
                className="nex-file-remove"
                onClick={() => removeFile(index)}
                aria-label={`Remove ${file.name}`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {notice && <p className="nex-file-notice" role="status">{notice}</p>}
    </div>
  );
}
/* TOOL REQUEST BUILDER */
function buildRequest(tool, prompt, values, files = []) {
  return [
    `NEXORA ${tool.name.toUpperCase()} REQUEST`,
    "",
    "DESCRIPTION:",
    prompt.trim(),
    "",
    "CONFIGURATION:",
    ...Object.entries(values).map(([key, value]) => {
      const field = configs[tool.id].fields.find((item) => item.key === key);
      return `${field?.label || key}: ${value}`;
    }),
    "",
    "ATTACHED FILES:",
    ...(files.length
      ? files.map((file) => `${file.name} (${(file.size / 1024).toFixed(1)} KB)`)
      : ["No files attached"]),
    "",
    "STATUS: Prepared frontend request. Actual file upload and AI provider integration require backend."
  ].join("\n");
}

/* DIFFERENT PREVIEW CONTENT FOR EACH TOOL */
function ToolPreview({ tool, config, prompt, values, prepared }) {
  const previewTypes = {
    video: ["SCENE DESCRIPTION", "VIDEO SETTINGS", "CAMERA DIRECTION"],
    "3d": ["OBJECT DESCRIPTION", "MODEL SPECIFICATIONS", "EXPORT SETTINGS"],
    website: ["WEBSITE CONCEPT", "DESIGN DIRECTION", "DEVELOPMENT PLAN"],
    prompt: ["ORIGINAL IDEA", "PROMPT OBJECTIVE", "OPTIMIZATION SETTINGS"],
    logo: ["BRAND DESCRIPTION", "VISUAL IDENTITY", "BRAND SETTINGS"],
    voice: ["VOICEOVER SCRIPT", "VOICE PROFILE", "AUDIO SETTINGS"],
    coding: ["DEVELOPMENT TASK", "CODING PREFERENCES", "EXPECTED OUTPUT"],
    presentation: ["PRESENTATION TOPIC", "SLIDE STRUCTURE", "DESIGN DIRECTION"],
    document: ["DOCUMENT BRIEF", "WRITING PREFERENCES", "DOCUMENT FORMAT"],
    marketing: ["CAMPAIGN BRIEF", "MARKETING OBJECTIVE", "CONTENT STRATEGY"],
    agents: ["AGENT OBJECTIVE", "WORKFLOW CONFIGURATION", "AUTOMATION RULES"],
    analytics: ["DATA QUESTION", "ANALYSIS CONFIGURATION", "EXPECTED OUTPUT"]
  };

  const sections = previewTypes[tool.id] || ["DESCRIPTION", "CONFIGURATION", "OUTPUT"];

  const fieldEntries = config.fields.map((field, index) => ({
    label: field.label,
    value: values[field.key],
    section: Math.min(Math.floor(index / 2), 2)
  }));

  return (
    <section className="nex-image-preview">
      <div className="nex-image-preview-top">
        <span>{tool.id === "website" ? "PROJECT PREVIEW" : "WORKSPACE PREVIEW"}</span>
        <span>{prepared ? "● PREPARED" : "● READY"}</span>
      </div>

      <div className="nex-image-preview-area nex-tool-preview-area">
        <div className="nex-image-preview-art">
          <div className="nex-image-preview-symbol">{tool.icon}</div>
          <strong>{prepared ? config.previewTitle : tool.name}</strong>
          <p>
            {prepared
              ? (prompt || config.previewDesc)
              : config.previewDesc}
          </p>
        </div>
      </div>

      <div className="nex-tool-summary nex-tool-summary-groups">
        {sections.map((section, index) => (
          <div className="nex-tool-summary-group" key={section}>
            <small>{section}</small>
            {fieldEntries.filter((item) => item.section === index).map((item) => (
              <div className="nex-tool-summary-item" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

/* INDIVIDUAL TOOL WORKSPACE */

/* INDIVIDUAL TOOL WORKSPACE */
function ToolWorkspace({ tool, onBack }) {
  const config = configs[tool.id];

  const [prompt, setPrompt] = useState("");
  const [values, setValues] = useState(() => initialValues(config));
  const [files, setFiles] = useState([]);
  const [notice, setNotice] = useState("");
  const [prepared, setPrepared] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState("");

  const updatePrompt = (value) => {
    setPrompt(value);
    setNotice("");
    setPrepared(false);
    setGeneratedPrompt("");
  };

  const resetSettings = () => {
    setPrompt("");
    setValues(initialValues(config));
    setFiles([]);
    setGeneratedPrompt("");
    setNotice("All settings have been reset.");
    setPrepared(false);
  };

  const handleCopy = async () => {
    const copied = await copyText(prompt);
    setNotice(
      copied
        ? "Prompt copied successfully!"
        : "Enter a prompt first or copy it manually."
    );
  };

  const handleCopyRequest = async () => {
    if (!prompt.trim()) {
      setNotice("Please enter a description before copying the request.");
      return;
    }

    const copied = await copyText(
      buildRequest(tool, prompt, values, files)
    );

    setNotice(
      copied
        ? "Complete request copied successfully!"
        : "Could not copy request. Please try again."
    );
  };

  // OFFLINE PROFESSIONAL PROMPT GENERATOR
  const generateProfessionalPrompt = () => {
    if (!prompt.trim()) {
      setNotice("Please enter your idea first.");
      setGeneratedPrompt("");
      return;
    }

    const target = values.target || "ChatGPT";
    const goal = values.goal || "Generate";
    const detail = values.detail || "Simple";
    const tone = values.tone || "Professional";
    const userIdea = prompt.trim();

    const result = `
You are an expert ${target} specializing in professional website development, UI/UX design, and frontend engineering.

YOUR TASK:
Turn the user's idea into a complete, functional, professional website.

USER IDEA:
${userIdea}

PROJECT OBJECTIVE:
${goal}

OUTPUT DETAIL:
${detail}

TONE:
${tone}

IMPORTANT REQUIREMENTS:

1. Understand the original idea and preserve its objective.
2. Create an actual working website, not just a plan or explanation.
3. Use React.js and Vite for the frontend.
4. Use clean, reusable React components.
5. Use modern, responsive CSS.
6. Create a professional visual identity with consistent colors, typography, spacing, and layouts.
7. Make the website fully responsive for desktop, tablet, and mobile.
8. Add a responsive navigation bar and mobile menu.
9. Include smooth interactions, hover effects, and subtle animations.
10. Add working buttons, navigation links, and forms wherever required.
11. Use realistic sample content instead of meaningless placeholder text.
12. Make the design accessible and optimize loading performance.
13. Do not remove important functionality to simplify implementation.

WEBSITE DEVELOPMENT PROCESS:

A. First explain the proposed website structure.
B. Show the complete project folder structure.
C. Identify all required pages and reusable components.
D. Implement the complete frontend.
E. Provide complete CSS for the design.
F. Implement functional interactions and form validation.
G. Explain any backend or database requirements separately.
H. Provide installation and run commands.
I. Explain how to test the finished website.

CODE DELIVERY RULES:

- Provide complete, replacement-ready code for every required file.
- Mention the exact file path before each code block.
- Never provide incomplete snippets with instructions to guess missing code.
- Keep imports, exports, routes, and component names consistent.
- Do not claim an API, database, or backend works unless it is implemented.
- If the output is too long, divide it into clearly numbered parts without skipping files.
- Preserve the user's original project objective.

EXPECTED RESULT:
A complete, professional, functional website that can be implemented and run locally.

Now generate the actual website implementation based on the user's idea.
    `.trim();

    setGeneratedPrompt(result);
    setPrepared(true);
    setNotice("Professional website development prompt generated successfully!");
  };

 
  const handlePrepare = () => {
    if (tool.id === "prompt") {
      generateProfessionalPrompt();
      return;
    }

    if (!prompt.trim()) {
      setNotice("Please enter a description first.");
      setPrepared(false);
      return;
    }

    const request = buildRequest(tool, prompt, values, files);

    setGeneratedPrompt(request);
    setPrepared(true);
    setNotice(`${tool.name} request prepared successfully!`);
  };
    

  const handleCopyGeneratedPrompt = async () => {
    const copied = await copyText(generatedPrompt);

    setNotice(
      copied
        ? "Generated professional prompt copied successfully!"
        : "Could not copy generated prompt."
    );
  };

  return (
    <div className="nex-image-layout nex-tool-layout">
      <div className="nex-image-heading">
        <div>
          <span className="nex-image-eyebrow">
            {config.eyebrow}
          </span>

          <h3>{config.title}</h3>
          <p>{config.desc}</p>
        </div>

        <div className="nex-image-heading-icon">
          {tool.icon}
        </div>
      </div>

      <div className="nex-image-workspace">
        <section className="nex-image-controls">
          <label
            className="nex-image-label"
            htmlFor={`prompt-${tool.id}`}
          >
            {tool.id === "prompt"
              ? "Enter your idea or rough prompt"
              : "Describe your idea"}
          </label>

          <textarea
            id={`prompt-${tool.id}`}
            className="nex-image-prompt"
            value={prompt}
            onChange={(event) => updatePrompt(event.target.value)}
            placeholder={config.prompt}
          />

          <div className="nex-image-prompt-footer">
            <span>
              Be clear and specific for better results
            </span>

            <span>{prompt.length} characters</span>
          </div>

          <div className="nex-tool-actions">
            <button
              type="button"
              onClick={() => updatePrompt("")}
            >
              Clear Prompt
            </button>

            <button
              type="button"
              onClick={handleCopy}
            >
              Copy Prompt
            </button>

            <button
              type="button"
              onClick={resetSettings}
            >
              Reset Settings
            </button>
          </div>

          <FileUpload
            toolId={tool.id}
            files={files}
            onFilesChange={setFiles}
          />

          <div className="nex-tool-fields">
            {config.fields.map((field) => (
              <div
                className="nex-image-option-group"
                key={field.key}
              >
                <StudioDropdown
                  id={`${tool.id}-${field.key}`}
                  label={field.label}
                  value={values[field.key]}
                  options={field.options}
                  onChange={(value) => {
                    setValues((current) => ({
                      ...current,
                      [field.key]: value
                    }));

                    setNotice("");
                    setPrepared(false);
                    setGeneratedPrompt("");
                  }}
                />
              </div>
            ))}
          </div>

          <button
            className="nex-image-generate"
            type="button"
            onClick={handlePrepare}
          >
            {tool.id === "prompt"
              ? "✦ Generate Professional Prompt"
              : `Prepare ${tool.name}`}
            <span>→</span>
          </button>

          <button
            className="nex-tool-copy-request"
            type="button"
            onClick={handleCopyRequest}
          >
            Copy Complete Request <span>↗</span>
          </button>

          {notice && (
            <p
              className="nex-tool-notice"
              role="status"
            >
              {notice}
            </p>
          )}

          {tool.id === "prompt" && generatedPrompt && (
            <div className="nex-generated-prompt">
              <div className="nex-generated-prompt-header">
                <div>
                  <span>✦ GENERATED RESULT</span>
                  <h4>Your Professional AI Prompt</h4>
                </div>

                <span className="nex-generated-status">
                  READY
                </span>
              </div>

              <textarea
                className="nex-generated-prompt-output"
                value={generatedPrompt}
                readOnly
                rows={16}
                aria-label="Generated professional prompt"
              />

              <button
                type="button"
                className="nex-generated-copy"
                onClick={handleCopyGeneratedPrompt}
              >
                Copy Generated Prompt <span>↗</span>
              </button>

              <p>
                This prompt was generated locally using your selected
                settings. Paste it into your chosen AI tool to use it.
              </p>
            </div>
          )}

          <p className="nex-image-disclaimer">
            {tool.id === "prompt"
              ? "Prompt generation works locally without a paid API. Other AI processing and file uploads require backend integration."
              : "Preview interface only. AI processing, actual file uploads and downloadable results require backend integration."}
          </p>
        </section>

        <ToolPreview
          tool={tool}
          config={config}
          prompt={prompt}
          values={values}
          prepared={prepared}
        />
      </div>

      <div className="nex-image-ideas">
        <span>TRY THESE IDEAS</span>

        <div>
          {config.ideas.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => updatePrompt(idea)}
            >
              {idea}
            </button>
          ))}
        </div>
      </div>

      <button
        className="nex-tool-back"
        type="button"
        onClick={onBack}
      >
        ← Back to all AI tools
      </button>
    </div>
  );
}

/* AI CHAT WORKSPACE */
function ChatWorkspace() {
  const [chats, setChats] = useState([
    { id: 1, title: "New conversation", messages: [] }
  ]);
  const [activeId, setActiveId] = useState(1);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");

  const activeChat = chats.find((chat) => chat.id === activeId) || chats[0];

  const createChat = () => {
    const id = createUniqueId();
    setChats((current) => [
      { id, title: "New conversation", messages: [] },
      ...current
    ]);
    setActiveId(id);
    setMessage("");
    setNotice("");
  };

  const sendMessage = () => {
    const clean = message.trim();
    if (!clean) return;

    setChats((current) => current.map((chat) =>
      chat.id === activeId
        ? {
            ...chat,
            title: chat.messages.length ? chat.title : clean.slice(0, 30),
            messages: [...chat.messages, { id: createUniqueId(), text: clean }]
          }
        : chat
    ));

    setMessage("");
    setNotice("Your message is saved in this frontend preview. AI replies require backend integration.");
  };

  const deleteChat = (id) => {
    const remaining = chats.filter((chat) => chat.id !== id);

    if (!remaining.length) {
      const fresh = {
        id: createUniqueId(),
        title: "New conversation",
        messages: []
      };
      setChats([fresh]);
      setActiveId(fresh.id);
      setNotice("");
      return;
    }

    setChats(remaining);

    if (activeId === id) {
      setActiveId(remaining[0].id);
      setNotice("");
    }
  };

  const clearChat = () => {
    setChats((current) => current.map((chat) =>
      chat.id === activeId
        ? { ...chat, messages: [], title: "New conversation" }
        : chat
    ));
    setNotice("This conversation has been cleared.");
  };

  const handleCopyMessage = async (text) => {
    const copied = await copyText(text);
    setNotice(copied ? "Message copied!" : "Could not copy message.");
  };

  return (
    <div className="nex-chat-layout">
      <aside className="nex-chat-sidebar">
        <button className="nex-chat-new" onClick={createChat} type="button">
          <span>＋</span> New Chat
        </button>

        <span className="nex-chat-history-title">RECENT CHATS</span>

        <div className="nex-chat-history">
          {chats.map((chat) => (
            <div
              className={`nex-chat-history-item ${activeId === chat.id ? "active" : ""}`}
              key={chat.id}
            >
              <button
                type="button"
                onClick={() => {
                  setActiveId(chat.id);
                  setNotice("");
                }}
              >
                <span>✦</span>
                <span>{chat.title}</span>
              </button>

              <button
                className="nex-chat-remove"
                type="button"
                onClick={() => deleteChat(chat.id)}
                aria-label="Delete chat"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="nex-chat-sidebar-note">
          <span>✧</span>
          <p>
            NEXORA AI
            <small>Your creative workspace</small>
          </p>
        </div>
      </aside>

      <main className="nex-chat-main">
        <header className="nex-chat-header">
          <div>
            <span className="nex-chat-avatar">✦</span>
            <div>
              <strong>NEXORA AI Chat</strong>
              <small>Frontend preview</small>
            </div>
          </div>

          <button
            type="button"
            onClick={clearChat}
            disabled={!activeChat?.messages.length}
          >
            Clear chat
          </button>
        </header>

        <div className="nex-chat-messages">
          {!activeChat?.messages.length ? (
            <div className="nex-chat-welcome">
              <div className="nex-chat-welcome-icon">✦</div>
              <h3>What can I help you with?</h3>
              <p>
                Ask a question, explore an idea or start creating something new.
              </p>

              <div className="nex-chat-suggestions">
                {[
                  "Help me build a website",
                  "Explain React for beginners",
                  "Create a business plan",
                  "Write a professional email"
                ].map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setMessage(item)}
                  >
                    <span>✧</span>
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeChat.messages.map((item) => (
              <div className="nex-chat-message" key={item.id}>
                <span className="nex-chat-user-avatar">YOU</span>

                <div className="nex-chat-message-content">
                  <div className="nex-chat-message-meta">
                    <strong>You</strong>
                    <small>Just now</small>
                  </div>

                  <p>{item.text}</p>

                  <button
                    className="nex-chat-copy"
                    type="button"
                    onClick={() => handleCopyMessage(item.text)}
                  >
                    Copy message
                  </button>
                </div>
              </div>
            ))
          )}

          {notice && (
            <div className="nex-chat-preview-notice">
              <span>✧</span>
              <p>{notice}</p>
            </div>
          )}
        </div>

        <div className="nex-chat-composer">
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Message NEXORA AI..."
          />

          <div className="nex-chat-composer-bottom">
            <span>Enter to send · Shift + Enter for a new line</span>

            <button
              type="button"
              onClick={sendMessage}
              disabled={!message.trim()}
            >
              Send <span>➤</span>
            </button>
          </div>
        </div>

        <p className="nex-chat-disclaimer">
          AI responses are not connected yet. This is a frontend preview.
        </p>
      </main>
    </div>
  );
}

/* IMAGE GENERATOR WORKSPACE */
function ImageWorkspace() {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("Realistic");
  const [ratio, setRatio] = useState("1:1 Square");
  const [count, setCount] = useState("1 Image");
  const [files, setFiles] = useState([]);
  const [notice, setNotice] = useState("");
  const [prepared, setPrepared] = useState(false);

  const ideas = [
    "A futuristic city at sunset",
    "Luxury perfume product photography",
    "Minimal 3D abstract artwork"
  ];

  const updatePrompt = (value) => {
    setPrompt(value);
    setNotice("");
    setPrepared(false);
  };

  const resetSettings = () => {
    setPrompt("");
    setStyle("Realistic");
    setRatio("1:1 Square");
    setCount("1 Image");
    setFiles([]);
    setNotice("Image settings reset successfully.");
    setPrepared(false);
  };

  const handleCopy = async () => {
    const copied = await copyText(prompt);
    setNotice(
      copied
        ? "Image prompt copied!"
        : "Enter a prompt first or copy it manually."
    );
  };

  const handlePrepare = () => {
    if (!prompt.trim()) {
      setNotice("Please describe the image you want first.");
      setPrepared(false);
      return;
    }

    setPrepared(true);
    setNotice("Your image settings are ready. Real image generation requires API integration.");
  };

  const handleCopyRequest = async () => {
    if (!prompt.trim()) {
      setNotice("Enter an image description first.");
      return;
    }

    const request = [
      "NEXORA AI IMAGE GENERATION REQUEST",
      "",
      `Description: ${prompt.trim()}`,
      `Visual style: ${style}`,
      `Aspect ratio: ${ratio}`,
      `Quantity: ${count}`,
      "",
      "ATTACHED FILES:",
      ...(files.length
        ? files.map((file) => `${file.name} (${(file.size / 1024).toFixed(1)} KB)`)
        : ["No files attached"]),
      "",
      "Status: Prepared frontend request. Actual file upload and AI provider integration required."
    ].join("\n");

    const copied = await copyText(request);

    setNotice(
      copied
        ? "Complete image request copied!"
        : "Could not copy request."
    );
  };

  return (
    <div className="nex-image-layout">
      <div className="nex-image-heading">
        <div>
          <span className="nex-image-eyebrow">AI IMAGE STUDIO</span>
          <h3>
            Create visuals from <span>your imagination.</span>
          </h3>
          <p>
            Describe your idea, choose a style and configure your image.
          </p>
        </div>

        <div className="nex-image-heading-icon">▧</div>
      </div>

      <div className="nex-image-workspace">
        <section className="nex-image-controls">
          <label className="nex-image-label" htmlFor="nex-image-prompt">
            Image description
          </label>

          <textarea
            id="nex-image-prompt"
            className="nex-image-prompt"
            value={prompt}
            onChange={(event) => updatePrompt(event.target.value)}
            placeholder="A cinematic futuristic city with glowing lights, beautiful architecture..."
          />

          <div className="nex-image-prompt-footer">
            <span>Describe the image you want</span>
            <span>{prompt.length} characters</span>
          </div>

          <div className="nex-tool-actions">
            <button type="button" onClick={() => updatePrompt("")}>
              Clear Prompt
            </button>
            <button type="button" onClick={handleCopy}>
              Copy Prompt
            </button>
            <button type="button" onClick={resetSettings}>
              Reset Settings
            </button>
          </div>

          {/* IMAGE FILE UPLOAD */}
          <FileUpload
            toolId="image"
            files={files}
            onFilesChange={setFiles}
          />

          <div className="nex-image-option-group">
            <span className="nex-image-label">Visual style</span>

            <div className="nex-image-style-grid">
              {[
                "Realistic",
                "3D Render",
                "Anime",
                "Digital Art",
                "Cinematic",
                "Minimalist"
              ].map((item) => (
                <button
                  className={`nex-image-style ${style === item ? "active" : ""}`}
                  key={item}
                  type="button"
                  onClick={() => {
                    setStyle(item);
                    setNotice("");
                    setPrepared(false);
                  }}
                >
                  <span>✧</span>
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="nex-image-settings">
            <div className="nex-image-option-group">
              <StudioDropdown
                id="nex-image-ratio"
                label="Aspect ratio"
                value={ratio}
                options={[
                  "1:1 Square",
                  "16:9 Landscape",
                  "9:16 Portrait",
                  "4:3 Classic"
                ]}
                onChange={(value) => {
                  setRatio(value);
                  setNotice("");
                  setPrepared(false);
                }}
              />
            </div>

            <div className="nex-image-option-group">
              <StudioDropdown
                id="nex-image-count"
                label="Image quantity"
                value={count}
                options={[
                  "1 Image",
                  "2 Images",
                  "3 Images",
                  "4 Images"
                ]}
                onChange={(value) => {
                  setCount(value);
                  setNotice("");
                  setPrepared(false);
                }}
              />
            </div>
          </div>

          <button
            className="nex-image-generate"
            type="button"
            onClick={handlePrepare}
          >
            ✦ Prepare Image <span>→</span>
          </button>

          <button
            className="nex-tool-copy-request"
            type="button"
            onClick={handleCopyRequest}
          >
            Copy Complete Request <span>↗</span>
          </button>

          {notice && (
            <p className="nex-tool-notice" role="status">
              {notice}
            </p>
          )}

          <p className="nex-image-disclaimer">
            Frontend preview only. Actual image upload and generation require a connected backend and AI provider.
          </p>
        </section>

        <section className="nex-image-preview">
          <div className="nex-image-preview-top">
            <span>IMAGE PREVIEW</span>
            <span>{prepared ? "● PREPARED" : "● READY"}</span>
          </div>

          <div className="nex-image-preview-area">
            <div className="nex-image-preview-art">
              <div className="nex-image-preview-symbol">✧</div>

              <strong>
                {prepared
                  ? "Image request prepared"
                  : "Your creation starts here"}
              </strong>

              <p>
                {prepared
                  ? prompt
                  : "Your generated image preview will appear in this workspace when image generation is connected."}
              </p>
            </div>
          </div>

          <div className="nex-image-preview-details">
            <div>
              <small>STYLE</small>
              <strong>{style}</strong>
            </div>

            <div>
              <small>RATIO</small>
              <strong>{ratio}</strong>
            </div>

            <div>
              <small>QUANTITY</small>
              <strong>{count}</strong>
            </div>

            <div>
              <small>FILES</small>
              <strong>{files.length} Attached</strong>
            </div>
          </div>
        </section>
      </div>

      <div className="nex-image-ideas">
        <span>NEED SOME INSPIRATION?</span>

        <div>
          {ideas.map((idea) => (
            <button
              type="button"
              key={idea}
              onClick={() => updatePrompt(idea)}
            >
              {idea}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* MAIN AI STUDIO */
export default function AIStudio() {
  const [selectedTool, setSelectedTool] = useState("chat");
  const [activeCategory, setActiveCategory] = useState("All Tools");
  const [search, setSearch] = useState("");

  const filteredTools = useMemo(() => tools.filter((tool) => {
    const matchesCategory =
      activeCategory === "All Tools" || tool.category === activeCategory;

    const query = search.toLowerCase().trim();

    const matchesSearch =
      !query ||
      `${tool.name} ${tool.desc} ${tool.category}`
        .toLowerCase()
        .includes(query);

    return matchesCategory && matchesSearch;
  }), [activeCategory, search]);

  const selected = tools.find((tool) => tool.id === selectedTool);

  const openTool = (id) => {
    setSelectedTool(id);

    document
      .querySelector(".ai-studio-workspace")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const clearFilters = () => {
    setSearch("");
    setActiveCategory("All Tools");
  };

  return (
    <section className="ai-studio-section" id="ai-studio">
      <div className="ai-studio-container">
        <div className="ai-studio-heading">
          <div className="ai-studio-eyebrow">
            <span /> NEXORA AI ECOSYSTEM
          </div>

          <h2>
            One platform. <span>Every AI tool.</span>
          </h2>

          <p>
            Explore a connected workspace for creativity, productivity,
            development and business workflows.
          </p>
        </div>

        <div className="ai-studio-workspace">
          <div className="studio-topbar">
            <div className="studio-brand">
              <span className="studio-brand-icon">✦</span>
              <span>
                NEXORA <small>AI STUDIO</small>
              </span>
            </div>

            <div className="studio-status">
              <span /> FRONTEND PREVIEW
            </div>
          </div>

          {selectedTool === "chat" ? (
            <ChatWorkspace key="chat" />
          ) : selectedTool === "image" ? (
            <ImageWorkspace key="image" />
          ) : selected ? (
            <ToolWorkspace
              key={selected.id}
              tool={selected}
              onBack={() => setSelectedTool("chat")}
            />
          ) : null}

          <div className="studio-bottom">
            <span>ONE PLATFORM. EVERY AI TOOL.</span>
            <span>POWERED BY NEXORA</span>
          </div>
        </div>

        <div className="ai-tools-library">
          <div className="ai-tools-heading">
            <div>
              <span className="ai-tools-eyebrow">
                EXPLORE THE ECOSYSTEM
              </span>

              <h2>
                Discover your <span>AI tools.</span>
              </h2>

              <p>
                Choose a tool to open its dedicated workspace.
              </p>
            </div>

            <div className="ai-tools-count">
              <strong>14</strong>
              <span>AI TOOLS</span>
            </div>
          </div>

          <div className="ai-tools-controls">
            <div className="ai-tools-categories">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={activeCategory === category ? "active" : ""}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <input
              className="ai-tools-search"
              type="search"
              placeholder="Search AI tools..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {filteredTools.length ? (
            <div className="ai-tools-grid">
              {filteredTools.map((tool) => (
                <button
                  type="button"
                  className={`ai-tool-card ${selectedTool === tool.id ? "selected" : ""}`}
                  key={tool.id}
                  onClick={() => openTool(tool.id)}
                >
                  <div className="ai-tool-card-top">
                    <span className="ai-tool-icon">{tool.icon}</span>
                    <span className="ai-tool-tag">{tool.tag}</span>
                  </div>

                  <span className="ai-tool-category">
                    {tool.category}
                  </span>

                  <strong>{tool.name}</strong>

                  <p>{tool.desc}</p>

                  <span className="ai-tool-open">
                    Open workspace <span>↗</span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="ai-tools-empty">
              <strong>No tools found</strong>
              <p>Try another search term or category.</p>

              <button type="button" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          )}

          <p className="ai-tools-disclaimer">
            Tool interfaces are frontend previews. Real AI features,
            generation, file processing and integrations will be activated
            during backend development.
          </p>
        </div>
      </div>
    </section>
  );
}