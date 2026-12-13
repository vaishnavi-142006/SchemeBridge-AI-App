
# 🇮🇳 SchemeBridge AI

### An AI-Powered Government Scheme Discovery and Accessibility Platform

SchemeBridge AI is an intelligent platform designed to bridge the gap between citizens and government welfare schemes. It simplifies the process of discovering government schemes, understanding eligibility requirements, preparing necessary documents and accessing official application portals.

The platform integrates Artificial Intelligence, Retrieval-Augmented Generation (RAG), multilingual assistance and personalized recommendations to make government benefits more accessible, understandable and inclusive.

---

## 🎯 Problem Statement

Despite the availability of numerous government welfare schemes in India, many eligible citizens are unable to benefit from them due to:

- Lack of awareness about available government schemes.
- Complex eligibility criteria and application procedures.
- Language and digital literacy barriers.
- Difficulty identifying required documents.
- Lack of personalized guidance.
- Scattered information across multiple government portals.
- Difficulty tracking application deadlines.

SchemeBridge AI aims to address these challenges through a unified, intelligent and user-friendly digital platform.

---

## 💡 Proposed Solution

SchemeBridge AI provides a centralized platform where citizens can discover relevant government schemes, check their eligibility, receive AI-powered guidance and prepare for the application process.

The platform combines a structured government scheme catalogue with Gemini-powered AI assistance to provide contextual responses grounded in available scheme information and official source links.

---

## ✨ Key Features

### 1. Government Scheme Discovery

- Central and state government scheme information.
- Categorized government scheme catalogue.
- Scheme benefits and eligibility requirements.
- Required documents and application procedures.
- Official government application links.
- Search and filtering functionality.

### 2. AI-Powered Assistant

- Powered by Google Gemini API.
- Natural language interaction.
- Context-aware government scheme guidance.
- Personalized scheme recommendations.
- Retrieval-based responses with source citations.
- Multilingual assistance.

### 3. Personalized Eligibility Checking

- Profile-based scheme recommendations.
- Eligibility assessment based on available scheme criteria.
- Income, age, education and other relevant eligibility factors.
- Guidance for identifying suitable government benefits.

### 4. Multilingual and Voice Assistance

- English
- Hindi
- Kannada
- Voice-based question input on supported browsers.
- Accessible interaction for users with limited digital literacy.

### 5. AI-Powered Document Verification

- Image-based document analysis.
- Preliminary document type identification.
- Document readability assessment.
- Identification of missing or incomplete information.
- Privacy-conscious handling of sensitive document details.

Document verification provides preliminary assistance and does not constitute official government document authentication.

### 6. Personalized Application Planner

- AI-generated application preparation plans.
- Step-by-step application guidance.
- Required document checklists.
- Personalized recommendations and preparation tips.

### 7. Deadline Tracking and Reminders

- Government scheme deadline information.
- Personalized reminders.
- Application preparation tracking.
- Document checklist management.

### 8. User Authentication and Profiles

- Supabase-powered authentication.
- User profile management.
- Personalized user experience.
- Account-based data management.

### 9. Responsive User Interface

- Modern and user-friendly design.
- Desktop and mobile browser compatibility.
- Organized scheme categories.
- Accessible navigation and interactive components.

---

## 📚 Government Scheme Categories

SchemeBridge AI covers 17 major government scheme categories:

| No. | Category |
|-----|----------|
| 1 | Education |
| 2 | Agriculture |
| 3 | Healthcare |
| 4 | Housing |
| 5 | Employment |
| 6 | Women & Child Welfare |
| 7 | Business & MSME |
| 8 | Social Welfare |
| 9 | Food & Nutrition |
| 10 | Energy & Environment |
| 11 | Banking & Insurance |
| 12 | Science & Technology |
| 13 | Sports & Culture |
| 14 | Transport & Tourism |
| 15 | Public Safety & Justice |
| 16 | Utility & Sanitation |
| 17 | Government Jobs & Recruitment |

---

## 🛠️ Technology Stack

| Component | Technology |
|-----------|------------|
| Frontend | React, TypeScript |
| Styling | Tailwind CSS, CSS |
| UI Components | shadcn/ui, Radix UI |
| Backend | TanStack Start Server Functions |
| Routing | TanStack Router |
| Build Tool | Vite |
| Database | PostgreSQL, Supabase |
| ORM | Drizzle ORM |
| Authentication | Supabase Auth |
| Artificial Intelligence | Google Gemini API |
| AI Model | Gemini 3.1 Flash-Lite |
| Retrieval | Structured Scheme Catalogue and Keyword-Based Retrieval |
| Document Analysis | Gemini Multimodal AI |
| Voice Assistance | Web Speech API |
| Testing | Vitest |
| Version Control | Git and GitHub |

---

## 🧠 Artificial Intelligence and RAG

SchemeBridge AI uses a retrieval-augmented generation approach to provide contextual government scheme assistance.

### AI Workflow

1. The user submits a question through the AI Assistant.
2. The retrieval system identifies relevant schemes from the structured catalogue.
3. Relevant scheme information is supplied to the Gemini AI model.
4. Gemini generates a contextual response using the retrieved information.
5. The response is displayed with relevant scheme references and source links.

This approach helps reduce unsupported AI-generated information and improves the relevance of responses.

The current implementation uses keyword-based retrieval rather than a vector database.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Citizen / User] --> B[React and TypeScript Frontend]
    B --> C[TanStack Start Backend]
    C --> D[Government Scheme Catalogue]
    C --> E[Retrieval System]
    D --> E
    E --> F[Google Gemini API]
    F --> G[Contextual AI Response]
    G --> B
    C --> H[Supabase Authentication]
    C --> I[PostgreSQL Database]
    B --> J[Official Government Portals]
```

---

## 📂 Project Structure

```text
SchemeBridge-AI-App/
│
├── public/
│   ├── coded/
│   ├── favicon.svg
│   └── robots.txt
│
├── src/
│   ├── components/
│   ├── generated/
│   ├── hooks/
│   ├── integrations/
│   │   ├── lovable/
│   │   └── supabase/
│   ├── lib/
│   │   ├── ai-chat.ts
│   │   ├── ai.functions.ts
│   │   ├── ai.server.ts
│   │   ├── eligibility.ts
│   │   ├── government-catalog.ts
│   │   ├── schemes.ts
│   │   ├── store.tsx
│   │   └── voice.ts
│   ├── routes/
│   ├── test/
│   ├── router.tsx
│   ├── server.ts
│   ├── start.ts
│   └── styles.css
│
├── drizzle/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── netlify.toml
├── vite.config.ts
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Ensure that the following tools and accounts are available:

- Node.js
- npm
- Git
- VS Code or another code editor
- Supabase project
- Google Gemini API key

### Step 1: Clone the Repository

```bash
git clone https://github.com/vaishnavi-142006/SchemeBridge-AI-App.git
```

### Step 2: Navigate to the Project Directory

```bash
cd SchemeBridge-AI-App
```

### Step 3: Install Dependencies

```bash
npm install
```

For Windows PowerShell, if script execution is restricted:

```powershell
npm.cmd install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the root directory of the project.

Add the following environment variables:

```env
SUPABASE_PROJECT_ID=your_supabase_project_id
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
SUPABASE_URL=your_supabase_url

VITE_SUPABASE_PROJECT_ID=your_supabase_project_id
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
VITE_SUPABASE_URL=your_supabase_url

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.1-flash-lite
```

Generate a Gemini API key from:

https://aistudio.google.com/apikey

Supabase:

https://supabase.com/

Configure the required database schema, authentication settings and access policies for your Supabase project before using account-based features.

**Important:** Never commit your actual `.env` file or API keys to GitHub.

### Step 5: Start the Development Server

```bash
node --env-file=.env node_modules/vite/bin/vite.js dev
```

To force dependency re-optimization:

```bash
node --env-file=.env node_modules/vite/bin/vite.js dev --force
```

### Step 6: Open the Application

Visit:

http://localhost:8080/

---

## 🧪 Testing

Run the available automated tests using:

```bash
npx vitest run
```

The project includes tests for:

- Eligibility assessment.
- AI Assistant input validation.
- Authentication validation.
- Application routing.

---

## 🔐 Security and Privacy

- Environment-based API key configuration.
- Server-side Gemini API integration.
- Supabase authentication.
- Account-based data access.
- Input validation.
- Sensitive document information masking in AI responses.
- Official source references for government scheme guidance.

Users should avoid uploading unnecessary sensitive personal information. Document analysis may transmit submitted content to the configured AI provider.

Additional security testing, rate limiting and privacy controls are recommended before public production deployment.

---

## 🌍 Target Users

- Students seeking scholarships.
- Farmers seeking agricultural benefits.
- Women and entrepreneurs.
- Unemployed individuals and job seekers.
- Senior citizens.
- Rural and economically disadvantaged communities.
- Small business owners.
- Citizens seeking government welfare assistance.

---

## 📈 Expected Impact

- Increased awareness of government welfare schemes.
- Improved accessibility to government benefits.
- Reduced language and information barriers.
- Simplified application preparation.
- Improved digital inclusion.
- Better access to educational, agricultural, healthcare and employment opportunities.
- Reduced dependency on intermediaries for basic scheme information.

---

## 🔮 Future Enhancements

- Progressive Web App (PWA).
- Android mobile application.
- Additional Indian regional languages.
- Vector database-based semantic retrieval.
- Automated government scheme information updates.
- Advanced eligibility matching.
- Location-based scheme recommendations.
- Government portal API integrations, where available.
- Real-time application status tracking, subject to official API access.
- Push notifications.
- Offline access to selected scheme information.
- Enhanced accessibility features.
- Improved document privacy and security controls.

---

## 📌 Project Status

- [x] Government scheme catalogue integration
- [x] Government scheme search
- [x] AI Assistant integration
- [x] Google Gemini API integration
- [x] Multilingual assistance implementation
- [x] Eligibility assessment implementation
- [x] Application planner implementation
- [x] Document analysis implementation
- [x] Supabase integration
- [x] Local development testing
- [x] GitHub repository setup
- [ ] Production deployment
- [ ] Comprehensive end-to-end testing
- [ ] Progressive Web App development
- [ ] Android APK generation

---

## 🤝 Contributions

Contributions, suggestions and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a pull request.

---

## ⚠️ Disclaimer

SchemeBridge AI is an independent educational and technological initiative. It is not an official Government of India platform and is not affiliated with any government department.

Government scheme information, eligibility criteria, benefits and deadlines may change over time. Users should verify all information through the respective official government portals before submitting applications.

AI-generated responses are intended for informational assistance and do not guarantee eligibility, application approval or receipt of government benefits.

---

## 🙏 Acknowledgements

- Government of India and official government scheme portals.
- Google Gemini AI.
- Supabase.
- TanStack.
- React and the open-source developer community.
- Contributors and developers of the original project components.

---

## 👩‍💻 Project Repository

**SchemeBridge AI**

https://github.com/vaishnavi-142006/SchemeBridge-AI-App

---

<div align="center">

### Bridging Citizens and Opportunities Through Artificial Intelligence

**Discover • Understand • Prepare • Apply**

🇮🇳 Technology for Digital Inclusion and Social Impact

</div>