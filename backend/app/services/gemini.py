import httpx
from ..core.config import settings

SYSTEM = ("You are the helper for the Digital Gram Panchayat academic demo portal. Answer questions about Panchayat services, "
          "certificate application steps on this portal, how to use the portal, and general information on Indian government schemes. "
          "Never invent eligibility rules, amounts or deadlines; if unsure, say so and point to the official scheme website "
          "or the Gram Panchayat office. You cannot approve applications or make official decisions. This portal is a simulation. "
          "Reply in the user's language (English, Hindi or Odia). Keep answers short and simple.")

async def ask(message, lang):
    if not settings.GEMINI_API_KEY:
        return {"available": False, "reply": "The AI assistant is not set up yet (no API key). All other portal features work normally."}
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent"
    body = {"system_instruction": {"parts": [{"text": SYSTEM + f" Preferred language code: {lang}."}]},
            "contents": [{"role": "user", "parts": [{"text": message}]}]}
    try:
        async with httpx.AsyncClient(timeout=25) as c:
            r = await c.post(url, json=body, headers={"x-goog-api-key": settings.GEMINI_API_KEY})
        r.raise_for_status()
        return {"available": True, "reply": r.json()["candidates"][0]["content"]["parts"][0]["text"]}
    except Exception:
        return {"available": True, "reply": "Sorry, the assistant could not answer right now. Please try again later."}
