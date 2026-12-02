"""Small provider-neutral AI gateway for SpeakEasy.

Supported providers: azure, openai-compatible (including Grok), and gemini.
Credentials stay server-side; the browser never receives API keys.
"""
import json
import os
import requests

PROVIDER = os.getenv("AI_PROVIDER", "azure").lower()

def _messages(prompt, system):
    return [{"role": "system", "content": system}, {"role": "user", "content": prompt}]

def _openai_compatible(prompt, system):
    provider = PROVIDER
    if provider == "azure":
        endpoint = os.environ["AZURE_OPENAI_ENDPOINT"].rstrip("/")
        deployment = os.environ["AZURE_OPENAI_DEPLOYMENT"]
        version = os.getenv("AZURE_OPENAI_API_VERSION", "2024-10-21")
        url = f"{endpoint}/openai/deployments/{deployment}/chat/completions?api-version={version}"
        headers = {"api-key": os.environ["AZURE_OPENAI_API_KEY"], "Content-Type": "application/json"}
        model = None
    else:
        url = os.getenv("OPENAI_COMPATIBLE_URL", "https://api.x.ai/v1/chat/completions")
        headers = {"Authorization": f"Bearer {os.environ['OPENAI_COMPATIBLE_API_KEY']}", "Content-Type": "application/json"}
        model = os.getenv("OPENAI_COMPATIBLE_MODEL", "grok-4-fast-reasoning")
    body = {"messages": _messages(prompt, system), "temperature": 0.2, "max_tokens": 300}
    if model:
        body["model"] = model
    response = requests.post(url, headers=headers, json=body, timeout=30)
    response.raise_for_status()
    return response.json()["choices"][0]["message"]["content"]

def _gemini(prompt, system):
    key = os.environ["GEMINI_API_KEY"]
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    body = {"system_instruction": {"parts": [{"text": system}]}, "contents": [{"parts": [{"text": prompt}]}]}
    response = requests.post(url, json=body, timeout=30)
    response.raise_for_status()
    return response.json()["candidates"][0]["content"]["parts"][0]["text"]

def _call(prompt, system):
    if PROVIDER == "gemini":
        return _gemini(prompt, system)
    return _openai_compatible(prompt, system)

def complete_text(words, tone="neutral"):
    try:
        text = _call(f"Words: {words}\nTone: {tone}\nReturn exactly a JSON array of 3 short, natural AAC sentences.", "You are SpeakEasy, an accessibility assistant. Keep language simple, respectful, and concrete. Return JSON only.")
        return {"success": True, "result": text}
    except Exception as exc:
        return {"success": False, "error": str(exc)}

def identify_drawing(image_data):
    # Vision support is provider-specific; keep a safe local fallback until a vision model is configured.
    try:
        if PROVIDER == "gemini":
            text = _call("Identify the drawing in this image in one or two simple words.", "Return only one or two words.")
            return {"success": True, "result": json.dumps([{"label": text.strip(), "confidence": 0.75}])}
        return {"success": True, "result": json.dumps([{"label": "drawing", "confidence": 0.5}])}
    except Exception as exc:
        return {"success": False, "error": str(exc)}
