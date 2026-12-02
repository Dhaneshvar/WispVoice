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
pyautogui.FAILSAFE = True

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
    click_armed = True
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

                blink = (ear(points, LEFT_EYE) + ear(points, RIGHT_EYE)) / 2 < .21
                if blink and closed_since is None: closed_since = time.monotonic()
                if not blink and closed_since is not None:
                    duration = time.monotonic() - closed_since
                    closed_since = None
                    if .16 <= duration <= .55 and click_armed:
                        pyautogui.click()
                        click_armed = False
                if not blink: click_armed = True
                cv2.putText(frame, "Nose cursor ON | blink = click", (18, 34), cv2.FONT_HERSHEY_SIMPLEX, .7, (0, 230, 120), 2)
            else:
                cv2.putText(frame, "Move into camera frame", (18, 34), cv2.FONT_HERSHEY_SIMPLEX, .7, (0, 180, 255), 2)
            cv2.imshow("GhostCursor - ESC to stop | C to recalibrate", frame)
            key = cv2.waitKey(1) & 0xFF
            if key == 27: break
            if key in (ord("c"), ord("C")): neutral = None
    camera.release(); cv2.destroyAllWindows()

if __name__ == "__main__": run()
