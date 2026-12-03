"""Hands-free Windows cursor service.

Uses the same approach as Project Gameface-style systems: MediaPipe Face Mesh
landmarks, a calibrated nose anchor, exponential smoothing, and a debounced
blink state machine. Press ESC to stop. Press C to recalibrate the neutral pose.
"""
import math
import time
import cv2
import mediapipe as mp
import pyautogui

pyautogui.PAUSE = 0
# The nose pointer may intentionally reach the screen corners; do not abort a
# click when the native cursor is near (0, 0).
pyautogui.FAILSAFE = False

LEFT_EYE = [33, 160, 158, 133, 153, 144]
RIGHT_EYE = [362, 385, 387, 263, 373, 380]

def distance(a, b):
    return math.hypot(a.x - b.x, a.y - b.y)

def ear(points, ids):
    p = [points[i] for i in ids]
    width = max(distance(p[0], p[3]), 1e-6)
    return (distance(p[1], p[5]) + distance(p[2], p[4])) / (2 * width)

def run():
    width, height = pyautogui.size()
    camera = cv2.VideoCapture(0, cv2.CAP_DSHOW)
    camera.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    camera.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
    if not camera.isOpened():
        raise RuntimeError("Unable to open webcam")

    neutral = None
    smooth_x, smooth_y = width / 2, height / 2
    closed_since = None
    open_ears = []
    blink_threshold = 0.21
    closed_frames = 0
    open_frames = 0
    last_scroll = 0.0
    try:
      with mp.solutions.face_mesh.FaceMesh(max_num_faces=1, refine_landmarks=True, min_detection_confidence=.6, min_tracking_confidence=.6) as mesh:
        while True:
            ok, frame = camera.read()
            if not ok: continue
            result = mesh.process(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
            if result.multi_face_landmarks:
                points = result.multi_face_landmarks[0].landmark
                nose = points[4]
                if neutral is None:
                    neutral = (nose.x, nose.y)
                # Relative head movement is easier to calibrate than raw pixels.
                nx = (nose.x - neutral[0]) * 3.1 + .5
                ny = (nose.y - neutral[1]) * 3.1 + .5
                target_x = max(0, min(width - 1, (1 - nx) * width))
                target_y = max(0, min(height - 1, ny * height))
                smooth_x += (target_x - smooth_x) * .22
                smooth_y += (target_y - smooth_y) * .22
                pyautogui.moveTo(int(smooth_x), int(smooth_y), _pause=False)
                now = time.monotonic()
                if now - last_scroll > .22:
                    if nose.y < .12:
                        pyautogui.scroll(2); last_scroll = now
                    elif nose.y > .88:
                        pyautogui.scroll(-2); last_scroll = now

                current_ear = (ear(points, LEFT_EYE) + ear(points, RIGHT_EYE)) / 2
                if len(open_ears) < 45 and closed_since is None:
                    open_ears.append(current_ear)
                    blink_threshold = max(.12, min(.34, sorted(open_ears)[len(open_ears) // 4] * .82))
                is_closed = current_ear < blink_threshold
                if is_closed:
                    closed_frames += 1
                    open_frames = 0
                else:
                    open_frames += 1
                    closed_frames = 0
                if closed_frames >= 1 and closed_since is None:
                    closed_since = time.monotonic()
                if open_frames >= 1 and closed_since is not None:
                    duration = time.monotonic() - closed_since
                    closed_since = None
                    if .12 <= duration <= 1.2:
                        try:
                            pyautogui.click()
                            click_state = "BLINK CLICK"
                        except Exception as error:
                            click_state = f"CLICK ERROR: {type(error).__name__}"
                    else:
                        click_state = "blink too long"
                else:
                    click_state = "eyes closed" if is_closed else "eyes open"
                scroll_state = "scroll up" if nose.y < .12 else "scroll down" if nose.y > .88 else ""
                cv2.putText(frame, f"Nose cursor ON | {click_state} | {scroll_state} | EAR {current_ear:.2f} / {blink_threshold:.2f}", (18, 34), cv2.FONT_HERSHEY_SIMPLEX, .52, (0, 230, 120), 2)
            else:
                cv2.putText(frame, "Move into camera frame", (18, 34), cv2.FONT_HERSHEY_SIMPLEX, .7, (0, 180, 255), 2)
            cv2.imshow("GhostCursor - ESC to stop | C to recalibrate", frame)
            key = cv2.waitKey(1) & 0xFF
            if key == 27:
                print("Stopping GhostCursor and releasing webcam...")
                break
            if key in (ord("c"), ord("C")):
                neutral = None
                open_ears.clear()
                closed_since = None
    finally:
        camera.release()
        cv2.destroyAllWindows()
        print("Webcam released. You can now start GhostCam in the browser.")

if __name__ == "__main__": run()
