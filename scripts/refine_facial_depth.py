import cv2
import numpy as np

def refine_depth():
    depth = cv2.imread('public/kartun-profil-depth.png', cv2.IMREAD_GRAYSCALE).astype(np.float32)
    img = cv2.imread('public/kartun-profil-transparent.png', cv2.IMREAD_UNCHANGED)
    alpha = img[:, :, 3].astype(np.float32) / 255.0

    # Face detected at x=435, y=121, w=160, h=160
    # Center of face: cx = 435 + 80 = 515, cy = 121 + 80 = 201
    cx, cy = 515, 205
    rx, ry = 80, 95

    # Create 3D ellipsoidal dome for the face (protrusion toward camera)
    h, w = depth.shape
    y_coords, x_coords = np.ogrid[:h, :w]
    dist_sq = ((x_coords - cx) / rx) ** 2 + ((y_coords - cy) / ry) ** 2
    dome = np.maximum(0, 1 - dist_sq) ** 0.5

    # Nose protrusion around (cx, cy + 10)
    nose_dist = ((x_coords - cx) / 22) ** 2 + ((y_coords - (cy + 10)) / 30) ** 2
    nose_dome = np.maximum(0, 1 - nose_dist) ** 0.5

    # Cheeks protrusion
    left_cheek = np.maximum(0, 1 - (((x_coords - (cx - 35)) / 28) ** 2 + ((y_coords - (cy + 20)) / 30) ** 2)) ** 0.5
    right_cheek = np.maximum(0, 1 - (((x_coords - (cx + 35)) / 28) ** 2 + ((y_coords - (cy + 20)) / 30) ** 2)) ** 0.5

    # Add facial detail to depth map in the head region
    face_boost = dome * 35.0 + nose_dome * 25.0 + (left_cheek + right_cheek) * 12.0
    depth_refined = depth + face_boost

    # Normalize back to 0 - 255 and apply alpha mask
    depth_refined = np.clip(depth_refined, 0, 255)
    depth_refined = depth_refined * alpha

    # Smooth slightly to ensure continuous gradient
    depth_refined = cv2.GaussianBlur(depth_refined, (7, 7), 0)
    depth_uint8 = depth_refined.astype(np.uint8)

    cv2.imwrite('public/kartun-profil-depth.png', depth_uint8)
    print("Refined facial depth saved successfully!")

if __name__ == "__main__":
    refine_depth()
