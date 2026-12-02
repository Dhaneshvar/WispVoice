# pip install flask flask-cors requests python-dotenv

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os

from ai_provider import complete_text, identify_drawing

load_dotenv()

app = Flask(__name__)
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
