import cv2
import torch
import numpy as np
from PIL import Image

def generate_depth(input_path, output_path, is_transparent=False):
    print(f"Loading MiDaS_small model...")
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")
    
    midas = torch.hub.load("intel-isl/MiDaS", "MiDaS_small")
    midas.to(device)
    midas.eval()
    
    midas_transforms = torch.hub.load("intel-isl/MiDaS", "transforms")
    transform = midas_transforms.small_transform

    print(f"Reading input image {input_path}...")
    img = cv2.imread(input_path, cv2.IMREAD_UNCHANGED)
    
    alpha = None
    if img.shape[2] == 4:
        alpha = img[:, :, 3]
        img_bgr = img[:, :, :3]
    else:
        img_bgr = img

    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    
    input_batch = transform(img_rgb).to(device)

    print("Inferring depth map...")
    with torch.no_grad():
        prediction = midas(input_batch)
        prediction = torch.nn.functional.interpolate(
            prediction.unsqueeze(1),
            size=img_rgb.shape[:2],
            mode="bicubic",
            align_corners=False,
        ).squeeze()

    depth = prediction.cpu().numpy()
    
    # Normalize depth map to 0 - 255
    depth_min = depth.min()
    depth_max = depth.max()
    depth_norm = (depth - depth_min) / (depth_max - depth_min)
    depth_uint8 = (depth_norm * 255).astype(np.uint8)

    # If the input was transparent, mask the background to 0 (black / far depth)
    if alpha is not None:
        depth_uint8 = np.where(alpha > 10, depth_uint8, 0).astype(np.uint8)

    cv2.imwrite(output_path, depth_uint8)
    print(f"Depth map saved successfully to {output_path}!")

if __name__ == "__main__":
    generate_depth("public/kartun-profil-transparent.png", "public/kartun-profil-depth.png", is_transparent=True)
