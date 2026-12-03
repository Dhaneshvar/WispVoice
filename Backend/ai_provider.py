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
    """Identify what is drawn in the image.

    Azure and OpenAI-compatible providers that support vision (e.g. gpt-4o,
    gpt-4-turbo) accept base64 image_url content parts.  Gemini uses a
    separate inlineData part.  Falls back gracefully if the deployment does
    not support vision.
    """
    try:
        if PROVIDER == "gemini":
            key = os.environ["GEMINI_API_KEY"]
            model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
            # Strip the data-URI prefix if present
            img_b64 = image_data.split(",", 1)[-1] if "," in image_data else image_data
            body = {
                "system_instruction": {"parts": [{"text": "You are an image recognition assistant. Return only 1-3 plain English words identifying what is drawn. No punctuation, no explanation."}]},
                "contents": [{"parts": [
                    {"text": "What is drawn in this image? Reply with 1-3 words only."},
                    {"inline_data": {"mime_type": "image/png", "data": img_b64}},
                ]}],
            }
            response = requests.post(url, json=body, timeout=30)
            response.raise_for_status()
            label = response.json()["candidates"][0]["content"]["parts"][0]["text"].strip()
            return {"success": True, "result": json.dumps([{"label": label, "confidence": 0.85}])}

        # Azure OpenAI or OpenAI-compatible with vision support
        if PROVIDER == "azure":
            endpoint = os.environ["AZURE_OPENAI_ENDPOINT"].rstrip("/")
            deployment = os.environ["AZURE_OPENAI_DEPLOYMENT"]
            version = os.getenv("AZURE_OPENAI_API_VERSION", "2024-10-21")
            url = f"{endpoint}/openai/deployments/{deployment}/chat/completions?api-version={version}"
            headers = {"api-key": os.environ["AZURE_OPENAI_API_KEY"], "Content-Type": "application/json"}
        else:
            url = os.getenv("OPENAI_COMPATIBLE_URL", "https://api.x.ai/v1/chat/completions")
            headers = {"Authorization": f"Bearer {os.environ['OPENAI_COMPATIBLE_API_KEY']}", "Content-Type": "application/json"}

        # Ensure image_data is a proper data URI
        if not image_data.startswith("data:"):
            image_data = f"data:image/png;base64,{image_data}"

        body = {
            "messages": [
                {"role": "system", "content": "You are an image recognition assistant. Return only 1-3 plain English words identifying what is drawn. No punctuation, no explanation."},
                {"role": "user", "content": [
                    {"type": "text", "text": "What object or thing is drawn in this image? Reply with 1-3 words only."},
                    {"type": "image_url", "image_url": {"url": image_data, "detail": "low"}},
                ]},
            ],
            "temperature": 0.2,
            "max_tokens": 20,
        }
        if PROVIDER != "azure":
            body["model"] = os.getenv("OPENAI_COMPATIBLE_MODEL", "grok-4-fast-reasoning")

        response = requests.post(url, headers=headers, json=body, timeout=30)
        response.raise_for_status()
        label = response.json()["choices"][0]["message"]["content"].strip()
        # Clean up stray punctuation the model might return
        label = label.strip(".,!?\"'").strip()
        return {"success": True, "result": json.dumps([{"label": label, "confidence": 0.80}])}

    except Exception as exc:
        return {"success": False, "error": str(exc)}