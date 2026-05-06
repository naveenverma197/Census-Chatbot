# Census 2027 Chatbot 🏛️

Census of India 2027 - Houselisting & Housing Census Manual ke liye AI-powered chatbot.
Hindi, English aur Hinglish mein sawaalon ke jawab deta hai.

---

## Vercel Pe Deploy Kaise Karein (Step-by-Step)

### Step 1 - GitHub Account Banao (agar nahi hai)
1. https://github.com pe jaao
2. Free account banao

### Step 2 - Yeh Folder GitHub Pe Upload Karo
1. https://github.com/new pe jaao
2. Repository name: `census-chatbot`
3. Public select karo
4. "Create repository" karo
5. "Upload files" click karo
6. Is folder ki saari files drag & drop karo
7. "Commit changes" karo

### Step 3 - Vercel Pe Deploy Karo
1. https://vercel.com pe jaao
2. Google/GitHub se login karo
3. "Add New Project" karo
4. GitHub se `census-chatbot` select karo
5. **Environment Variables** mein yeh add karo:
   - Name: `REACT_APP_GEMINI_API_KEY`
   - Value: `[Apni Gemini API Key]`
6. "Deploy" button dabao
7. 2-3 minute mein deploy ho jaayega

### Step 4 - Link Share Karo
Vercel ek link dega jaise: `https://census-chatbot-xxxx.vercel.app`
Yeh link apne 50-60 logon ko share karo! ✅

---

## API Key Kahan Se Milegi?
https://aistudio.google.com/apikey - Bilkul FREE

---

## Features
- Hindi, English, Hinglish teeno mein kaam karta hai
- Census 2027 Manual ke basis par jawab deta hai
- Mobile aur Desktop dono par kaam karta hai
- Suggested questions available hain
