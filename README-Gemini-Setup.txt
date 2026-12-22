CodeSage - Google Gemini setup

1. Deploy this folder as the Vercel project root.
2. In Vercel > Project > Settings > Environment Variables, add:
   GEMINI_API_KEY = your Google AI Studio API key
   ACCESS_CODE = a private access code you choose
   Select Production (and Preview/Development if needed).
3. Save the variables and redeploy the project.
4. Open the deployed site. When Sage asks for the access code, enter the exact ACCESS_CODE value.

Important:
- Do not add GEMINI_API_KEY to GitHub or the frontend.
- The server endpoint is /api/sage and uses Gemini 3.8 Flash.
- The frontend's Sage chat, hints, full solutions, non-JavaScript run/submit interpreter, and custom test generation all call the Gemini-backed helper.
- For local browser-only testing, the settings gear can save a Gemini API key in that browser. Do not use this method for a public/shared deployment.
- No ANTHROPIC_API_KEY is required.
