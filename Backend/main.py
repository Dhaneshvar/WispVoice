# pip install flask flask-cors requests python-dotenv

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
import requests

from ai_provider import complete_text, identify_drawing

load_dotenv()

app = Flask(__name__)
@app.route("/api/emergency", methods=["POST"])
def emergency_alert():
    data = request.get_json(silent=True) or {}
    category = str(data.get("category", "needHelp"))
    username = os.getenv("WISPVOICE_USER_NAME", "The WispVoice user")
    messages = {
        "needHelp": f"{username} is calling you for help. Please go near them as soon as possible.",
        "inPain": f"{username} is suffering from pain or discomfort. Please go near them and check on them.",
        "callCaregiver": f"{username} is requesting you to come near them. Please respond as soon as possible.",
        "medicalEmergency": f"{username} may be experiencing a medical emergency. Please go near them immediately and call a doctor or emergency services if necessary.",
    }
    phrase = messages.get(category, f"{username} needs your attention. Please go near them.")
    sid, token = os.getenv("TWILIO_ACCOUNT_SID"), os.getenv("TWILIO_AUTH_TOKEN")
    sender, recipient = os.getenv("TWILIO_WHATSAPP_FROM"), os.getenv("CARETAKER_WHATSAPP_TO")
    if not all([sid, token, sender, recipient]):
        return jsonify({"success": False, "error": "Twilio WhatsApp is not configured in .env"}), 503
    try:
        body = f"WispVoice emergency alert:\n\nMessage: {phrase}\n\nAlert Category: {data.get('label', category)}"
        response = requests.post(f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json", auth=(sid, token), data={"From": sender, "To": recipient, "Body": body}, timeout=15)
        response.raise_for_status()
        return jsonify({"success": True, "sid": response.json().get("sid")})
    except requests.RequestException as error:
        return jsonify({"success": False, "error": str(error)}), 502
CORS(app)  # 🔥 Enable CORS for all routes

# --------------------------------------------------
# 1️⃣ DRAW → WORD (Vision)
# --------------------------------------------------
@app.route("/api/draw-identify", methods=["POST"])
def draw_identify():
    try:
        data = request.json
        base64_image = data.get("image")
        print("Base64", base64_image)

        result = identify_drawing(base64_image)

        if(result['success']):
            print("1")
            return jsonify({"success": True, "result": result['result']})
        else:
            print("3")
            return jsonify({"success": False, "result": result['error']})


    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# --------------------------------------------------
# 2️⃣ BOARD WORD → SENTENCE (AAC)
# --------------------------------------------------
@app.route("/api/board-complete", methods=["POST"])
def board_complete():
    try:
        data = request.json
        word = data.get("words")
        print(type(word))
        word = " ".join([w for w in list(word)])
        tone = data.get("tone", "neutral")
        print(word, tone)

    
        result = complete_text(word, tone)
    #     result = {
    #     "result": "[\"I want to sleep.\", \"I am tired and need to rest.\"]",
    #     "success": True
    # }   
        if(result['success']):
            print("1")
            return jsonify({"success": True, "result": result['result']})
        else:
            print("3")
            return jsonify({"success": False, "result": result['error']})

    #     return jsonify({"success": True, 
    #     "result": {
    #     "result": "[\"I want to sleep.\", \"I am tired and need to rest.\"]",
    #     "success": True
    #     },
    # })

        # return jsonify({"success": True, "result": result})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route("/api/drawComplete", methods=["POST"])
def drawComplete():
    try:
        data = request.json
        word = data.get("words")
        print(type(word))
        word = " ".join([w for w in list(word)])
        tone = data.get("tone", "neutral")
        print(word, tone)

    
        result = complete_text(word, tone)
    #     result = {
    #     "result": "[\"I want to sleep.\", \"I am tired and need to rest.\"]",
    #     "success": True
    # }   
        if(result['success']):
            print("1")
            return jsonify({"success": True, "result": result['result']})
        else:
            print("3")
            return jsonify({"success": False, "result": result['error']})

    #     return jsonify({"success": True, 
    #     "result": {
    #     "result": "[\"I want to sleep.\", \"I am tired and need to rest.\"]",
    #     "success": True
    #     },
    # })

        # return jsonify({"success": True, "result": result})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
# --------------------------------------------------
if __name__ == "__main__":
    app.run(debug=True)
