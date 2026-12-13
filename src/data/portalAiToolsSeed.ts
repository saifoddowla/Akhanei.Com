/**
 * @license
 * Akhanei (এখানেই) — Phase 4 Group 2 AI Tools Directory Seed Data
 * Curated, bilingual (bn/en) AI & productivity tools with verified official URLs,
 * honest pricing tiers, Bangla readiness ratings, and transparent strengths/limitations.
 */

import type { PortalAiTool } from '../types/portal.ts';

export const INITIAL_PORTAL_AI_TOOLS: Omit<PortalAiTool, 'createdAt'>[] = [
  {
    id: 'ai_01',
    slug: 'chatgpt',
    nameBn: 'ChatGPT (OpenAI)',
    nameEn: 'ChatGPT (OpenAI)',
    taglineBn: 'বাংলা ও ইংরেজি লেখা, গবেষণা, কোডিং ও ভয়েস সহায়তার বহুমুখী এআই অ্যাসিস্ট্যান্ট',
    taglineEn: 'Versatile conversational AI for writing, coding, reasoning, and data analysis',
    descriptionBn:
      'ব্যবসায়িক ইমেইল, বাংলা কপিরাইটিং, কোড ডিবাগিং, ডকুমেন্ট বিশ্লেষণ এবং ভয়েস কথোপকথনের জন্য বিশ্বজুড়ে বহুল ব্যবহৃত মাল্টিমোডাল এআই প্ল্যাটফর্ম।',
    descriptionEn:
      'General-purpose multimodal AI assistant widely used for drafting, research synthesis, coding help, spreadsheet analysis, and voice interaction.',
    category: 'writing_content',
    pricingModel: 'freemium',
    pricingNoteBn: 'ফ্রি প্ল্যান উপলব্ধ; অতিরিক্ত লিমিট ও প্লাস ফিচারের জন্য মাসিক পেইড প্ল্যান।',
    pricingNoteEn: 'Free tier available with usage caps; paid plans unlock higher limits and advanced tools.',
    logoUrl: '/assets/images/fcommerce_ai_prompt_pack_1794989793171.jpg',
    officialUrl: 'https://chatgpt.com',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: true,
    banglaSupport: 'full',
    platforms: ['Web', 'iOS', 'Android', 'Desktop', 'API'],
    keyFeaturesBn: [
      'বাংলা ও ইংরেজি ভাষায় সাবলীল কনটেন্ট ও ইমেইল ড্রাফটিং',
      'ফাইল, PDF ও ছবি আপলোড করে সারসংক্ষেপ ও বিশ্লেষণ',
      'কাস্টম নির্দেশনা ও প্রজেক্ট ওয়ার্কস্পেস সুবিধা'
    ],
    keyFeaturesEn: [
      'Fluent Bengali and English writing, translation, and editing',
      'File, PDF, and image analysis directly in chat',
      'Code generation, debugging, and custom GPT workflows'
    ],
    useCasesBn: [
      'এফ-কমার্স পণ্যের বর্ণনা ও কাস্টমার রিপ্লাই তৈরি',
      'ফ্রিল্যান্সিং প্রপোজাল ও ব্লগ আউটলাইন প্রস্তুত',
      'প্রোগ্রামিং সমস্যা সমাধান ও SQL/Excel ফর্মুলা লেখা'
    ],
    useCasesEn: [
      'Drafting F-commerce product copy and customer replies',
      'Freelance proposals, study notes, and content outlines',
      'Debugging code and writing Excel/SQL formulas'
    ],
    prosBn: ['বাংলা ভাষা বোঝা ও লেখায় শক্তিশালী দক্ষতা', 'মোবাইল ও ডেস্কটপ অ্যাপ সবখানেই সহজলভ্য'],
    prosEn: ['Strong Bengali comprehension and generation', 'Available across Web, iOS, Android, and Desktop'],
    limitationsBn: [
      'সংবেদনশীল তথ্য বা সংখ্যা যাচাই না করে সরাসরি প্রকাশ করা উচিত নয়',
      'ফ্রি টিয়ারে ভারী ব্যবহারের ক্ষেত্রে দৈনিক লিমিট প্রযোজ্য'
    ],
    limitationsEn: [
      'Outputs must be fact-checked for critical facts and legal/tax figures',
      'Free tier enforces message caps on flagship models'
    ],
    lastVerifiedAt: '2026-12-08T08:00:00Z',
    isPublished: true
  },
  {
    id: 'ai_02',
    slug: 'google-gemini',
    nameBn: 'Google Gemini',
    nameEn: 'Google Gemini',
    taglineBn: 'গুগল ইকোসিস্টেম, দীর্ঘ ডকুমেন্ট ও বাংলা গবেষণা সহায়ক এআই',
    taglineEn: 'Multimodal AI integrated with Google Workspace, long-context files, and search',
    descriptionBn:
      'দীর্ঘ PDF, ভিডিও বা কোডবেস বিশ্লেষণ এবং Gmail/Docs/Drive ওয়ার্কফ্লোর সাথে সমন্বিত গবেষণার জন্য কার্যকর মাল্টিমোডাল এআই টুল।',
    descriptionEn:
      'Google multimodal assistant designed for long-context document comprehension, bilingual reasoning, and deep Workspace integration.',
    category: 'research_learning',
    pricingModel: 'freemium',
    pricingNoteBn: 'বিনামূল্যে ব্যবহারযোগ্য; Google One AI প্রিমিয়াম প্ল্যানে অতিরিক্ত সুবিধা।',
    pricingNoteEn: 'Free web & mobile access; paid tiers expand context limits and Workspace integration.',
    logoUrl: '/assets/images/ai_coding_automation_pack_1794989791559.jpg',
    officialUrl: 'https://gemini.google.com',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: true,
    banglaSupport: 'full',
    platforms: ['Web', 'iOS', 'Android', 'API'],
    keyFeaturesBn: [
      'বিশাল ডকুমেন্ট ও গবেষণা পেপার একসাথে পড়ার দীর্ঘ কনটেক্সট উইন্ডো',
      'বাংলা অনুবাদ, সারসংক্ষেপ ও শিক্ষামূলক ব্যাখ্যা',
      'গুগল ডক্স, শীটস ও জিমেইলের সাথে সরাসরি সমন্বয়'
    ],
    keyFeaturesEn: [
      'Large context window for lengthy PDFs and research papers',
      'Natural Bengali explanations, summaries, and Q&A',
      'Direct export to Google Docs and Gmail workflows'
    ],
    useCasesBn: [
      'বিশ্ববিদ্যালয় শিক্ষার্থীদের অ্যাসাইনমেন্ট ও থিসিস রিসার্চ',
      'বড় পিডিএফ ও রিপোর্ট থেকে মূল তথ্য বের করা',
      'বাংলা-ইংরেজি দ্বিভাষিক প্রফেশনাল ডকুমেন্টেশন'
    ],
    useCasesEn: [
      'Academic research synthesis and study guides',
      'Extracting action items from multi-page PDF reports',
      'Bilingual Bengali-English business documentation'
    ],
    prosBn: ['বাংলায় নির্ভুল সারসংক্ষেপ ও গুগল ড্রাইভ সুবিধা', 'বিনামূল্যে শক্তিশালী মাল্টিমোডাল অভিজ্ঞতা'],
    prosEn: ['Strong long-document reasoning and Bangla support', 'Seamless Google account convenience'],
    limitationsBn: [
      'ব্যক্তিগত Workspace ইন্টিগ্রেশনের জন্য পেইড সাবস্ক্রিপশন প্রয়োজন হতে পারে',
      'সাম্প্রতিক ডেটা যাচাইয়ে মূল উৎস দেখা জরুরি'
    ],
    limitationsEn: [
      'Workspace inline features require eligible paid plans',
      'Always verify citations against primary sources'
    ],
    lastVerifiedAt: '2026-12-08T08:00:00Z',
    isPublished: true
  },
  {
    id: 'ai_03',
    slug: 'claude-ai',
    nameBn: 'Claude (Anthropic)',
    nameEn: 'Claude (Anthropic)',
    taglineBn: 'গভীর বিশ্লেষণ, দীর্ঘ আর্টিকেল ও পরিচ্ছন্ন কোডিং আর্কিটেকচারের জন্য নির্ভরযোগ্য এআই',
    taglineEn: 'Thoughtful long-form writing, structured analysis, and software engineering assistant',
    descriptionBn:
      'জটিল কোডিং প্রজেক্ট, নীতিমালা/চুক্তিপত্র পর্যালোচনা এবং প্রাকৃতিক মানসম্মত বাংলা-ইংরেজি আর্টিকেল রচনার জন্য অত্যন্ত জনপ্রিয় এআই।',
    descriptionEn:
      'Known for clear long-form prose, deep code refactoring, Artifacts previews, and nuanced handling of complex instructions.',
    category: 'coding_dev',
    pricingModel: 'freemium',
    pricingNoteBn: 'সীমিত ফ্রি ব্যবহার; নিয়মিত কোডিং ও প্রজেক্ট কাজের জন্য প্রো প্ল্যান।',
    pricingNoteEn: 'Free tier with daily usage cap; Pro/Team plans increase message allowance.',
    logoUrl: '/assets/images/multivendor_code_screen_1794989787508.jpg',
    officialUrl: 'https://claude.ai',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: true,
    banglaSupport: 'full',
    platforms: ['Web', 'iOS', 'Android', 'Desktop', 'API'],
    keyFeaturesBn: [
      'Artifacts প্যানেলে সরাসরি React/HTML ও ডকুমেন্ট প্রিভিউ',
      'বড় কোড ফাইল বিশ্লেষণ ও বাগ ফিক্সিংয়ে উচ্চ নির্ভুলতা',
      'যান্ত্রিক শব্দ এড়িয়ে প্রাঞ্জল লেখার মান'
    ],
    keyFeaturesEn: [
      'Live Artifacts side-panel for code, SVG, and documents',
      'High-accuracy software architecture and refactoring help',
      'Natural, structured long-form editorial tone'
    ],
    useCasesBn: [
      'সফটওয়্যার ডেভেলপারদের ফুল-স্ট্যাক কোড রিভিউ',
      'বাংলা নলেজ গাইড ও প্রফেশনাল ডকুমেন্ট সম্পাদনা',
      'ক্লায়েন্ট রিপোর্ট ও টেকনিক্যাল স্পেসিফিকেশন লেখা'
    ],
    useCasesEn: [
      'Full-stack code reviews and TypeScript debugging',
      'Editorial drafting and technical documentation',
      'Structuring business specs and SOPs'
    ],
    prosBn: ['কোডিং ও দীর্ঘ টেক্সট বিশ্লেষণে অত্যন্ত পরিচ্ছন্ন ফলাফল', 'Artifacts ফিচারে তাৎক্ষণিক প্রিভিউ'],
    prosEn: ['Clean code output and fewer hallucinations on instructions', 'Built-in interactive Artifacts preview'],
    limitationsBn: [
      'পিক আওয়ারে ফ্রি ইউজারদের মেসেজ লিমিট দ্রুত শেষ হতে পারে',
      'ইমেজ জেনারেশন বিল্ট-ইন নয়'
    ],
    limitationsEn: [
      'Free tier session limits tighten during peak hours',
      'Does not natively generate raster images'
    ],
    lastVerifiedAt: '2026-12-08T07:30:00Z',
    isPublished: true
  },
  {
    id: 'ai_04',
    slug: 'perplexity-ai',
    nameBn: 'Perplexity AI',
    nameEn: 'Perplexity AI',
    taglineBn: 'সরাসরি ওয়েব সোর্স ও রেফারেন্স লিংকসহ রিয়েল-টাইম গবেষণা সার্চ ইঞ্জিন',
    taglineEn: 'Answer engine providing live web citations and verifiable research summaries',
    descriptionBn:
      'সাধারণ চ্যাটবটের বদলে প্রতিটি তথ্যের পাশে প্রকৃত ওয়েবসাইটের সোর্স লিংক দিয়ে দ্রুত ফ্যাক্ট-চেকিং ও মার্কেট রিসার্চ করার টুল।',
    descriptionEn:
      'AI search & answer engine that retrieves real-time web results and attaches inline clickable source citations to every claim.',
    category: 'research_learning',
    pricingModel: 'freemium',
    pricingNoteBn: 'ফ্রি সার্চ আনলিমিটেড; প্রো রিসার্চে দৈনিক সীমিত ফ্রি কুয়েরি।',
    pricingNoteEn: 'Unlimited quick searches free; Pro Research mode includes limited daily free runs.',
    logoUrl: '/assets/images/bangla_news_portal_theme_1794989793436.jpg',
    officialUrl: 'https://www.perplexity.ai',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: true,
    banglaSupport: 'full',
    platforms: ['Web', 'iOS', 'Android', 'Desktop'],
    keyFeaturesBn: [
      'প্রতিটি তথ্যের পাশে মূল ওয়েবসাইটের ক্লিকেবল রেফারেন্স লিংক',
      'একাডেমিক পেপার, নিউজ ও মার্কেট ট্রেন্ড আলাদা ফিল্টার',
      'বাংলা ও ইংরেজি উভয় প্রশ্নেই দ্রুত ফ্যাক্ট-চেকিং'
    ],
    keyFeaturesEn: [
      'Inline numbered web citations for quick verification',
      'Academic, web, and multi-step Pro Research modes',
      'Follow-up contextual questions on cited sources'
    ],
    useCasesBn: [
      'বাংলাদেশ সরকারি নীতিমালা, ভ্যাট বা চাকরির সার্কুলারের মূল লিংক খোঁজা',
      'প্রতিযোগী বাজার বিশ্লেষণ ও কনটেন্ট ফ্যাক্ট-চেক',
      'সাংবাদিকতা ও একাডেমিক রেফারেন্স সংগ্রহ'
    ],
    useCasesEn: [
      'Finding primary official portal links and regulatory updates',
      'Market research and competitive fact-checking',
      'Academic literature and news verification'
    ],
    prosBn: ['রেফারেন্স লিংক থাকায় ভুল তথ্যের ঝুঁকি কম', 'ফ্রি ভার্সনেই প্রাত্যহিক রিসার্চের জন্য যথেষ্ট'],
    prosEn: ['Verifiable source citations reduce guesswork', 'Fast, clean interface with zero clutter'],
    limitationsBn: [
      'প্রাইভেট পিডিএফ বা গভীর ক্রিয়েটিভ রাইটিংয়ের জন্য নয়',
      'উৎস লিংক নিজে খুলে নিশ্চিত হওয়া ভালো'
    ],
    limitationsEn: [
      'Less suited for creative fiction compared to general chat models',
      'Linked web pages should still be checked directly'
    ],
    lastVerifiedAt: '2026-12-08T07:00:00Z',
    isPublished: true
  },
  {
    id: 'ai_05',
    slug: 'cursor-ai-editor',
    nameBn: 'Cursor AI Code Editor',
    nameEn: 'Cursor AI Code Editor',
    taglineBn: 'সম্পূর্ণ কোডবেস বুঝে কোড লেখা, রিফ্যাক্টর ও বাগ ফিক্স করার এআই আইডিই',
    taglineEn: 'AI-native code editor built for multi-file refactoring and codebase chat',
    descriptionBn:
      'VS Code ভিত্তিক আধুনিক ডেভেলপার এডিটর, যা পুরো প্রজেক্ট ফোল্ডার ইনডেক্স করে মাল্টি-ফাইল এডিটিং ও টার্মিনাল ডায়াগনসিস সহজ করে।',
    descriptionEn:
      'Fork of VS Code with codebase-wide context indexing, multi-file Agent edits, and smart inline autocomplete.',
    category: 'coding_dev',
    pricingModel: 'freemium',
    pricingNoteBn: 'হবি (Free) প্ল্যানে সীমিত প্রিমিয়াম রিকোয়েস্ট; প্রো টিয়ার মাসিক সাবস্ক্রিপশন।',
    pricingNoteEn: 'Hobby free tier with monthly allowance; Pro subscription for daily engineering.',
    logoUrl: '/assets/images/multivendor_code_screen_1794989787508.jpg',
    officialUrl: 'https://cursor.com',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: false,
    banglaSupport: 'partial',
    platforms: ['Desktop'],
    keyFeaturesBn: [
      'সম্পূর্ণ প্রজেক্ট ফাইল ও টাইপ ডেফিনিশন বুঝে সাজেশন',
      'VS Code এক্সটেনশন ও সেটিংস সরাসরি ইম্পোর্ট',
      'একাধিক ফাইলে একসাথে ডিফ প্রিভিউসহ পরিবর্তন'
    ],
    keyFeaturesEn: [
      'Full-repository semantic indexing and inline diff reviews',
      'Direct import of existing VS Code extensions and keybindings',
      'Multi-file Composer/Agent edits with terminal checks'
    ],
    useCasesBn: [
      'বাংলাদেশি সফটওয়্যার এজেন্সি ও ফ্রিল্যান্সারদের দ্রুত ওয়েব অ্যাপ তৈরি',
      'বড় লিগ্যাসি প্রজেক্টে টাইপস্ক্রিপ্ট মাইগ্রেশন',
      'API ও ডাটাবেস স্কিমা ইন্টিগ্রেশন'
    ],
    useCasesEn: [
      'Rapid React, Node.js, and TypeScript feature delivery',
      'Refactoring legacy codebases safely with diff previews',
      'Automated test & lint fix loops'
    ],
    prosBn: ['VS Code ব্যবহারকারীরা মুহূর্তেই অভ্যস্ত হতে পারেন', 'কোডবেস কনটেক্সট অত্যন্ত শক্তিশালী'],
    prosEn: ['Familiar VS Code workflow', 'Accurate multi-file repository context'],
    limitationsBn: [
      'শুধুমাত্র ডেস্কটপ (Windows/macOS/Linux) অ্যাপ',
      'ফ্রি টিয়ারে প্রিমিয়াম মডেল কোটা সীমিত'
    ],
    limitationsEn: [
      'Desktop application only (no web IDE)',
      'Free tier fast requests run out under heavy daily coding'
    ],
    lastVerifiedAt: '2026-12-07T18:00:00Z',
    isPublished: true
  },
  {
    id: 'ai_06',
    slug: 'github-copilot',
    nameBn: 'GitHub Copilot',
    nameEn: 'GitHub Copilot',
    taglineBn: 'VS Code, JetBrains ও GitHub PR ওয়ার্কফ্লোতে বিল্ট-ইন কোডিং পেয়ার প্রোগ্রামার',
    taglineEn: 'AI coding assistant inside VS Code, JetBrains IDEs, and GitHub pull requests',
    descriptionBn:
      'জনপ্রিয় সকল কোড এডিটরে রিয়েল-টাইম কোড অটোকমপ্লিট, ইউনিট টেস্ট জেনারেশন এবং পুল রিকোয়েস্ট রিভিউয়ের নির্ভরযোগ্য টুল।',
    descriptionEn:
      'Integrated developer assistant supporting inline completions, chat, and pull request reviews across major IDEs.',
    category: 'coding_dev',
    pricingModel: 'freemium',
    pricingNoteBn: 'GitHub Copilot Free টিয়ার উপলব্ধ; শিক্ষার্থী/ওপেন-সোর্স মেইনটেইনারদের জন্য ফ্রি অ্যাক্সেস।',
    pricingNoteEn: 'Copilot Free tier available; verified students and OSS maintainers qualify for free Pro.',
    logoUrl: '/assets/images/edubangla_school_erp_1794989911313.jpg',
    officialUrl: 'https://github.com/features/copilot',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: false,
    banglaSupport: 'partial',
    platforms: ['Desktop', 'Web', 'IDE'],
    keyFeaturesBn: [
      'VS Code, JetBrains, Xcode ও Neovim-এ সরাসরি কাজ করে',
      'শিক্ষার্থীদের GitHub Education প্যাকের মাধ্যমে বিনামূল্যে ব্যবহার',
      'গিট কমিট মেসেজ ও ইউনিট টেস্ট অটোমেশন'
    ],
    keyFeaturesEn: [
      'Works natively across VS Code, JetBrains, and GitHub.com',
      'Free Pro access for verified students via GitHub Education',
      'Unit test generation and PR diff explanations'
    ],
    useCasesBn: [
      'বিশ্ববিদ্যালয়ের CSE শিক্ষার্থীদের প্রজেক্ট ও অ্যালগরিদম প্র্যাকটিস',
      'টিম রিপোজিটরিতে কোড রিভিউ ও বয়লারপ্লেট কমানো'
    ],
    useCasesEn: [
      'University CS projects and rapid boilerplate completion',
      'Enterprise IDE workflows with strict repo governance'
    ],
    prosBn: ['ছাত্রদের জন্য ভেরিফায়েড ফ্রি সুবিধা', 'প্রায় সব জনপ্রিয় IDE-তে প্লাগইন সাপোর্ট'],
    prosEn: ['Free tier & student eligibility', 'Broad IDE ecosystem support'],
    limitationsBn: [
      'অটোকমপ্লিট সাজেশন সিকিউরিটি ও লজিক যাচাই করে নেওয়া উচিত',
      'ফ্রি টিয়ারে মাসিক কমপ্লিশন কোটা সীমিত'
    ],
    limitationsEn: [
      'Generated snippets still require human security review',
      'Monthly completions capped on Copilot Free'
    ],
    lastVerifiedAt: '2026-12-07T15:00:00Z',
    isPublished: true
  },
  {
    id: 'ai_07',
    slug: 'canva-magic-studio',
    nameBn: 'Canva (Magic Studio)',
    nameEn: 'Canva (Magic Studio)',
    taglineBn: 'এফ-কমার্স ব্যানার, সোশ্যাল পোস্ট, প্রোডাক্ট ব্যাকগ্রাউন্ড ও প্রেজেন্টেশন ডিজাইন এআই',
    taglineEn: 'Accessible graphic design platform with AI background removal and ad layouts',
    descriptionBn:
      'কোনো জটিল ফটোশপ দক্ষতা ছাড়াই ফেসবুক অ্যাড ব্যানার, ইউটিউব থাম্বনেইল, ব্যাকগ্রাউন্ড রিমুভ ও বাংলা ফন্টসহ পোস্টার তৈরির সহজ প্ল্যাটফর্ম।',
    descriptionEn:
      'Drag-and-drop visual suite combining thousands of templates with AI photo cleanup, resizing, and copy tools.',
    category: 'image_design',
    pricingModel: 'freemium',
    pricingNoteBn: 'বেসিক ডিজাইন সম্পূর্ণ ফ্রি; ম্যাজিক রিসাইজ ও ব্যাকগ্রাউন্ড রিমুভার প্রো প্ল্যানে।',
    pricingNoteEn: 'Core editor and templates are free; Magic Resize and BG Remover require Pro.',
    logoUrl: '/assets/images/eid_social_canva_pack_1794989790404.jpg',
    officialUrl: 'https://www.canva.com',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: true,
    banglaSupport: 'partial',
    platforms: ['Web', 'iOS', 'Android', 'Desktop'],
    keyFeaturesBn: [
      'রেডিমেড সোশ্যাল মিডিয়া, ফ্লায়ার ও ইউটিউব থাম্বনেইল টেমপ্লেট',
      '১-ক্লিকে ছবির ব্যাকগ্রাউন্ড রিমুভ ও অবাঞ্ছিত বস্তু মুছে ফেলা',
      'টিমের সাথে রিয়েল-টাইমে ডিজাইন শেয়ার ও এডিটিং'
    ],
    keyFeaturesEn: [
      'Extensive template library for social ads, flyers, and decks',
      '1-click background remover and Magic Eraser tools',
      'Real-time team collaboration links'
    ],
    useCasesBn: [
      'বাংলাদেশি অনলাইন শপ ও বুটিকের দৈনন্দিন ফেসবুক পোস্ট ডিজাইন',
      'ক্লাস প্রেজেন্টেশন, সিভি ও বিজনেস কার্ড তৈরি'
    ],
    useCasesEn: [
      'Daily F-commerce promo banners and catalog graphics',
      'Quick pitch decks, resumes, and event posters'
    ],
    prosBn: ['নতুনদের জন্য শেখা সবচেয়ে সহজ', 'মোবাইল অ্যাপেই পুরো ডিজাইন করা যায়'],
    prosEn: ['Beginner-friendly drag-and-drop workflow', 'Great mobile & web parity'],
    limitationsBn: [
      'অ্যাডভান্সড বাংলা টাইপোগ্রাফি কের্নিংয়ে সীমাবদ্ধতা থাকতে পারে',
      'অধিকাংশ AI Magic টুলস Pro সাবস্ক্রিপশনে সীমাবদ্ধ'
    ],
    limitationsEn: [
      'Complex Bengali ligatures/typography control is basic compared to Illustrator',
      'Key AI photo tools require Pro subscription'
    ],
    lastVerifiedAt: '2026-12-08T06:30:00Z',
    isPublished: true
  },
  {
    id: 'ai_08',
    slug: 'google-notebooklm',
    nameBn: 'NotebookLM (Google)',
    nameEn: 'NotebookLM (Google)',
    taglineBn: 'আপনার নিজস্ব PDF, লেকচার নোট ও ডকুমেন্ট থেকে সোর্স-ভিত্তিক নোট ও অডিও সারসংক্ষেপ',
    taglineEn: 'Source-grounded AI research notebook for your own PDFs, slides, and docs',
    descriptionBn:
      'বাইরের অনুমান ছাড়াই শুধুমাত্র আপনার আপলোড করা বই, PDF, গুগল ডকস বা ইউটিউব লিংকের ভেতর থেকে উদ্ধৃতিসহ প্রশ্নোত্তর ও স্টাডি গাইড তৈরি করে।',
    descriptionEn:
      'Upload PDFs, Google Docs, or web links and get grounded Q&A, study guides, and audio overviews strictly citing your files.',
    category: 'research_learning',
    pricingModel: 'free',
    pricingNoteBn: 'সাধারণ ব্যবহারকারীদের জন্য সম্পূর্ণ বিনামূল্যে ব্যবহারযোগ্য (Google অ্যাকাউন্টসহ)।',
    pricingNoteEn: 'Free to use with a standard Google account; higher quotas in paid Workspace editions.',
    logoUrl: '/assets/images/ecommerce_handbook_ebook_1794989788120.jpg',
    officialUrl: 'https://notebooklm.google.com',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: true,
    banglaSupport: 'full',
    platforms: ['Web', 'iOS', 'Android'],
    keyFeaturesBn: [
      'শুধু আপনার আপলোড করা ডকুমেন্টের রেফারেন্স দিয়েই উত্তর দেয়',
      'PDF ও নোট থেকে অডিও ডিসকাশন ও স্টাডি কুইজ তৈরি',
      'বিসিএস, বিশ্ববিদ্যালয় ভর্তি ও একাডেমিক পড়াশোনায় কার্যকর'
    ],
    keyFeaturesEn: [
      'Strictly cites exact passages from your uploaded sources',
      'Generates study guides, timelines, and Audio Overviews',
      'Supports multiple PDFs, web URLs, and Docs per notebook'
    ],
    useCasesBn: [
      'পরীক্ষার নোট, আইন/নীতিমালা বই ও বড় ম্যানুয়াল দ্রুত আয়ত্ত করা',
      'কোম্পানির SOP ডকুমেন্ট থেকে নতুন কর্মীদের প্রশিক্ষণ'
    ],
    useCasesEn: [
      'Exam prep and dense textbook comprehension',
      'Internal team onboarding from uploaded SOPs'
    ],
    prosBn: ['হ্যালুসিনেশন খুব কম কারণ উত্তরগুলো নিজস্ব সোর্সে সীমাবদ্ধ', 'বিনামূল্যে ব্যবহারযোগ্য'],
    prosEn: ['Grounded citations dramatically cut hallucinations', 'Generous free access'],
    limitationsBn: [
      'শুধুমাত্র আপনার দেওয়া উৎসের ওপর নির্ভর করে—ওপেন ওয়েব সার্চ টুল নয়',
      'ইন্টারনেট সংযোগ ছাড়া অফলাইনে চলে না'
    ],
    limitationsEn: [
      'Not designed for open-web discovery outside uploaded sources',
      'Requires internet connection'
    ],
    lastVerifiedAt: '2026-12-08T08:00:00Z',
    isPublished: true
  },
  {
    id: 'ai_09',
    slug: 'n8n-workflow-automation',
    nameBn: 'n8n (Workflow Automation)',
    nameEn: 'n8n (AI Workflow Automation)',
    taglineBn: 'ফেসবুক পেজ, Google Sheets, WhatsApp ও এআই API যুক্ত করার ওপেন-সোর্স অটোমেশন',
    taglineEn: 'Fair-code / self-hostable workflow and AI agent automation builder',
    descriptionBn:
      'ই-কমার্স অর্ডার নোটিফিকেশন, কাস্টমার লিড সংগ্রহ, Google Sheets আপডেট এবং LLM এআই এজেন্ট পাইপলাইন কম খরচে স্বয়ংক্রিয় করার নোড-ভিত্তিক টুল।',
    descriptionEn:
      'Visual node-based automation tool connecting webhooks, APIs, databases, and AI models—available both self-hosted and cloud.',
    category: 'productivity_automation',
    pricingModel: 'open_source',
    pricingNoteBn: 'নিজস্ব সার্ভারে (Self-hosted Community Edition) বিনামূল্যে ব্যবহারযোগ্য; ক্লাউড হোস্টিং পেইড।',
    pricingNoteEn: 'Free to self-host via Community Edition; managed Cloud hosting plans are paid.',
    logoUrl: '/assets/images/restaurant_pos_terminal_1794989789204.jpg',
    officialUrl: 'https://n8n.io',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: false,
    banglaSupport: 'partial',
    platforms: ['Web', 'Self-Hosted', 'API'],
    keyFeaturesBn: [
      '৪০০+ ইন্টিগ্রেশন ও কাস্টম HTTP/Webhook নোড',
      'নিজস্ব VPS বা Docker সার্ভারে সেল্ফ-হোস্ট করার স্বাধীনতা',
      'OpenAI, Gemini ও Claude নোড দিয়ে এআই ওয়ার্কফ্লো নির্মাণ'
    ],
    keyFeaturesEn: [
      '400+ integrations plus arbitrary HTTP/Webhook & JS/Python nodes',
      'Self-hostable on your own VPS with full data control',
      'Native AI agent chains and vector store connectors'
    ],
    useCasesBn: [
      'অনলাইন শপের অর্ডার কনফার্মেশন ও শিট অটো-লগিং',
      'ইনবাউন্ড ইমেইল ও কাস্টমার টিকেট এআই দিয়ে শ্রেণিবিন্যাস'
    ],
    useCasesEn: [
      'E-commerce order alerts and Google Sheets syncing',
      'Automated lead routing and AI ticket triage'
    ],
    prosBn: ['সেল্ফ-হোস্টিংয়ে প্রতি টাস্ক চার্জ ছাড়াই সাশ্রয়ী', 'ডাটা নিজস্ব সার্ভারে নিরাপদ থাকে'],
    prosEn: ['Cost-effective when self-hosted', 'Complete data privacy on private servers'],
    limitationsBn: [
      'সেটআপ ও মেইনটেন্যান্সের জন্য প্রাথমিক টেকনিক্যাল জ্ঞান প্রয়োজন',
      'সম্পূর্ণ নন-টেকনিক্যাল ইউজারদের জন্য কিছুটা জটিল মনে হতে পারে'
    ],
    limitationsEn: [
      'Requires basic technical comfort with webhooks/APIs or Docker',
      'Steeper learning curve than Zapier for non-technical users'
    ],
    lastVerifiedAt: '2026-12-07T14:00:00Z',
    isPublished: true
  },
  {
    id: 'ai_10',
    slug: 'elevenlabs-voice-ai',
    nameBn: 'ElevenLabs (Voice & Dubbing AI)',
    nameEn: 'ElevenLabs (Voice & Audio AI)',
    taglineBn: 'ভিডিও কনটেন্ট, ডাবিং ও অডিওবুকের জন্য বাস্তবসম্মত এআই ভয়েসওভার স্টুডিও',
    taglineEn: 'Realistic multilingual text-to-speech, voiceovers, and video dubbing studio',
    descriptionBn:
      'ইউটিউব এক্সপ্লেইনার ভিডিও, ই-লার্নিং কোর্স ও অডিওবুকের জন্য প্রাকৃতিক কণ্ঠস্বর ও বহুভাষিক ভয়েসওভার তৈরির আধুনিক প্ল্যাটফর্ম।',
    descriptionEn:
      'High-realism text-to-speech and dubbing platform used by creators, educators, and media teams for narration.',
    category: 'video_audio',
    pricingModel: 'freemium',
    pricingNoteBn: 'মাসিক ১০,০০০ ফ্রি ক্যারেক্টার ট্রায়াল; বাণিজ্যিক লাইসেন্স পেইড প্ল্যানে।',
    pricingNoteEn: 'Free tier includes monthly character quota (non-commercial); paid plans grant commercial rights.',
    logoUrl: '/assets/images/bengali_vector_art_pack_1794989791865.jpg',
    officialUrl: 'https://elevenlabs.io',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: false,
    banglaSupport: 'partial',
    platforms: ['Web', 'API', 'iOS', 'Android'],
    keyFeaturesBn: [
      'বহুভাষিক (Multilingual v2/Flash) মডেলে বাংলাসহ ২৯+ ভাষা সমর্থন',
      'স্পিচ রেট, ইমোশন ও পজ নিয়ন্ত্রণের স্টুডিও এডিটর',
      'ভিডিওর অডিও ক্লিনার ও সাউন্ড ইফেক্ট জেনারেটর'
    ],
    keyFeaturesEn: [
      'Multilingual v2 & Flash models covering 29+ languages including Bengali',
      'Fine-grained pacing, stability, and audio isolation controls',
      'API access for automated narration pipelines'
    ],
    useCasesBn: [
      'ইউটিউব ডকুমেন্টারি ও শিক্ষামূলক ভিডিওর ভয়েসওভার',
      'ইংরেজি টিউটোরিয়াল ভিডিওর বহুভাষিক ডাবিং'
    ],
    useCasesEn: [
      'YouTube documentary narration and course audio',
      'Multilingual dubbing for educational videos'
    ],
    prosBn: ['কণ্ঠস্বরের স্বাভাবিকতা ইন্ডাস্ট্রি-লিডিং', 'বাংলা উচ্চারণ পূর্বের তুলনায় অনেক উন্নত'],
    prosEn: ['Natural voice inflection and low robotic artifacts', 'Built-in voice isolator tool'],
    limitationsBn: [
      'বাণিজ্যিক ব্যবহারে অ্যাট্রিবিউশন ছাড়া ব্যবহারের জন্য পেইড প্ল্যান প্রয়োজন',
      'আঞ্চলিক বাংলা টোন মাঝে মাঝে কাস্টম টিউনিং চায়'
    ],
    limitationsEn: [
      'Free tier requires attribution and excludes commercial rights',
      'Bengali regional cadence may need punctuation tuning'
    ],
    lastVerifiedAt: '2026-12-06T19:00:00Z',
    isPublished: true
  },
  {
    id: 'ai_11',
    slug: 'notion-ai',
    nameBn: 'Notion AI',
    nameEn: 'Notion AI',
    taglineBn: 'টিম নোটস, প্রজেক্ট ট্র্যাকার ও কোম্পানি উইকির ভেতরেই বিল্ট-ইন এআই ওয়ার্কস্পেস',
    taglineEn: 'Integrated workspace AI for meeting notes, project wikis, and structured databases',
    descriptionBn:
      'প্রতিষ্ঠানের নোটস, SOP, প্রজেক্ট বোর্ড ও কন্টেন্ট ক্যালেন্ডার একসাথে রেখে সরাসরি ডাটাবেসের ভেতর থেকে সারসংক্ষেপ ও লেখার কাজ করার প্ল্যাটফর্ম।',
    descriptionEn:
      'All-in-one workspace combining docs, tasks, and wikis with embedded AI Q&A and autofill database properties.',
    category: 'productivity_automation',
    pricingModel: 'paid',
    pricingNoteBn: 'Notion-এর ফ্রি ওয়ার্কস্পেসে সীমিত এআই ট্রায়াল; নিয়মিত AI অ্যাড-অন পেইড প্ল্যানে।',
    pricingNoteEn: 'Notion workspace has a free plan; unlimited Notion AI features require a paid AI add-on or Business tier.',
    logoUrl: '/assets/images/freelance_upwork_guide_1794989790898.jpg',
    officialUrl: 'https://www.notion.so/product/ai',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: false,
    banglaSupport: 'full',
    platforms: ['Web', 'Desktop', 'iOS', 'Android'],
    keyFeaturesBn: [
      'নিজস্ব প্রজেক্ট পেজ ও উইকি থেকে প্রশ্ন করে তাৎক্ষণিক উত্তর',
      'মিটিং নোটস থেকে স্বয়ংক্রিয় অ্যাকশন আইটেম তালিকা',
      'টেবিল বা ডাটাবেসে অটো-ফিল সারসংক্ষেপ কলাম'
    ],
    keyFeaturesEn: [
      'Q&A across your workspace wikis and project docs',
      'Automatic action-item extraction from meeting notes',
      'Database AI autofill for summaries and tags'
    ],
    useCasesBn: [
      'রিমোট টিম ও ডিজিটাল এজেন্সির নলেজ বেস পরিচালনা',
      'কনটেন্ট ক্যালেন্ডার ও ক্লায়েন্ট অনবোর্ডিং ট্র্যাকিং'
    ],
    useCasesEn: [
      'Agency SOP wikis and client project trackers',
      'Content calendars and structured meeting logs'
    ],
    prosBn: ['নোটস ও কাজের তালিকার ভেতরেই কাজ করে, অ্যাপ বদলাতে হয় না'],
    prosEn: ['Lives directly inside team docs and task databases'],
    limitationsBn: [
      'স্বতন্ত্র AI টুলের তুলনায় নিয়মিত ব্যবহারে অতিরিক্ত সাবস্ক্রিপশন খরচ পড়ে'
    ],
    limitationsEn: [
      'Requires ongoing paid add-on beyond initial trial responses'
    ],
    lastVerifiedAt: '2026-12-06T12:00:00Z',
    isPublished: true
  },
  {
    id: 'ai_12',
    slug: 'hugging-face-hub',
    nameBn: 'Hugging Face Hub',
    nameEn: 'Hugging Face Hub',
    taglineBn: 'ওপেন-সোর্স এআই মডেল, বাংলা স্পিচ/টেক্সট ডেটাসেট ও ফ্রি ডেমো স্পেসের কেন্দ্রীয় হাব',
    taglineEn: 'Open-source repository of AI models, datasets, and hosted Spaces demos',
    descriptionBn:
      'গবেষক ও ডেভেলপারদের জন্য বাংলা NLP মডেল, ওপেন-ওয়েট LLM, ট্রান্সক্রিপশন মডেল (Whisper) এবং ফ্রি Spaces অ্যাপ পরীক্ষা করার ওপেন-সোর্স প্ল্যাটফর্ম।',
    descriptionEn:
      'Leading open-source community hub hosting thousands of open-weight models, Bengali NLP datasets, and interactive Spaces.',
    category: 'coding_dev',
    pricingModel: 'open_source',
    pricingNoteBn: 'মডেল, ডেটাসেট ও কমিউনিটি Spaces সম্পূর্ণ ফ্রি; ডেডিকেটেড GPU ইনফারেন্স পেইড।',
    pricingNoteEn: 'Models, datasets, and community Spaces are free; dedicated GPU endpoints are usage-billed.',
    logoUrl: '/assets/images/figma_tailwind_ui_kit_1794989790332.jpg',
    officialUrl: 'https://huggingface.co',
    affiliateUrl: null,
    isAffiliate: false,
    isSponsored: false,
    isFeatured: false,
    banglaSupport: 'full',
    platforms: ['Web', 'API', 'Self-Hosted'],
    keyFeaturesBn: [
      'বাংলা টেক্সট, OCR ও স্পিচ-টু-টেক্সটের উন্মুক্ত রিসার্চ মডেল',
      'Spaces-এ কোড ছাড়াই সরাসরি ব্রাউজারে মডেল পরীক্ষা',
      'Transformers ও Diffusers পাইথন/JS লাইব্রেরি'
    ],
    keyFeaturesEn: [
      'Open-weight models and Bengali NLP / ASR benchmarks',
      'Browser-runnable Spaces demos with zero local setup',
      'Standardized Transformers library & Inference APIs'
    ],
    useCasesBn: [
      'বাংলা ভাষার কাস্টম চ্যাটবট, OCR বা ট্রান্সক্রিপশন মডেল গবেষণা',
      'এআই ও মেশিন লার্নিং শিক্ষার্থীদের প্রজেক্ট বিল্ডিং'
    ],
    useCasesEn: [
      'Fine-tuning Bengali NLP, OCR, and speech models',
      'Evaluating open-weight models before self-hosting'
    ],
    prosBn: ['সম্পূর্ণ ওপেন ও স্বচ্ছ মডেল কার্ড ও লাইসেন্স তথ্য', 'বাংলা রিসার্চ কমিউনিটির প্রচুর রিসোর্স'],
    prosEn: ['Transparent model cards and licenses', 'Rich open-source Bengali & multilingual models'],
    limitationsBn: [
      'বড় মডেল নিজের সার্ভারে চালাতে শক্তিশালী GPU হার্ডওয়্যার প্রয়োজন'
    ],
    limitationsEn: [
      'Self-hosting larger models requires dedicated GPU compute'
    ],
    lastVerifiedAt: '2026-12-07T10:00:00Z',
    isPublished: true
  }
];
